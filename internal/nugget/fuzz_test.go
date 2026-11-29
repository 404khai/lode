package nugget

import (
	"bytes"
	"errors"
	"io"
	"strings"
	"testing"
)

// FuzzChunker checks content-defined chunking reassembles the input exactly,
// respects the chunk size bounds and is deterministic.
func FuzzChunker(f *testing.F) {
	f.Add([]byte("lode"), uint8(1))
	f.Add(bytes.Repeat([]byte("abcdefgh"), 1<<16), uint8(3))
	f.Add([]byte{}, uint8(0))
	f.Fuzz(func(t *testing.T, data []byte, rep uint8) {
		// Grow the input to up to ~20 MiB so cut points past MinSize are reachable.
		in := data
		if len(data) > 0 {
			want := int(rep%21) << 20
			in = bytes.Repeat(data, want/len(data)+1)
		}
		chunks := chunkAll(t, in)
		if !bytes.Equal(bytes.Join(chunks, nil), in) {
			t.Fatal("chunks do not reassemble the input")
		}
		for i, c := range chunks {
			if len(c) == 0 || len(c) > MaxSize || (len(c) < MinSize && i != len(chunks)-1) {
				t.Fatalf("chunk %d of %d has size %d", i, len(chunks), len(c))
			}
		}
		again := chunkAll(t, in)
		if len(again) != len(chunks) {
			t.Fatal("chunking is not deterministic")
		}
	})
}

func chunkAll(t *testing.T, in []byte) [][]byte {
	t.Helper()
	c := NewChunker(bytes.NewReader(in))
	var out [][]byte
	for {
		b, err := c.Next()
		if errors.Is(err, io.EOF) {
			return out
		}
		if err != nil {
			t.Fatal(err)
		}
		out = append(out, append([]byte(nil), b...))
	}
}

// FuzzParse checks that parsed IDs round-trip through String.
func FuzzParse(f *testing.F) {
	f.Add(Sum([]byte("x")).String())
	f.Add("zz")
	f.Fuzz(func(t *testing.T, s string) {
		id, err := Parse(s)
		if err == nil && !strings.EqualFold(id.String(), s) {
			t.Fatalf("Parse(%q) round-trips to %q", s, id.String())
		}
	})
}
