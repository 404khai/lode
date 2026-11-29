package ec

import (
	"math/rand/v2"
	"testing"

	"github.com/404khai/lode/internal/nugget"
)

func benchNugget() (nugget.ID, []byte) {
	r := rand.New(rand.NewPCG(3, 4)) // #nosec G404 -- benchmark input
	b := make([]byte, 4<<20)
	for i := range b {
		b[i] = byte(r.Uint32())
	}
	return nugget.Sum(b), b
}

func BenchmarkEncode4p2(b *testing.B) {
	id, data := benchNugget()
	b.SetBytes(int64(len(data)))
	for b.Loop() {
		if _, err := Encode(id, data, 4, 2); err != nil {
			b.Fatal(err)
		}
	}
}

// BenchmarkDecodeDegraded4p2 rebuilds a nugget with two data shards missing.
func BenchmarkDecodeDegraded4p2(b *testing.B) {
	id, data := benchNugget()
	shards, err := Encode(id, data, 4, 2)
	if err != nil {
		b.Fatal(err)
	}
	in := make([][]byte, 6)
	for i, s := range shards {
		if i < 2 {
			continue
		}
		in[i], _ = ParseBlob(s.Blob, id, i)
	}
	b.SetBytes(int64(len(data)))
	for b.Loop() {
		cp := make([][]byte, len(in))
		copy(cp, in)
		if _, err := Decode(id, int64(len(data)), 4, 2, cp); err != nil {
			b.Fatal(err)
		}
	}
}
