package vein

import (
	"bytes"
	"testing"
)

// FuzzDecodeEntry checks index entries round-trip and that any other value is
// rejected rather than misread.
func FuzzDecodeEntry(f *testing.F) {
	f.Add(entry{segment: 1, offset: 4096, length: 1 << 20, refs: 1}.encode())
	f.Add([]byte{})
	f.Add(make([]byte, entrySize+1))
	f.Fuzz(func(t *testing.T, b []byte) {
		e, err := decodeEntry(b)
		if err != nil {
			if len(b) == entrySize {
				t.Fatalf("rejected a %d-byte entry: %v", entrySize, err)
			}
			return
		}
		if !bytes.Equal(e.encode(), b) {
			t.Fatal("entry does not round-trip")
		}
	})
}
