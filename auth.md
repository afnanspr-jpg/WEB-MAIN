# auth.md

## Intro

Padukuhan Puton (https://padukuhanputon.page) is a public information site
about the village. **This service does not support agentic registration**, does
not run an OAuth authorization server, and issues no credentials.

- Resource server: `https://padukuhanputon.page` (static content, read-only)
- Authorization server: none

## Discover

There is no `WWW-Authenticate: Bearer resource_metadata="…"` challenge, no
OAuth Protected Resource Metadata at `/.well-known/oauth-protected-resource`,
and no Authorization Server metadata at
`/.well-known/oauth-authorization-server`. Requests to those paths return 404.

Machine-readable resources that do exist:

- [llms.txt](https://padukuhanputon.page/llms.txt) — site summary
- [API Catalog](https://padukuhanputon.page/.well-known/api-catalog) (RFC 9727)
- [OpenAPI](https://padukuhanputon.page/.well-known/openapi.json)
- [sitemap.xml](https://padukuhanputon.page/sitemap.xml), [robots.txt](https://padukuhanputon.page/robots.txt)

## Pick a method

No registration method is available.

| Method | Supported | Notes |
| --- | --- | --- |
| `identity_assertion` (ID-JAG) | No | No authorization server or `agent_auth` block. |
| `service_auth` (verified email) | No | No claim endpoint. |
| `anonymous` | No | No `/agent/identity` endpoint. |
| Plain anonymous read | Yes | No credential needed: just GET the pages. |

## Register

There is no `/agent/identity` endpoint. Do not attempt to register; nothing
will be created and no credential will be issued.

## Claim ceremony

Not available (no `claim_endpoint`).

## Exchange the assertion

Not available (no `token_endpoint`).

## Use the access_token

No access_token is issued. Read public pages without an `Authorization` header:

```http
GET / HTTP/1.1
Host: padukuhanputon.page
Accept: text/markdown
```

Pages are served as markdown when `Accept: text/markdown` is sent
(`Content-Type: text/markdown`, `Vary: Accept`, `x-markdown-tokens`); HTML is
the default.

## Errors

| Code | Endpoint | Meaning here |
| --- | --- | --- |
| 404 | `/agent/identity` | Agent registration is not offered by this service. |
| 404 | `/.well-known/oauth-protected-resource` | No protected resource metadata. |
| 404 | `/.well-known/oauth-authorization-server` | No authorization server. |

## Revocation

No credentials exist, so there is nothing to revoke.

## Limits

- Read-only: no write operations.
- Content Signals in `robots.txt`: `search=yes, ai-input=yes, ai-train=no`.
- `/admin` is not public content.

## Contact

Padukuhan Puton village office, Kalurahan Trimulyo, Kapanewon Jetis,
Kabupaten Bantul, D.I. Yogyakarta 55781.
