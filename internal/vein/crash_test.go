package vein

import (
	"bufio"
	"crypto/rand"
	"fmt"
	"os"
	"os/exec"
	"strings"
	"syscall"
	"testing"
	"time"

	"github.com/404khai/lode/internal/nugget"
)

const crashChildEnv = "LODE_CRASH_CHILD_DIR"

// TestCrashChild is the writer killed by TestCrashConsistency. It stores
// random nuggets forever and prints each ID once Put has returned.
func TestCrashChild(t *testing.T) {
	dir := os.Getenv(crashChildEnv)
	if dir == "" {
		t.Skip("helper process for TestCrashConsistency")
	}
	s, err := Open(Options{Dir: dir, SegmentSize: 4 << 20})
	if err != nil {
		fmt.Println("open:", err)
		os.Exit(2)
	}
	out := bufio.NewWriter(os.Stdout)
	for i := 0; ; i++ {
		b := make([]byte, 1+i%(256<<10))
		_, _ = rand.Read(b)
		id := nugget.Sum(b)
		if err := s.Put(id, b); err != nil {
			fmt.Println("put:", err)
			os.Exit(2)
		}
		_, _ = fmt.Fprintln(out, "acked", id)
		_ = out.Flush()
	}
}

// TestCrashConsistency kills a writing vein with SIGKILL at random points and
// checks that every nugget whose Put returned is still readable and intact
// after reopening, and that the store keeps accepting writes.
func TestCrashConsistency(t *testing.T) {
	if testing.Short() {
		t.Skip("kills child processes")
	}
	dir := t.TempDir()
	var acked []nugget.ID
	for round := range 5 {
		cmd := exec.Command(os.Args[0], "-test.run=^TestCrashChild$", "-test.v") // #nosec G204 -- re-runs this test binary
		cmd.Env = append(os.Environ(), crashChildEnv+"="+dir)
		stdout, err := cmd.StdoutPipe()
		if err != nil {
			t.Fatal(err)
		}
		if err := cmd.Start(); err != nil {
			t.Fatal(err)
		}
		// Let it write for a random while, then kill it mid-flight.
		var b [1]byte
		_, _ = rand.Read(b[:])
		deadline := time.After(time.Duration(50+int(b[0])) * time.Millisecond)
		lines := make(chan string)
		go func() {
			sc := bufio.NewScanner(stdout)
			for sc.Scan() {
				lines <- sc.Text()
			}
			close(lines)
		}()
		before := len(acked)
	read:
		for {
			select {
			case l, ok := <-lines:
				if !ok {
					break read
				}
				if hex, ok := strings.CutPrefix(l, "acked "); ok {
					id, err := nugget.Parse(hex)
					if err != nil {
						t.Fatal(err)
					}
					acked = append(acked, id)
				} else if strings.HasPrefix(l, "open:") || strings.HasPrefix(l, "put:") {
					t.Fatalf("child: %s", l)
				}
			case <-deadline:
				_ = cmd.Process.Signal(syscall.SIGKILL)
				deadline = nil
			}
		}
		_ = cmd.Wait()
		t.Logf("round %d: %d nuggets acked before SIGKILL", round, len(acked)-before)
	}
	if len(acked) == 0 {
		t.Fatal("child acked nothing")
	}

	s, err := Open(Options{Dir: dir, SegmentSize: 4 << 20})
	if err != nil {
		t.Fatalf("reopen after crash: %v", err)
	}
	defer func() { _ = s.Close() }()
	for _, id := range acked {
		got, err := s.Get(id)
		if err != nil {
			t.Fatalf("acked nugget %s lost after SIGKILL: %v", id, err)
		}
		if nugget.Sum(got) != id {
			t.Fatalf("acked nugget %s corrupt after SIGKILL", id)
		}
	}
	// Torn tails from the kills must not break later writes or compaction.
	b := []byte("after the crash")
	if err := s.Put(nugget.Sum(b), b); err != nil {
		t.Fatalf("put after crash: %v", err)
	}
	if _, err := s.Compact(0.01); err != nil {
		t.Fatalf("compact after crash: %v", err)
	}
	for _, id := range append(acked, nugget.Sum(b)) {
		if _, err := s.Get(id); err != nil {
			t.Fatalf("nugget %s unreadable after compaction: %v", id, err)
		}
	}
}
