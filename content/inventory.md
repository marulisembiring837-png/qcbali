# Inventaris konten website lama (qcindependentbali.com)

Diambil 20 Desember 2026 dari WordPress (tema Elementor + Yoast SEO). Teks lengkap tiap halaman ada di folder [`pages/`](pages/).

## 1. Daftar halaman dan URL (untuk redirect nanti)

| URL lama | Judul SEO lama | Isi | Usulan di website baru |
|---|---|---|---|
| `/` | home - novma qc independent bali | Hero, masalah tanpa QC, kasus kontraktor, 6 keunggulan, 4 layanan, tentang, founder, formulir | `/` |
| `/keunggulan/` | keunggulan - novma qc independent bali | The Advantages of Novma QC Bali | `/why-choose-us/` (atau tetap) |
| `/alur-kerja/` | work flow - novma qc independent bali | 5 tahap kerja sama | `/how-it-works/` (atau tetap) |
| `/faq/` | Faq - novma qc independent bali | 9 pertanyaan | `/faq/` |
| `/gallery/` | gallery - novma qc independent bali | 8 foto konstruksi | `/gallery/` |
| `/kontak/` | contact - novma qc independent bali | Kontak + formulir | `/contact/` (atau tetap) |
| `/visi-dan-misi/` | visi dan misi - novma qc independent bali | **Kosong** (hanya footer) | Gabung ke `/about/` |
| `/hello-world/` | Hello world! | Post bawaan WordPress, harus dibuang | Redirect ke `/` |
| `/post-sitemap.xml`, `/page-sitemap.xml`, `/category-sitemap.xml`, `/author-sitemap.xml`, `/sitemap_index.xml` | Sitemap Yoast | | Redirect ke `/sitemap.xml` |

Anchor menu di beranda: `#Tentang`, `#Layanan`, `#Construction Management`, `#Inspector Independent`, `#Document Review`.

## 2. SEO lama (temuan)

- **Tidak ada meta description** di semua halaman (Yoast tidak diisi). Google memakai potongan teks acak.
- Judul halaman huruf kecil dan bercampur bahasa ("keunggulan", "work flow", "home").
- Tidak ada H1 di beranda dan halaman lain (semua judul H2).
- `og:image` beranda salah: menunjuk ke piksel Facebook, bukan gambar.
- Post "Hello world!" masih terindeks.
- Halaman "visi dan misi" kosong tapi terindeks.
- Bahasa campur: sebagian besar Inggris, tapi ada teks Indonesia (tentang, 2 FAQ, formulir FAQ).
- Sisa konten "Novma Contractor" (FAQ pembayaran, FAQ "garansi 6 bulan / material SNI", copyright "Novma Contractor") yang tidak cocok untuk jasa QC independen.
- Tracking: Facebook Pixel ID `1295573655805182`. Tidak ditemukan Google Analytics.
- Gambar tanpa alt text di sebagian besar foto beranda.

## 3. Data bisnis

- **Nama**: Novma QC Independent Bali (juga ditulis "QC Novma Bali", "Novma QC Bali", "QC Independent Bali")
- **Tagline**: Quality Control Independent Bali, Integrity
- **Founder**: Maruli Sembiring
- **Telepon / WhatsApp**: +62 851 6302 7667 (link: `https://api.whatsapp.com/send?phone=6285163027667&text=Hello!%20`)
- **Email**: office@qcindependentbali.com
- **Alamat** (footer):
  - Jl Raya Uluwatu No 54, Kuta Selatan, Badung, Bali
  - Jl Raya Padonan br Aseman Kawan, Tibubeneng, Kec. Kuta Utara, Badung, Bali
- **Media sosial**: ikon Facebook, Twitter, YouTube ada tapi **tanpa link**. Tombol "Consult by WhatsApp" di halaman kontak juga tanpa link (`#`).
- **Formulir**: Elementor Form (Name, E-mail, No Telepon/WhatsApp, Location, Message). Perlu pengganti di website baru.
- **Target pasar**: investor luar negeri dan pemilik properti (villa, guesthouse) yang membangun di Bali dari jauh.

## 4. Layanan

