<div align="center">

<img src="docs/preview.jpeg" alt="Tampilan beranda Padukuhan Puton" width="760">

# 🌾 Padukuhan Puton

**Rumah warga di tepi Kali Opak · Desa Wisata Puton Watu Ngelak**
Trimulyo, Jetis, Bantul, Daerah Istimewa Yogyakarta

[![Cloudflare Pages](https://img.shields.io/badge/Live-padukuhanputon.page-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://padukuhanputon.page)
[![Supabase](https://img.shields.io/badge/Data-Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
[![HTML5](https://img.shields.io/badge/HTML-CSS-JS-E34F26?style=for-the-badge&logo=html5&logoColor=white)](#-teknologi)
[![Responsive](https://img.shields.io/badge/Responsive-320px→1920px-1F4A37?style=for-the-badge)](#-fitur)
[![SEO](https://img.shields.io/badge/SEO-canonical%20·%20sitemap%20·%20JSON--LD-B3862C?style=for-the-badge)](#-seo--ai-discovery)

[🌐 **Buka situs**](https://padukuhanputon.page) · [📰 Kabar dari Puton](https://padukuhanputon.page/#kegiatan) · [🖼️ Galeri](https://padukuhanputon.page/galeri) · [🔐 Kelola kabar](https://padukuhanputon.page/admin) · [💻 Repo GitHub](https://github.com/afnanspr-jpg/WEB-MAIN)

<sub>Mandiri · Agamis · Tangguh · Optimis · Nyaman</sub>

</div>

---

## 📖 Tentang

Website profil **Padukuhan Puton**, satu dari 12 padukuhan di Kalurahan Trimulyo, Kapanewon Jetis, Kabupaten Bantul. Situs ini memperkenalkan padukuhan, wisata **Watu Ngelak**, lembaga warga, serta kabar dan kegiatan terbaru yang dikelola langsung oleh perangkat padukuhan.

> *"Rumah bagi warga di tepi Kali Opak dan Desa Wisata Puton Watu Ngelak, tempat kisah Sultan Agung dijaga dari generasi ke generasi."*

## ✨ Fitur

- 🏡 **Profil padukuhan** — tentang, struktur perangkat, dan peta lokasi dalam tab.
- 🗿 **Kisah Watu Ngelak** — cerita rakyat tentang Sultan Agung dan asal nama Puton.
- 👥 **Lembaga warga** — KWT "Dewi Sri", PKK, dan Karang Taruna beserta susunan pengurus.
- 📰 **Kabar dari Puton** — artikel dinamis dari Supabase, lengkap dengan halaman artikel penuh.
- 🖼️ **Galeri foto** — grid foto kegiatan warga dengan penampil (lightbox) dan navigasi keyboard.
- 🔐 **Dashboard admin** — login, tulis, ubah, terbitkan/draft, hapus artikel, serta kelola foto galeri.
- 🎨 **Desain Material** — warna solid, tanpa gradien maupun transparansi.
- 📱 **Sepenuhnya responsif** — diuji dari 320px sampai 1920px, termasuk mode lanskap.
- ♿ **Aksesibel** — navigasi keyboard, skip link, label ARIA, dan ramah gerak-reduksi.
- ⚡ **Cepat & tahan offline jaringan lambat** — aset ringan, gambar `lazy`, font `preconnect`.

## 🧰 Teknologi

| Lapisan | Dipakai |
| --- | --- |
| Halaman | HTML5 statis, tanpa build step |
| Gaya | CSS murni, desain Material 3 |
| Gerak | [GSAP](https://gsap.com) + ScrollTrigger, [Lenis](https://github.com/darkroomengineering/lenis) |
| Data | [Supabase](https://supabase.com) — Postgres, Auth, Storage, Row Level Security |
| Artikel | Markdown dirender dengan [marked](https://marked.js.org) dan diamankan [DOMPurify](https://github.com/cure53/DOMPurify) |
| Hosting | [Cloudflare Pages](https://padukuhanputon.page) (domain utama) |

## 📁 Struktur proyek

```text
WEB-MAIN/
├── index.html               # beranda
├── galeri.html              # galeri foto penuh
├── artikel.html             # halaman artikel lengkap (?slug=...)
├── admin.html               # dashboard admin
├── 404.html                 # halaman tidak ditemukan
├── favicon.svg
├── robots.txt               # aturan crawler + sitemap
├── sitemap.xml              # URL publik + gambar
├── llms.txt                 # ringkasan situs untuk LLM/AI agent
├── _headers                 # header HTTP, Content-Type, cache (Cloudflare Pages)
├── functions/
│   └── _middleware.js       # redirect 301 pages.dev, negosiasi Accept: text/markdown
├── .well-known/
│   └── ard.json             # manifest Agentic Resource Discovery
├── assets/
│   ├── css/
│   │   ├── styles.css       # desain situs
│   │   └── admin.css        # tampilan dashboard
│   ├── js/
│   │   ├── main.js          # interaksi situs & animasi
│   │   ├── kabar.js         # daftar kabar dari Supabase
│   │   ├── artikel.js       # halaman artikel
│   │   ├── galeri.js        # grid galeri & lightbox
│   │   ├── admin.js         # dashboard admin
│   │   └── supabase-config.js  # URL, kunci publik, satu instance client
│   ├── img/                 # foto Kali Opak, Watu Ngelak, sawah, galeri
│   └── video/               # video latar beranda
├── docs/
│   └── preview.jpeg         # pratinjau beranda untuk README
└── README.md
```

## 🗄️ Kabar & Supabase

Tabel `articles` menyimpan judul, slug, ringkasan, isi Markdown, gambar, kategori, status (`draft` / `published`), dan tanggal terbit. Tabel `gallery` menyimpan foto dan keterangan, dengan berkas gambar di bucket Storage `covers`.

**Keamanan lewat Row Level Security:**

- pengunjung hanya bisa **membaca artikel yang sudah terbit**;
- hanya email admin di tabel `admins` yang bisa **menulis, mengubah, dan menghapus**;
- kunci *publishable* di `assets/js/supabase-config.js` aman dipakai di browser karena RLS yang membatasi akses.

**Konfigurasi URL di Supabase** (Authentication → URL Configuration):

- *Site URL*: `https://padukuhanputon.page`
- *Redirect URLs*: `https://padukuhanputon.page/**` dan `http://localhost:3000/**` untuk pengembangan lokal

## 🔎 SEO & AI discovery

- **Satu domain utama**: semua URL kanonis, Open Graph, dan JSON-LD menunjuk ke `https://padukuhanputon.page`. Alamat `*.pages.dev` dan `www.padukuhanputon.page` dialihkan **301** oleh `functions/_middleware.js`.
- **JSON-LD** di beranda: `WebSite`, `AdministrativeArea` (lokasi & kode pos), `TouristAttraction` (Watu Ngelak), dan `FAQPage` sesuai pertanyaan yang tampil.
- **`sitemap.xml`** hanya memuat halaman yang dapat diindeks (beranda dan galeri) beserta gambar, dan **`robots.txt`** menunjuk ke sana, menutup `/admin`, serta mendeklarasikan [Content Signals](https://contentsignals.org) (`search=yes, ai-input=yes, ai-train=no`).
- **`llms.txt`** merangkum situs untuk LLM/AI agent, ditautkan dengan `<link rel="describedby">`, dan didaftarkan di manifest **ARD** (`.well-known/ard.json`) sesuai spesifikasi [Agentic Resource Discovery](https://agenticresourcediscovery.org).
- **API Catalog**: `.well-known/api-catalog` (RFC 9727, `application/linkset+json`) menautkan `service-desc` ke spesifikasi OpenAPI `.well-known/openapi.json` dan `service-doc` ke `llms.txt`.
- **ARD**: `/.well-known/ai-catalog.json` (katalog agen: llms.txt, OpenAPI, api-catalog, auth.md) ditunjuk oleh `Agentmap:` di robots.txt dan `<link rel="ai-catalog">` di setiap halaman.
- **auth.md**: `/auth.md` menjelaskan ke agen bahwa situs tidak menerbitkan kredensial (akses anonim), tanpa OAuth atau pendaftaran agen.
- **Link headers**: middleware menambahkan header `Link` di beranda (`api-catalog`, `service-desc` ke `openapi.json`, `service-doc` ke `llms.txt`) sesuai RFC 8288/RFC 9727.
- **Markdown for Agents**: `functions/_middleware.js` melakukan negosiasi konten — permintaan dengan `Accept: text/markdown` menerima versi markdown halaman (`Content-Type: text/markdown`, `Vary: Accept`, `x-markdown-tokens`), sedangkan peramban tetap menerima HTML.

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

Situs terpasang di Cloudflare Pages: **[padukuhanputon.page](https://padukuhanputon.page)**. Alamat `padukuhanputon.pages.dev` dan `www.padukuhanputon.page` dialihkan 301 ke domain utama lewat `functions/_middleware.js`.

```bash
npx wrangler login
npx wrangler pages deploy . --project-name padukuhanputon --branch main
```

> Versi lama (Netlify): [padukuhanputon.netlify.app](https://padukuhanputon.netlify.app) — sebaiknya diarahkan ke domain utama agar tidak ada konten ganda.

## 📄 Lisensi & kredit

Konten, foto, dan cerita © Padukuhan Puton. Kode situs dapat dipelajari dan dipakai ulang dengan menyebut sumbernya.

<div align="center">
<sub>© 2026 Padukuhan Puton · Dibuat untuk warga Puton</sub>
</div>
