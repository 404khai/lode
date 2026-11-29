package nugget

import (
	"bytes"
	"errors"
	"io"
	"math/rand/v2"
	"testing"
)

func benchData(n int) []byte {
	r := rand.New(rand.NewPCG(1, 2)) // #nosec G404 -- benchmark input
	b := make([]byte, n)
	for i := range b {
		b[i] = byte(r.Uint32())
	}
	return b
}

func BenchmarkSum4MiB(b *testing.B) {
	data := benchData(4 << 20)
	b.SetBytes(int64(len(data)))
	for b.Loop() {
		_ = Sum(data)
	}
}

func BenchmarkChunker64MiB(b *testing.B) {
	data := benchData(64 << 20)
	b.SetBytes(int64(len(data)))
	for b.Loop() {
		c := NewChunker(bytes.NewReader(data))
		for {
			if _, err := c.Next(); errors.Is(err, io.EOF) {
				break
			} else if err != nil {
				b.Fatal(err)
			}
		}
	}
}
