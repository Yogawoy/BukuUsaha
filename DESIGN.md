Design System Specification (DESIGN.md)

Referensi Visual: Finora Fintech UI + Curved Notched Floating Bottom Tab Bar (diadaptasi untuk Aplikasi Perhitungan & AI Advisor Multi-UMKM)

Platform Target: React Native (Expo Router) + NativeWind (Android & iOS)

Dokumen Terkait: PRD.md

1. Filosofi & Prinsip Visual

Antarmuka dirancang dengan estetika Clean Financial Utility: tenang, modern, tajam untuk pembacaan angka Rupiah, dan terstruktur dengan hierarki Hero-First.

Elevasi Jelas di Atas Kanvas Lembut: Latar belakang layar menggunakan cool off-white #F6F8F9 sehingga setiap kartu putih #FFFFFF memiliki pemisahan tegas melalui border 1px #E2E8F0 dan bayangan halus berlapis (bukan kartu datar di atas putih polos).

Hero-First Hierarchy: Layar utama dibuka dengan satu kartu ringkasan gelap (Deep Forest Emerald) yang memuat metrik paling krusial bagi UMKM aktif, diikuti permukaan terang untuk daftar operasional dan aksi cepat.

Tenang Terhadap Angka Biaya: Pengeluaran di daftar transaksi memakai tinta gelap #0F172A (bukan merah semua), sedangkan pemasukan memakai hijau #059669. Warna merah #DC2626 dicadangkan khusus untuk kondisi rugi, defisit, peringatan kritis, dan aksi hapus.

Aturan Ketat Anti AI-Slop:

Dilarang menggunakan emoji di seluruh teks, header, kategori, maupun pesan kosong.

Dilarang menggunakan tombol, badge, atau chip kapsul penuh (rounded-full) bergaya AI pada konten layar. Gunakan geometri tegas (rounded-[6px] sampai rounded-[12px]) dan tab bergaris bawah atau segmented control persegi melengkung. (Pengecualian tunggal: tombol lingkaran tengah mengapung pada Curved Notched Bottom Navbar sesuai referensi desain).

Dilarang menggunakan titik status berwarna (seperti bullet dot di samping status); gunakan badge tipografi bersih (TagBadge).

Dilarang menggunakan gradien neon, glassmorphism, efek mengambang/memantul berlebihan, metrik palsu, atau tanda em dash pada copy UI.

Seluruh header dan sel tabel (jika ada) wajib rata kiri (text-left), sementara kolom nominal uang rata kanan (text-right) dengan angka tabular.

1. Palet Warna (Color Tokens)

Kategori

Nama Token

Hex

Penggunaan

Brand

brand-primary

# 0B6B4F

Tombol CTA utama, tab aktif, tombol tengah navbar, warna dasar Hero Card

Brand

brand-dark

# 064E3B

Ujung gradasi Hero Card, tooltip nominal grafik, state pressed

Brand

brand-accent

# 10A37F

Garis grafik tren, indikator pertumbuhan positif, highlight sekunder

Brand

brand-soft

# E6F4EF

Latar ubin Quick Actions, kartu Proactive AI Insight, tombol sekunder

Brand

brand-soft-border

# B7E4D5

Border halus 1px untuk kartu Proactive AI Insight

Neutral

bg-canvas

# F6F8F9

Latar belakang utama seluruh layar

Neutral

bg-surface

# FFFFFF

Permukaan kartu utama, input field, modal, bottom sheet, badan navbar

Neutral

bg-subtle

# EEF2F6

Latar track segmented control, skeleton loading, latar ikon netral

Neutral

border-default

# E2E8F0

Border 1px kartu, input field, dan garis pemisah antar baris

Text

text-primary

# 0F172A

Judul layar, nominal utama, nama produk/transaksi, teks chat

Text

text-secondary

# 64748B

Subtitle kategori, label form, teks pendukung

Text

text-muted

# 94A3B8

Timestamp, placeholder input, ikon tab tidak aktif, sumbu grafik

Semantic

semantic-income

# 059669

Nominal pemasukan (+Rp ...), tren naik positif

Semantic

semantic-danger

# DC2626

