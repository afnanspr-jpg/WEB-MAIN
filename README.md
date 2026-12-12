<div align="center">

<img src="docs/preview.jpeg" alt="Tampilan beranda Padukuhan Puton" width="760">

# Padukuhan Puton

**Rumah warga di tepi Kali Opak · Desa Wisata Puton Watu Ngelak**
Trimulyo, Jetis, Bantul, Daerah Istimewa Yogyakarta

[![Cloudflare Pages](https://img.shields.io/badge/Live-padukuhanputon.page-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://padukuhanputon.page)
[![Supabase](https://img.shields.io/badge/Data-Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
[![HTML5](https://img.shields.io/badge/HTML-CSS-JS-E34F26?style=for-the-badge&logo=html5&logoColor=white)](#-teknologi)
[![Responsive](https://img.shields.io/badge/Responsive-320px→1920px-1F4A37?style=for-the-badge)](#-fitur)

[🌐 **Buka situs**](https://padukuhanputon.page) · [📰 Kabar dari Puton](https://padukuhanputon.page/#kegiatan) · [🔐 Kelola kabar](https://padukuhanputon.page/admin) · [💻 Repo GitHub](https://github.com/afnanspr-jpg/WEB-MAIN)

<sub>Mandiri · Agamis · Tangguh · Optimis · Nyaman</sub>

</div>

---

## 📖 Tentang

Website profil **Padukuhan Puton**, satu dari 12 padukuhan di Kalurahan Trimulyo, Kapanewon Jetis, Kabupaten Bantul. Situs ini memperkenalkan padukuhan, wisata **Watu Ngelak**, lembaga warga, serta kabar dan kegiatan terbaru yang dikelola langsung oleh perangkat padukuhan.

## ✨ Fitur

- 🏡 **Profil padukuhan** — tentang, struktur perangkat, dan peta lokasi dalam tab.
- 🗿 **Kisah Watu Ngelak** — cerita rakyat tentang Sultan Agung dan asal nama Puton.
- 👥 **Lembaga warga** — KWT "Dewi Sri", PKK, dan Karang Taruna beserta susunan pengurus.
- 📰 **Kabar dari Puton** — artikel dinamis dari Supabase, lengkap dengan halaman artikel penuh.
- 🔐 **Dashboard admin** — login, tulis, ubah, terbitkan/draft, dan hapus artikel.
- 🎨 **Desain Material** — warna solid, tanpa gradien maupun transparansi.
- 📱 **Sepenuhnya responsif** — diuji dari 320px sampai 1920px, termasuk mode lanskap.
- ♿ **Aksesibel** — navigasi keyboard, skip link, label ARIA, dan ramah gerak-reduksi.

## 🧰 Teknologi

| Lapisan | Dipakai |
| --- | --- |
| Halaman | HTML5 statis, tanpa build step |
| Gaya | CSS murni, desain Material 3 |
| Gerak | [GSAP](https://gsap.com) + ScrollTrigger, [Lenis](https://github.com/darkroomengineering/lenis) |
| Data | [Supabase](https://supabase.com) — Postgres, Auth, Row Level Security |
| Artikel | Markdown dirender dengan [marked](https://marked.js.org) dan diamankan [DOMPurify](https://github.com/cure53/DOMPurify) |
| Hosting | [Cloudflare Pages](https://padukuhanputon.page) |

## 📁 Struktur proyek

```text
WEB-MAIN/
├── index.html              # beranda
├── artikel.html            # halaman artikel lengkap (?slug=...)
├── admin.html              # dashboard admin
├── favicon.svg
├── robots.txt
├── sitemap.xml
├── llms.txt                # ringkasan situs untuk LLM/AI agent
├── 404.html                # halaman tidak ditemukan
├── .well-known/ard.json    # manifest Agentic Resource Discovery
├── _headers                # header HTTP & Content-Type (Cloudflare Pages)
├── assets/
│   ├── css/
│   │   ├── styles.css      # desain situs
│   │   └── admin.css       # tampilan dashboard
│   ├── js/
│   │   ├── main.js         # interaksi situs
│   │   ├── kabar.js        # daftar kabar dari Supabase
│   │   ├── artikel.js      # halaman artikel
│   │   ├── admin.js        # dashboard admin
│   │   └── supabase-config.js
│   └── img/                # foto Kali Opak, Watu Ngelak, sawah
└── README.md
```

## 🗄️ Kabar & Supabase

Tabel `articles` menyimpan judul, slug, ringkasan, isi Markdown, gambar, kategori, status (`draft` / `published`), dan tanggal terbit.

**Keamanan lewat Row Level Security:**

- pengunjung hanya bisa **membaca artikel yang sudah terbit**;
- hanya email admin di tabel `admins` yang bisa **menulis, mengubah, dan menghapus**;
- kunci *publishable* di `assets/js/supabase-config.js` aman dipakai di browser karena RLS yang membatasi akses.

**Konfigurasi URL di Supabase** (Authentication → URL Configuration):

- *Site URL*: `https://padukuhanputon.page`
- *Redirect URLs*: `https://padukuhanputon.page/**`, `https://padukuhanputon.pages.dev/**`, dan `http://localhost:3000/**` untuk pengembangan lokal

## 🚀 Menjalankan lokal

```bash
git clone https://github.com/afnanspr-jpg/WEB-MAIN.git
cd WEB-MAIN
```

Buka `index.html` langsung di browser, atau jalankan server statis:

```bash
npx serve .
```

## ☁️ Deployment · Cloudflare Pages

Situs terpasang di Cloudflare Pages: **[padukuhanputon.page](https://padukuhanputon.page)** (juga tersedia di [padukuhanputon.pages.dev](https://padukuhanputon.pages.dev))

```bash
npx wrangler login
npx wrangler pages deploy . --project-name padukuhanputon --branch main
```

Versi lama (Netlify): [padukuhanputon.netlify.app](https://padukuhanputon.netlify.app)

<div align="center">
<sub>© 2026 Padukuhan Puton made with love</sub>
</div>
