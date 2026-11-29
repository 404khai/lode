# Security

## TLS

Every Lode process reads the same three settings:

```yaml
tls:
  cert_file: /etc/lode/tls/node.crt
  key_file: /etc/lode/tls/node.key
  ca_file: /etc/lode/tls/ca.pem   # optional; turns on mutual TLS for veins
```

or `LODE_TLS_CERT_FILE`, `LODE_TLS_KEY_FILE` and `LODE_TLS_CA_FILE`.

| Process | With `cert_file`/`key_file` | With `ca_file` too |
|---|---|---|
| `lode-adit` | S3 API served over HTTPS; dials veins over TLS | Presents its certificate to veins; verifies veins against the CA |
| `lode-vein` | gRPC served over TLS | **Requires** a client certificate signed by the CA (mutual TLS) |
| `lode-foreman` (`-http`) | MCP served over HTTPS | Verifies veins against the CA |
| `lode-lantern` | UI and API served over HTTPS | Verifies veins against the CA |

TLS is all or nothing between Adit and the veins: turn it on for every process
in the cluster at once. Metrics (`/metrics`, `/healthz`) stay on plain HTTP on
the metrics port, which should not be exposed outside the cluster network.

A vein's certificate must name the address it advertises (`vein.advertise`,
e.g. `vein-3.lode.internal`) as a DNS name or IP SAN. Certificates for
mutual TLS need both the `serverAuth` and `clientAuth` extended key usages.

### Rotating certificates

Certificates and keys are re-read whenever their files change, so rotation
needs no restart: write the new key and certificate over the old paths (or
swap a symlink). Connections that are already open keep the old certificate
until they reconnect. If a file is unreadable mid-rotation, the last good
pair keeps being served.

## Access keys

S3, Foreman and Lantern authenticate with the access keys in
`adit.access_keys` (SigV4 for S3, `Bearer key:secret` for Foreman's HTTP
transport, Basic auth for Lantern). Several keys can be active at once, so
rotate by adding the new key, moving clients to it, then removing the old key
and restarting the processes. Quotas are tracked per access key.

## Verifying a release

Images are signed with cosign keyless signing from the release workflow:

```bash
cosign verify ghcr.io/404khai/lode-adit:v0.1.0 \
  --certificate-identity-regexp 'https://github.com/404khai/lode/.github/workflows/release.yml@refs/tags/v.*' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

Binary archives are listed in `checksums.txt`, which is signed the same way:

```bash
cosign verify-blob checksums.txt --bundle checksums.txt.sigstore.json \
  --certificate-identity-regexp 'https://github.com/404khai/lode/.github/workflows/release.yml@refs/tags/v.*' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
sha256sum -c checksums.txt --ignore-missing
```

Every archive and image also carries GitHub build provenance
(`gh attestation verify <file> --repo 404khai/lode`) and images carry an SBOM.

## Reporting a vulnerability

Please use GitHub's private vulnerability reporting on
https://github.com/404khai/lode/security rather than a public issue.
