FROM golang:1.26-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
ARG BIN=lode-adit
ARG VERSION=dev
ARG COMMIT=none
RUN CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -X github.com/404khai/lode/internal/version.Version=${VERSION} -X github.com/404khai/lode/internal/version.Commit=${COMMIT}" -o /out/app ./cmd/${BIN} && mkdir -p /out/data

FROM gcr.io/distroless/static:nonroot
COPY --from=build /out/app /app
COPY --from=build --chown=65532:65532 /out/data /data
USER nonroot
ENTRYPOINT ["/app"]
