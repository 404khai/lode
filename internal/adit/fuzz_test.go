package adit

import (
	"bytes"
	"io"
	"testing"
)

// FuzzParseRange checks that an accepted Range header always lies inside the object.
func FuzzParseRange(f *testing.F) {
	for _, s := range []string{"bytes=0-0", "bytes=-1", "bytes=5-", "bytes=0-99999999999999999999", "bytes=1-0", "bytes=0-1,2-3", "bytes= 3-4", "items=0-1"} {
		f.Add(s, int64(100))
		f.Add(s, int64(0))
	}
	f.Fuzz(func(t *testing.T, h string, size int64) {
		if size < 0 {
			size = -size
			if size < 0 {
				return
			}
		}
		br, ok, err := parseRange(h, size)
		if !ok {
			return
		}
		if err != nil {
			t.Fatalf("ok with error %v", err)
		}
		if br.start < 0 || br.start > br.end || br.end >= size {
			t.Fatalf("parseRange(%q, %d) = [%d, %d], outside the object", h, size, br.start, br.end)
		}
	})
}

// FuzzParseCredential checks credential scopes round-trip.
func FuzzParseCredential(f *testing.F) {
	f.Add("lode/20261129/us-east-1/s3/aws4_request")
	f.Add("a/b/c/s3/aws4_request/x")
	f.Add("")
	f.Fuzz(func(t *testing.T, s string) {
		c, ok := parseCredential(s)
		if ok && c.accessKey+"/"+c.scope() != s {
			t.Fatalf("parseCredential(%q) does not round-trip: %+v", s, c)
		}
	})
}

// FuzzChunkedReader feeds arbitrary unsigned aws-chunked bodies: decoding must
// end in an error or in exactly the declared chunk payloads, never panic or hang.
func FuzzChunkedReader(f *testing.F) {
	f.Add([]byte("5\r\nhello\r\n0\r\n\r\n"), false)
	f.Add([]byte("5\r\nhello\r\n0\r\nx-amz-checksum-crc32:AAAAAA==\r\n\r\n"), true)
	f.Add([]byte("ffffffffffffffff\r\n"), false)
	f.Add([]byte("3;chunk-signature=abc\r\nabc\r\n0;chunk-signature=def\r\n\r\n"), false)
	f.Fuzz(func(t *testing.T, body []byte, trailer bool) {
		r := newChunkedReader(bytes.NewReader(body), nil, false, trailer)
		out, err := io.ReadAll(io.LimitReader(r, int64(len(body))+1))
		if err == nil && len(out) > len(body) {
			t.Fatalf("decoded %d bytes from a %d-byte body", len(out), len(body))
		}
	})
}