Rugi/defisit, validasi error form, tombol hapus

Semantic

semantic-warning

# B45309

Peringatan margin tipis atau rasio biaya operasional tinggi

Palet Grafik & Kategori (Terkontrol, Non-Pelangi):

Gunakan maksimal 5 warna yang selaras saat menampilkan Donut Chart atau ikon kategori: #0B6B4F (Emerald), #10A37F (Teal Mint), #334155 (Slate), #0284C7 (Ocean Blue), dan #D97706 (Warm Amber).

1. Tipografi (Font Family & Scale)

Font Utama: Inter via @expo-google-fonts/inter (Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold).

Angka Tabular Wajib: Setiap elemen teks yang menampilkan nominal Rupiah, persentase, atau metrik wajib memakai fontVariant: ['tabular-nums'].

Token

Ukuran

Weight

Line Height

Letter Spacing

Penggunaan

display-hero

30px

Bold (700)

36px

-0.5px

Nominal utama di Hero Card (Rp 12.450.000)

title-screen

20px

Bold (700)

26px

-0.3px

Judul layar di header

title-section

16px

SemiBold (600)

22px

-0.2px

Judul section (Transaksi Terbaru, Simulasi BEP)

title-item

14px

SemiBold (600)

20px

0px

Nama transaksi, nama produk, nama UMKM

body-regular

14px

Regular (400)

21px

0px

Isi jawaban AI Chatbot, deskripsi kartu insight

label-control

13px

Medium (500)

18px

0px

Label input form, label tombol Quick Actions

caption-meta

12px

Medium (500)

16px

0px

Tanggal/jam, kategori, label tab navigasi

1. Layout, Spacing, Radius & Elevasi

Padding Horizontal Layar: 16px (konsisten di seluruh layar).

Jarak Antar Section: 20px (makro-whitespace lebih lega dibanding jarak internal kartu).

Padding Internal Kartu: 16px untuk SectionCard, 20px untuk HeroCard.

Target Sentuh Minimum: 44px x 44px untuk seluruh tombol, ikon aksi, baris menu, dan item Business Switcher.

Skala Border Radius:

HeroCard & Bottom Sheet: 16px (rounded-2xl)

SectionCard & Modal: 12px (rounded-xl)

Button, TextInput, QuickActionTile, Segmented Control: 10px (rounded-[10px])

TagBadge (kategori/status): 4px (rounded-[4px])

Elevasi Kartu (SectionCard):

Border 1px solid #E2E8F0

iOS Shadow: shadowColor: '#0F172A', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 12

Android: elevation: 2

1. Spesifikasi Komponen Kunci & Pemetaan Layar

A. Header & Multi-UMKM Business Switcher

Terletak di puncak tab utama.

Sisi kiri: Trigger tombol persegi melengkung bersih menampilkan Nama UMKM Aktif (15px Bold), TagBadge kategori (F&B, Retail, Jasa), dan ikon ChevronDown (Lucide).

Ketuk trigger membuka Bottom Sheet Business Switcher: daftar seluruh UMKM milik pengguna dengan indikator aktif (Check emerald), plus tombol Tambah UMKM Baru.

B. Hero Card (Diadaptasi dari Kartu Saldo Finora)

