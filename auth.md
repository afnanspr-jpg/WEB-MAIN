# auth.md

## Siapa yang dilayani

Dokumen ini untuk **agen AI dan klien otomatis** yang mengakses konten publik
situs Padukuhan Puton (https://padukuhanputon.page). Situs ini adalah situs
informasi profil padukuhan dan tidak menyediakan API yang memerlukan akun.

## Status autentikasi

**Tidak ada pendaftaran agen dan tidak ada kredensial yang diterbitkan.**
Situs ini tidak menjalankan server otorisasi OAuth/OIDC, sehingga tidak ada
metadata OAuth Protected Resource atau Authorization Server yang dipublikasikan.

## Metode yang didukung

| Metode | Status | Keterangan |
| --- | --- | --- |
| Akses anonim (tanpa kredensial) | Didukung | Semua halaman publik dapat dibaca tanpa autentikasi. |
| API key / bearer token | Tidak didukung | Tidak ada API berautentikasi. |
| OAuth 2.x | Tidak didukung | Tidak ada issuer maupun endpoint token. |
| Agent registration | Tidak tersedia | Tidak ada endpoint pendaftaran agen. |

## Cara memakai kredensial

Tidak ada kredensial yang perlu atau bisa dipakai. Kirim permintaan biasa tanpa
header `Authorization`:

```http
GET / HTTP/1.1
Host: padukuhanputon.page
Accept: text/markdown
```

Halaman HTML diubah menjadi markdown bila `Accept: text/markdown` dikirim
(`Content-Type: text/markdown`, `Vary: Accept`, `x-markdown-tokens`).

## Sumber daya yang dapat dibaca mesin

- [llms.txt](https://padukuhanputon.page/llms.txt) — ringkasan situs.
- [API Catalog](https://padukuhanputon.page/.well-known/api-catalog) — katalog API (RFC 9727).
- [OpenAPI](https://padukuhanputon.page/.well-known/openapi.json) — deskripsi endpoint publik.
- [sitemap.xml](https://padukuhanputon.page/sitemap.xml) dan [robots.txt](https://padukuhanputon.page/robots.txt).

## Batasan

- Konten hanya boleh dibaca; tidak ada operasi tulis.
- Content Signals di `robots.txt`: `search=yes, ai-input=yes, ai-train=no`.
- Dashboard `/admin` bukan konten publik.

## Kontak

Perangkat Padukuhan Puton, Kalurahan Trimulyo, Kapanewon Jetis, Kabupaten
Bantul, D.I. Yogyakarta 55781.
