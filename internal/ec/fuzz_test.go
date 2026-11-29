package ec

import (
	"bytes"
	"testing"

	"github.com/404khai/lode/internal/nugget"
)

// FuzzParseBlob checks that a stored shard is only accepted for its own
// nugget and index, whatever bytes are on disk.
func FuzzParseBlob(f *testing.F) {
	id := nugget.Sum([]byte("seed"))
	f.Add(blob(id, 0, []byte("data")), 0)
	f.Add([]byte("LDEC"), 1)
	f.Add([]byte{}, 0)
	f.Fuzz(func(t *testing.T, b []byte, idx int) {
		data, err := ParseBlob(b, id, idx)
		if err != nil {
			return
		}
		if !bytes.Equal(blob(id, idx, data), b) {
			t.Fatalf("accepted a blob that is not shard %d of %s", idx, id)
		}
	})
}

// FuzzDecode encodes random data, drops and corrupts shards as the fuzzer
// says, and checks Decode returns the original bytes or an error, never
// wrong bytes.
func FuzzDecode(f *testing.F) {
	f.Add([]byte("hello, lode"), uint8(4), uint8(2), uint16(0b000011), uint16(0), uint8(0))
	f.Add(bytes.Repeat([]byte{7}, 4096), uint8(8), uint8(3), uint16(0b111), uint16(0b1000), uint8(1))
	f.Add([]byte{}, uint8(1), uint8(1), uint16(0), uint16(0), uint8(0))
	f.Fuzz(func(t *testing.T, data []byte, k8, m8 uint8, drop, corrupt uint16, flip uint8) {
		k, m := int(k8%8)+1, int(m8%4)+1
		id := nugget.Sum(data)
		shards, err := Encode(id, data, k, m)
		if err != nil {
			t.Fatal(err)
		}
		in := make([][]byte, k+m)
		for i, s := range shards {
			if drop&(1<<i) != 0 {
				continue
			}
			b, err := ParseBlob(s.Blob, id, i)
			if err != nil {
				t.Fatal(err)
			}
			b = append([]byte(nil), b...)
			if corrupt&(1<<i) != 0 && len(b) > 0 {
				b[int(flip)%len(b)] ^= 0xff
			}
			in[i] = b
		}
		out, err := Decode(id, int64(len(data)), k, m, in)
		if err == nil && !bytes.Equal(out, data) {
			t.Fatalf("Decode returned wrong bytes (k=%d m=%d drop=%b corrupt=%b)", k, m, drop, corrupt)
		}
	})
}