Latar gelap Deep Emerald (#0B6B4F ke #064E3B), sudut 16px, padding 20px.

Baris atas: Label periode (Laba Bersih Bulan Ini) + tombol kecil Detail / Ubah Target (bg-white/15, rounded-[6px]).

Baris tengah: Nominal besar putih (display-hero, tabular-nums).

Baris bawah: Ringkasan pembanding ringkas (misal +12,4% dibanding bulan lalu atau Omzet Rp 8.500.000 | Biaya Rp 5.200.000).

C. 4-Column Quick Actions (Beranda)

Grid 4 kolom simetris tepat di bawah Hero Card: Catat Masuk, Catat Keluar, Hitung HPP, Tanya AI.

Setiap item berupa ubin persegi (48px–52px, rounded-[12px]) berlatar Soft Mint #E6F4EF dengan ikon Lucide #0B6B4F (20px) dan label 12px Medium di bawahnya.

D. Proactive AI Insight Card (Diadaptasi dari Kartu "Money Tip" Finora)

Latar Soft Mint #E6F4EF, border 1px solid #B7E4D5, radius 12px, padding 14px.

Ikon Sparkles atau Lightbulb monokrom #0B6B4F di sisi kiri, judul singkat (Analisis AI), 1 sampai 2 kalimat rekomendasi konkret yang menyebut angka UMKM aktif, dan ikon ChevronRight untuk langsung membuka diskusi di AI Chatbot.

E. Chronological Transaction Row

Pengelompokan tanggal tegas di atas daftar (Hari Ini, Kemarin, 12 Des 2026).

Tiap baris diletakkan dalam SectionCard berpemisah 1px #EEF2F6: ubin ikon kategori 40px x 40px (rounded-[10px]), kolom tengah (judul + kategori), kolom kanan (nominal rata kanan + jam).

F. Layar AI Business Advisor Chatbot

Header menampilkan nama UMKM aktif sebagai pengingat konteks data (contoh: AI Advisor: Kedai Kopi Senja) dan tombol daftar riwayat sesi.

Bubble User: latar Deep Emerald #0B6B4F, teks putih, sudut 12px (sudut kanan-bawah 4px).

Bubble AI Assistant: latar putih #FFFFFF, border 1px #E2E8F0, teks #0F172A, mendukung format angka/poin rapi, disertai tombol aksi kecil di bawah bubble (Membantu / Kurang Tepat).

Quick Prompts: baris ubin persegi melengkung (rounded-[8px], border #E2E8F0, latar #FFFFFF, bukan rounded-full) di atas input bar.

G. Bottom Tab Navigation (Curved Notched Floating Bar + Center AI FAB)

Mengikuti referensi desain navbar cekung dengan tombol lingkaran mengapung di tengah untuk menonjolkan fitur unggulan AI Advisor:

Bentuk & Geometri Bar: Container mengapung (floating) berjarak 12px–16px dari tepi kiri/kanan dan aman di atas safe area bottom inset, berlatar putih #FFFFFF, sudut luar membulat 24px, dan bayangan lembut (shadowColor: '#0F172A', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.09, shadowRadius: 20, elevation: 8).

Lengkungan Cekung Tengah (SVG Bezier Cutout): Bagian atas tengah bar membentuk cekungan kurva U yang mulus menggunakan react-native-svg (Svg + Path cubic Bezier) yang menghitung lebar dinamis berdasarkan useWindowDimensions().width agar presisi di semua ukuran layar Android & iOS.

Tombol Tengah Mengapung (Center AI FAB): Lingkaran 56px x 56px (borderRadius: 28) yang duduk tepat di dalam cekungan tengah dan terangkat sekitar 20px–22px di atas garis atas navbar, berlatar Deep Emerald #0B6B4F (berubah #064E3B saat aktif/ditekan) dengan bayangan tegas dan ikon putih Lucide Sparkles atau MessageSquareText (24px) tanpa label teks di bawah lingkaran.

Susunan 5 Tab Simetris (2 Kiri + 1 Tengah Mengapung + 2 Kanan):

Kiri 1: Beranda (Home)

Kiri 2: Transaksi (ReceiptText)

Tengah (Floating FAB): AI Advisor (Sparkles)

Kanan 1: Kalkulator (Calculator)

Kanan 2: Profil (Store)

Status Aktif & Tidak Aktif: Tab kiri/kanan aktif memakai ikon dan label 11px Inter_600SemiBold warna #0B6B4F (atau #0F172A high-contrast); tab tidak aktif memakai warna #94A3B8 (Inter_500Medium). Seluruh layar scroll di dalam (tabs) wajib memberi paddingBottom ekstra (minimal 96px–110px) agar konten bawah tidak tertutup navbar mengapung.

1. Animasi & Transisi

Gunakan transisi cepat dan fungsional (150ms–220ms, kurva halus ease-out / cubic-bezier(0.22, 1, 0.36, 1)) untuk Bottom Sheet, perubahan tab, dan skeleton shimmer.

Hindari animasi melayang terus-menerus atau efek memantul berlebihan.
