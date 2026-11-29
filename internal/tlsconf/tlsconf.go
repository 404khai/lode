// Package tlsconf builds TLS configurations for Lode's listeners and its
// vein connections. Certificates are re-read from disk when their files
// change, so rotating a certificate needs no restart.
package tlsconf

import (
	"crypto/tls"
	"crypto/x509"
	"errors"
	"fmt"
	"net/http"
	"os"
	"sync"
	"time"
)

// Files names a certificate, its key and an optional CA bundle. With a CA,
// veins require client certificates signed by it (mutual TLS) and clients
// verify veins against it instead of the system roots.
type Files struct {
	Cert string
	Key  string
	CA   string
}

// Enabled reports whether a certificate is configured.
func (f Files) Enabled() bool { return f.Cert != "" || f.Key != "" }

// Validate reports a half-configured certificate.
func (f Files) Validate() error {
	if (f.Cert == "") != (f.Key == "") {
		return errors.New("tls: cert_file and key_file must be set together")
	}
	if f.CA != "" && !f.Enabled() {
		return errors.New("tls: ca_file needs cert_file and key_file")
	}
	return nil
}

// reloader serves a key pair, reloading it when either file's mtime changes.
type reloader struct {
	cert, key string

	mu      sync.Mutex
	pair    *tls.Certificate
	modCert time.Time
	modKey  time.Time
}

func newReloader(cert, key string) (*reloader, error) {
	r := &reloader{cert: cert, key: key}
	if _, err := r.get(); err != nil {
		return nil, err
	}
	return r, nil
}

func modTime(path string) (time.Time, error) {
	st, err := os.Stat(path)
	if err != nil {
		return time.Time{}, err
	}
	return st.ModTime(), nil
}

func (r *reloader) get() (*tls.Certificate, error) {
	mc, err := modTime(r.cert)
	if err != nil {
		return r.fallback(err)
	}
	mk, err := modTime(r.key)
	if err != nil {
		return r.fallback(err)
	}
	r.mu.Lock()
	defer r.mu.Unlock()
	if r.pair != nil && mc.Equal(r.modCert) && mk.Equal(r.modKey) {
		return r.pair, nil
	}
	pair, err := tls.LoadX509KeyPair(r.cert, r.key)
	if err != nil {
		if r.pair != nil {
			// Mid-rotation (cert written, key not yet): keep serving the old pair.
			return r.pair, nil
		}
		return nil, fmt.Errorf("tls: load key pair: %w", err)
	}
	r.pair, r.modCert, r.modKey = &pair, mc, mk
	return r.pair, nil
}

func (r *reloader) fallback(err error) (*tls.Certificate, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	if r.pair != nil {
		return r.pair, nil
	}
	return nil, fmt.Errorf("tls: %w", err)
}

func loadCA(path string) (*x509.CertPool, error) {
	b, err := os.ReadFile(path) // #nosec G304 -- operator-supplied CA path
	if err != nil {
		return nil, fmt.Errorf("tls: read ca: %w", err)
	}
	pool := x509.NewCertPool()
	if !pool.AppendCertsFromPEM(b) {
		return nil, fmt.Errorf("tls: no certificates in %s", path)
	}
	return pool, nil
}

// Server returns a TLS config for a listener, or nil when TLS is off. With
// requireClient and a CA, peers must present a certificate signed by the CA.
func (f Files) Server(requireClient bool) (*tls.Config, error) {
	if !f.Enabled() {
		return nil, nil
	}
	if err := f.Validate(); err != nil {
		return nil, err
	}
	r, err := newReloader(f.Cert, f.Key)
	if err != nil {
		return nil, err
	}
	cfg := &tls.Config{
		MinVersion:     tls.VersionTLS12,
		GetCertificate: func(*tls.ClientHelloInfo) (*tls.Certificate, error) { return r.get() },
	}
	if requireClient && f.CA != "" {
		pool, err := loadCA(f.CA)
		if err != nil {
			return nil, err
		}
		cfg.ClientCAs, cfg.ClientAuth = pool, tls.RequireAndVerifyClientCert
	}
	return cfg, nil
}

// Client returns a TLS config for dialling veins, or nil when TLS is off. It
// presents this process's certificate (for mutual TLS) and trusts the CA, or
// the system roots without one.
func (f Files) Client() (*tls.Config, error) {
	if !f.Enabled() {
		return nil, nil
	}
	if err := f.Validate(); err != nil {
		return nil, err
	}
	r, err := newReloader(f.Cert, f.Key)
	if err != nil {
		return nil, err
	}
	cfg := &tls.Config{
		MinVersion:           tls.VersionTLS12,
		GetClientCertificate: func(*tls.CertificateRequestInfo) (*tls.Certificate, error) { return r.get() },
	}
	if f.CA != "" {
		if cfg.RootCAs, err = loadCA(f.CA); err != nil {
			return nil, err
		}
	}
	return cfg, nil
}

// ListenAndServe serves s over TLS when s.TLSConfig is set, else plaintext.
func ListenAndServe(s *http.Server) error {
	if s.TLSConfig != nil {
		return s.ListenAndServeTLS("", "")
	}
	return s.ListenAndServe()
}
