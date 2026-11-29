VERSION ?= $(shell git describe --tags --always --dirty 2>/dev/null || echo dev)
COMMIT  ?= $(shell git rev-parse --short HEAD 2>/dev/null || echo none)
LDFLAGS := -s -w -X github.com/404khai/lode/internal/version.Version=$(VERSION) -X github.com/404khai/lode/internal/version.Commit=$(COMMIT)
BINS    := lode lode-adit lode-vein lode-foreman lode-lantern
COMPOSE := docker compose -f deploy/docker-compose.yml

.PHONY: build test lint proto up down e2e corruption dedup replication erasure lifecycle s3compat chaos lantern-ui lantern-watch lantern-check s3compat-report fuzz bench bench-compare crash warp

build:
	@mkdir -p bin
	@for b in $(BINS); do go build -ldflags '$(LDFLAGS)' -o bin/$$b ./cmd/$$b || exit 1; done

test:
	go test -race ./...  # set LODE_TEST_DSN to include Postgres-backed tests

lint:
	golangci-lint run ./...
	buf lint

proto:
	buf generate

up:
	$(COMPOSE) up -d --build

down:
	$(COMPOSE) down -v

e2e:
	test/e2e/e2e.sh

corruption:
	test/e2e/corruption.sh

dedup:
	test/e2e/dedup.sh

replication:
	test/e2e/replication.sh

erasure:
	test/e2e/erasure.sh

lifecycle:
	test/e2e/lifecycle.sh

s3compat:
	test/s3compat/run.sh

chaos:
	test/e2e/chaos.sh

lantern-ui:
	cd web/lantern && npm ci --no-fund --no-audit && npm run build

lantern-watch:
	test/e2e/lantern.sh start

lantern-check:
	test/e2e/lantern.sh check

s3compat-report:
	S3COMPAT_ALL=1 test/s3compat/run.sh

fuzz:
	test/fuzz.sh   # FUZZTIME per target, default 30s

crash:
	go test ./internal/vein -run TestCrashConsistency -count=1 -v

bench:
	go test -run '^$$' -bench . -count $${BENCH_COUNT:-6} ./internal/nugget ./internal/ec ./internal/vein

# bench-compare BASE=old.txt HEAD=new.txt: fail if a median grew > 25%
bench-compare:
	go run ./test/bench/regress -max $${BENCH_MAX:-0.25} $(BASE) $(HEAD)

warp:
	test/bench/warp.sh
