# Lantern: the web UI is built with Node, the server with Go.
FROM node:24-alpine AS ui
WORKDIR /ui
COPY web/lantern/package.json web/lantern/package-lock.json ./
RUN npm ci --no-fund --no-audit
COPY web/lantern/ ./
RUN npm run build

FROM golang:1.26-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
ARG VERSION=dev
ARG COMMIT=none
RUN CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -X github.com/404khai/lode/internal/version.Version=${VERSION} -X github.com/404khai/lode/internal/version.Commit=${COMMIT}" -o /out/lode-lantern ./cmd/lode-lantern

FROM gcr.io/distroless/static:nonroot
COPY --from=build /out/lode-lantern /lode-lantern
COPY --from=ui /ui/dist /ui
USER nonroot
ENTRYPOINT ["/lode-lantern", "-ui", "/ui"]
