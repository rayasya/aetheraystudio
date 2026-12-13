# Aetheray Studio (`aetheraystudio.com`)

Landing page statis untuk **Aetheray Studio** (`@madebyaetheray`) — studio jasa pembuatan website, aplikasi mobile, dan sistem custom. Dibangun dengan Astro 5 (static output), GSAP, font Sora self-hosted, dan gaya visual *Editorial Blueprint*.

## Menjalankan Secara Lokal

Prasyarat: Node.js 20+ (teruji di Node 24).

```bash
npm install
npm run dev       # server pengembangan lokal
npm run build     # build statis ke folder dist/
npm run preview   # pratinjau hasil build dist/
```

## Struktur Proyek

```text
src/
  config/site.ts        # Nomor WhatsApp, email, handle IG, dan metadata SEO
  layouts/BaseLayout.astro
  pages/index.astro     # Susunan 6 seksi utama halaman
  components/           # Hero, Masalah, Layanan, CaraKerja, Tentang, Penutup (+ ProyekContoh)
  scripts/motion.ts     # Interaksi UI & animasi GSAP (hormat prefers-reduced-motion)
  styles/global.css     # Variabel palet arang & jingga + gaya blueprint
public/
  fonts/                # Sora-Regular.woff2 & Sora-Medium.woff2 (self-hosted)
  logo.svg              # Simbol vektor resmi Aetheray
  favicon.svg           # Favicon sederhana (lengkungan luar + sinar)
  og-image.png          # Gambar Open Graph 1200x630
  robots.txt
```

> Untuk mengubah nomor WhatsApp, pesan awal `wa.me`, atau email, cukup edit [src/config/site.ts](./src/config/site.ts). Komponen `ProyekContoh.astro` disimpan siap pakai dan dapat diaktifkan kembali di `src/pages/index.astro`.

## Deploy ke Cloudflare Pages

1. Push repositori ini ke GitHub (`origin`: `rayasya/aetheraystudio.git`).
2. Di Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Isi konfigurasi build:
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Environment variable (opsional bila build gagal versi Node):** `NODE_VERSION=22`
4. Setelah aktif di `*.pages.dev`, hubungkan custom domain `aetheraystudio.com` dan `www.aetheraystudio.com`.
