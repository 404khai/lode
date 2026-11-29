package tlsconf

import (
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rand"
	"crypto/tls"
	"crypto/x509"
	"crypto/x509/pkix"
	"encoding/pem"
	"errors"
	"io"
	"math/big"
	"net"
	"os"
	"path/filepath"
	"testing"
	"time"
)

type issuer struct {
	cert *x509.Certificate
	key  *ecdsa.PrivateKey
	pem  []byte
}

func newCA(t *testing.T) issuer {
	t.Helper()
	key, err := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	tmpl := &x509.Certificate{
		SerialNumber: big.NewInt(1), Subject: pkix.Name{CommonName: "lode test ca"},
		NotBefore: time.Now().Add(-time.Hour), NotAfter: time.Now().Add(time.Hour),
		IsCA: true, BasicConstraintsValid: true, KeyUsage: x509.KeyUsageCertSign,
	}
	der, err := x509.CreateCertificate(rand.Reader, tmpl, tmpl, &key.PublicKey, key)
	if err != nil {
		t.Fatal(err)
	}
	cert, _ := x509.ParseCertificate(der)
	return issuer{cert, key, pem.EncodeToMemory(&pem.Block{Type: "CERTIFICATE", Bytes: der})}
}

// leaf writes a certificate for 127.0.0.1 named cn into dir and returns the
// cert and key paths.
func (ca issuer) leaf(t *testing.T, dir, cn string, serial int64) (string, string) {
	t.Helper()
	key, err := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	tmpl := &x509.Certificate{
		SerialNumber: big.NewInt(serial), Subject: pkix.Name{CommonName: cn},
		NotBefore: time.Now().Add(-time.Hour), NotAfter: time.Now().Add(time.Hour),
		IPAddresses: []net.IP{net.ParseIP("127.0.0.1")},
		ExtKeyUsage: []x509.ExtKeyUsage{x509.ExtKeyUsageServerAuth, x509.ExtKeyUsageClientAuth},
		KeyUsage:    x509.KeyUsageDigitalSignature,
	}
	der, err := x509.CreateCertificate(rand.Reader, tmpl, ca.cert, &key.PublicKey, ca.key)
	if err != nil {
		t.Fatal(err)
	}
	kb, _ := x509.MarshalECPrivateKey(key)
	certPath, keyPath := filepath.Join(dir, cn+".crt"), filepath.Join(dir, cn+".key")
	write(t, certPath, pem.EncodeToMemory(&pem.Block{Type: "CERTIFICATE", Bytes: der}))
	write(t, keyPath, pem.EncodeToMemory(&pem.Block{Type: "EC PRIVATE KEY", Bytes: kb}))
	return certPath, keyPath
}

func write(t *testing.T, path string, b []byte) {
	t.Helper()
	if err := os.WriteFile(path, b, 0o600); err != nil {
		t.Fatal(err)
	}
}

// handshake runs one TLS handshake and returns the server's leaf serial.
func handshake(t *testing.T, server, client *tls.Config) (int64, error) {
	t.Helper()
	lis, err := tls.Listen("tcp", "127.0.0.1:0", server)
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = lis.Close() }()
	go func() {
		c, err := lis.Accept()
		if err == nil {
			_ = c.(*tls.Conn).Handshake()
			_ = c.Close()
		}
	}()
	c, err := tls.Dial("tcp", lis.Addr().String(), client)
	if err != nil {
		return 0, err
	}
	defer func() { _ = c.Close() }()
	if err := c.Handshake(); err != nil {
		return 0, err
	}
	// TLS 1.3 reports a rejected client certificate on the first read.
	_ = c.SetReadDeadline(time.Now().Add(2 * time.Second))
	if _, err := c.Read(make([]byte, 1)); err != nil && !isEOF(err) {
		return 0, err
	}
	return c.ConnectionState().PeerCertificates[0].SerialNumber.Int64(), nil
}

func isEOF(err error) bool { return errors.Is(err, io.EOF) }

func TestDisabled(t *testing.T) {
	for _, f := range []Files{{}, {CA: ""}} {
		s, err := f.Server(true)
		if s != nil || err != nil {
			t.Fatalf("Server() = %v, %v; want nil, nil", s, err)
		}
		c, err := f.Client()
		if c != nil || err != nil {
			t.Fatalf("Client() = %v, %v; want nil, nil", c, err)
		}
	}
}

func TestValidate(t *testing.T) {
	for _, f := range []Files{{Cert: "a"}, {Key: "b"}, {CA: "c"}} {
		if f.Validate() == nil {
			t.Errorf("%+v: want an error", f)
		}
	}
}

func TestMutualTLS(t *testing.T) {
	dir := t.TempDir()
	ca := newCA(t)
	caPath := filepath.Join(dir, "ca.pem")
	write(t, caPath, ca.pem)
	sc, sk := ca.leaf(t, dir, "vein", 2)
	cc, ck := ca.leaf(t, dir, "adit", 3)

	server, err := Files{Cert: sc, Key: sk, CA: caPath}.Server(true)
	if err != nil {
		t.Fatal(err)
	}
	client, err := Files{Cert: cc, Key: ck, CA: caPath}.Client()
	if err != nil {
		t.Fatal(err)
	}
	if _, err := handshake(t, server, client); err != nil {
		t.Fatalf("mutual TLS handshake: %v", err)
	}

	// A client with a certificate from another CA is refused.
	other := newCA(t)
	odir := t.TempDir()
	oc, ok := other.leaf(t, odir, "intruder", 4)
	bad, err := Files{Cert: oc, Key: ok, CA: caPath}.Client()
	if err != nil {
		t.Fatal(err)
	}
	if _, err := handshake(t, server, bad); err == nil {
		t.Fatal("handshake with a foreign client certificate succeeded")
	}
}

func TestRotation(t *testing.T) {
	dir := t.TempDir()
	ca := newCA(t)
	caPath := filepath.Join(dir, "ca.pem")
	write(t, caPath, ca.pem)
	sc, sk := ca.leaf(t, dir, "vein", 10)
	server, err := Files{Cert: sc, Key: sk}.Server(false)
	if err != nil {
		t.Fatal(err)
	}
	client := &tls.Config{MinVersion: tls.VersionTLS12}
	if client.RootCAs, err = loadCA(caPath); err != nil {
		t.Fatal(err)
	}
	if got, err := handshake(t, server, client); err != nil || got != 10 {
		t.Fatalf("before rotation: serial %d, %v", got, err)
	}

	// Rotate in place: a new pair under the same paths, with a later mtime.
	ndir := t.TempDir()
	nc, nk := ca.leaf(t, ndir, "vein", 11)
	for _, p := range [][2]string{{nc, sc}, {nk, sk}} {
		b, _ := os.ReadFile(p[0])
		write(t, p[1], b)
		later := time.Now().Add(time.Minute)
		if err := os.Chtimes(p[1], later, later); err != nil {
			t.Fatal(err)
		}
	}
	if got, err := handshake(t, server, client); err != nil || got != 11 {
		t.Fatalf("after rotation: serial %d, %v; want 11", got, err)
	}

	// A broken file mid-rotation keeps the last good pair.
	write(t, sk, []byte("not a key"))
	later := time.Now().Add(2 * time.Minute)
	_ = os.Chtimes(sk, later, later)
	if got, err := handshake(t, server, client); err != nil || got != 11 {
		t.Fatalf("broken key: serial %d, %v; want the old pair (11)", got, err)
	}
}
