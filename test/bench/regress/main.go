// Command regress compares two `go test -bench` outputs and exits non-zero
// when a benchmark's median time per op grew by more than -max (default 25%).
//
//	go run ./test/bench/regress -max 0.25 base.txt head.txt
package main

import (
	"bufio"
	"flag"
	"fmt"
	"os"
	"regexp"
	"slices"
	"strconv"
)

var line = regexp.MustCompile(`^(Benchmark\S+?)(?:-\d+)?\s+\d+\s+([\d.]+) ns/op`)

func parse(path string) (map[string][]float64, error) {
	f, err := os.Open(path) // #nosec G304 -- command-line input
	if err != nil {
		return nil, err
	}
	defer func() { _ = f.Close() }()
	out := map[string][]float64{}
	sc := bufio.NewScanner(f)
	for sc.Scan() {
		if m := line.FindStringSubmatch(sc.Text()); m != nil {
			v, err := strconv.ParseFloat(m[2], 64)
			if err == nil {
				out[m[1]] = append(out[m[1]], v)
			}
		}
	}
	return out, sc.Err()
}

func median(v []float64) float64 {
	s := slices.Clone(v)
	slices.Sort(s)
	if n := len(s); n%2 == 1 {
		return s[n/2]
	}
	return (s[len(s)/2-1] + s[len(s)/2]) / 2
}

func main() {
	maxGrowth := flag.Float64("max", 0.25, "largest allowed growth in median ns/op")
	flag.Parse()
	if flag.NArg() != 2 {
		fmt.Fprintln(os.Stderr, "usage: regress [-max 0.25] base.txt head.txt")
		os.Exit(2)
	}
	base, err := parse(flag.Arg(0))
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(2)
	}
	head, err := parse(flag.Arg(1))
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(2)
	}
	names := make([]string, 0, len(head))
	for n := range head {
		names = append(names, n)
	}
	slices.Sort(names)
	failed := false
	fmt.Printf("%-32s %14s %14s %8s\n", "benchmark", "base ns/op", "head ns/op", "delta")
	for _, n := range names {
		h := median(head[n])
		b, ok := base[n]
		if !ok {
			fmt.Printf("%-32s %14s %14.0f %8s\n", n, "new", h, "")
			continue
		}
		bm := median(b)
		d := h/bm - 1
		mark := ""
		if d > *maxGrowth {
			mark, failed = "  REGRESSION", true
		}
		fmt.Printf("%-32s %14.0f %14.0f %+7.1f%%%s\n", n, bm, h, 100*d, mark)
	}
	if failed {
		fmt.Printf("\nmedian time per op grew more than %.0f%%\n", 100**maxGrowth)
		os.Exit(1)
	}
}
