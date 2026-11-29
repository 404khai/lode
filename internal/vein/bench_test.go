package vein

import (
	"encoding/binary"
	"testing"

	"github.com/404khai/lode/internal/nugget"
)

// BenchmarkPut1MiB measures a durable write (append, fsync, index sync).
func BenchmarkPut1MiB(b *testing.B) {
	s, err := Open(Options{Dir: b.TempDir()})
	if err != nil {
		b.Fatal(err)
	}
	defer func() { _ = s.Close() }()
	data := make([]byte, 1<<20)
	b.SetBytes(int64(len(data)))
	i := uint64(0)
	for b.Loop() {
		i++
		binary.BigEndian.PutUint64(data, i)
		if err := s.Put(nugget.Sum(data), data); err != nil {
			b.Fatal(err)
		}
	}
}

// BenchmarkGet1MiB measures a verified read.
func BenchmarkGet1MiB(b *testing.B) {
	s, err := Open(Options{Dir: b.TempDir()})
	if err != nil {
		b.Fatal(err)
	}
	defer func() { _ = s.Close() }()
	data := make([]byte, 1<<20)
	ids := make([]nugget.ID, 64)
	for i := range ids {
		binary.BigEndian.PutUint64(data, uint64(i)) // #nosec G115 -- small i
		ids[i] = nugget.Sum(data)
		if err := s.Put(ids[i], data); err != nil {
			b.Fatal(err)
		}
	}
	b.SetBytes(int64(len(data)))
	i := 0
	for b.Loop() {
		if _, err := s.Get(ids[i%len(ids)]); err != nil {
			b.Fatal(err)
		}
		i++
	}
}