1. **Independent Inspector**: inspeksi lapangan independen untuk memverifikasi kualitas konstruksi, standar pengerjaan, dan kesesuaian dengan gambar dan spesifikasi, mewakili pemilik.
2. **Construction Management**: koordinasi dan pemantauan pekerjaan agar progres, kualitas, jadwal, dan komunikasi antar pihak sesuai tujuan pemilik.
3. **Document Review**: review gambar kerja, spesifikasi, kontrak, dan dokumen teknis untuk menemukan risiko dan ketidaksesuaian sebelum atau selama konstruksi.
4. **Project Audit (1 or 2 Visit)**: penilaian proyek terfokus lewat 1 atau 2 kunjungan lapangan, lalu rekomendasi ahli.

## 5. Keunggulan (Why Choose Us)

1. Qualified Team · 2. Independent · 3. Good Construction Quality · 4. Transparent & Fair Pricing · 5. Owner Representative · 6. Investor Friendly

(Keenam poin hanya judul, tanpa penjelasan. Halaman `/keunggulan/` punya 8 alasan dalam paragraf.)

## 6. Alur kerja (5 tahap)

1. Meeting or Consultation (gratis, bisa survei lokasi)
2. Package Selection
3. Project Onboarding & Documentation
4. Project Review & Alignment Meeting
5. Site Monitoring, Reporting & Photo Documentation

Skema pembayaran (dari FAQ): 30% saat tanda tangan perjanjian, 60% fase monitoring, 10% final.

Isi laporan: project status overview, quality & workmanship assessment, budget & timeline snapshot, identified risks & deviations, dated photo documentation, clear recommendations.

## 7. Gambar

Logo:
- https://qcindependentbali.com/wp-content/uploads/2026/03/NOVMA_Quality_Control_Logo.png (asli)
- https://qcindependentbali.com/wp-content/uploads/2026/03/cropped-cropped-NOVMA_Quality_Control_Logo.png (favicon)

Foto beranda:
- 2026/03/editt.png
- 2026/03/ChatGPT-Image-Mar-11-2026-08_29_19-PM.png (alt: "Novma - QC Independent Bali")
- 2026/03/businessmen-hands-white-table-with-documents-drafts-scaled.jpg (foto stok)
- 2026/03/business-professionals-reading-agreement-text-scaled.jpg (foto stok)
- 2026/03/WhatsApp-Image-2026-02-17-at-5.48.21-PM.jpeg, …5.49.44-PM.jpeg, …5.49.44-PM-1.jpeg (screenshot kasus TikTok)
- 2026/01/WhatsApp-Image-2026-01-04-at-1.40.45-PM.jpeg (Pengawasan Konstruksi di Bali)
- 2026/01/WhatsApp-Image-2026-01-04-at-3.11.07-PM.jpeg (Checklist Besi struktur di Bali)

Galeri (foto proyek asli):
- 2026/01/WhatsApp-Image-2026-01-04-at-1.36.24-PM.jpeg (Proyek Pembangunan Villa di Bali)
- 2026/01/WhatsApp-Image-2026-01-04-at-2.08.11-PM.jpeg (Jasa renovasi bangunan di Bali)
- 2026/01/WhatsApp-Image-2026-01-04-at-3.44.28-PM.jpeg (Pengecoran Guesthouse di Bali)
- 2026/01/WhatsApp-Image-2026-01-04-at-3.44.28-PM-1.jpeg
- 2026/01/WhatsApp-Image-2026-01-04-at-3.51.02-PM.jpeg (Besi Tulangan Struktur)
- 2026/01/WhatsApp-Image-2026-01-04-at-3.51.02-PM-1.jpeg (Fabrikasi besi tulangan struktur)
- 2026/01/WhatsApp-Image-2026-01-04-at-3.56.36-PM.jpeg (Meja Beton untuk Wastafel)
- 2026/01/WhatsApp-Image-2026-01-04-at-3.56.36-PM-1.jpeg (Plesteran dinding bata ringan di Bali)

Foto lain di media library (belum dipakai): 2026/01/WhatsApp-Image-2026-01-04-at-3.11.50-PM.jpeg (Pengecoran proyek villa Bali), 2026/01/WhatsApp-Image-2026-01-04-at-1.52.52-PM.jpeg (desain autocad), 2026/01/denah.png (denah villa), 2026/01/IMG_3921, IMG_3924, IMG_3925, IMG_0919 (-scaled.jpeg).

Semua path di atas diawali `https://qcindependentbali.com/wp-content/uploads/`. Total 58 file di media library (termasuk logo lama "Novma Contractor" dan ikon SVG).
