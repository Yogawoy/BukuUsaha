# Product Requirements Document (PRD): Aplikasi Perhitungan & AI Advisor Multi-UMKM

**Nama Proyek (Sementara):** `[Nama Aplikasi / BukuUsaha]`  
**Platform:** Mobile (Android & iOS via React Native Expo) + REST API Backend  
**Model Akses:** Multi-Tenant Terbuka (Setiap pengguna bebas mendaftar dan mengelola satu atau lebih UMKM miliknya sendiri)  
**Dokumen Desain Terkait:** `DESIGN.md` *(akan difinalisasi setelah referensi visual diberikan)*

## 1. Ringkasan Produk & Masalah yang Diselesaikan

### Latar Belakang Masalah
Sebagian besar aplikasi pembukuan UMKM di Indonesia hanya berhenti pada pencatatan pemasukan dan pengeluaran harian. Di lapangan, pelaku UMKM sering mengalami tiga kendala utama:
1. Kesulitan menghitung **HPP (Harga Pokok Penjualan)**, menentukan harga jual dengan margin aman, dan menghitung **BEP (Break Even Point)** secara akurat.
2. Memiliki catatan transaksi, tetapi tidak tahu cara membaca angka tersebut untuk mengambil keputusan bisnis (misalnya mengapa laba turun saat omzet ramai, atau pos pengeluaran mana yang membengkak).
3. Pelaku usaha yang memiliki lebih dari satu lini bisnis (misalnya usaha kuliner sekaligus jasa/retail) terpaksa mencampur pencatatan atau menggunakan beberapa aplikasi terpisah.

### Solusi Utama
Membangun aplikasi mobile yang menggabungkan tiga pilar dalam satu ekosistem terisolasi per UMKM:
1. **Multi-UMKM Terbuka:** Satu akun pengguna dapat mendaftarkan, mengelola, dan berpindah antar profil UMKM secara instan dengan isolasi data ketat.
2. **Mesin Perhitungan Bisnis Deterministik:** Kalkulator HPP, simulasi harga jual/margin, kalkulator BEP, dan ringkasan Laba Rugi serta Arus Kas yang dihitung 100% deterministik di sistem (tanpa kesalahan hitung).
3. **AI Business Advisor Chatbot:** Fitur unggulan berupa konsultan bisnis berbasis AI yang terhubung langsung ke data transaksi dan produk UMKM aktif melalui *context injection* dan *function calling* untuk memberi analisis serta rekomendasi nyata.

## 2. Target Pengguna & Kategori UMKM

| Segmen Pengguna | Karakteristik Utama | Kebutuhan Prioritas |
| :--- | :--- | :--- |
| Pemilik UMKM Tunggal | Menjalankan 1 usaha aktif (warung makan, kedai kopi, toko retail, laundry, bengkel). | Pencatatan harian cepat, hitung HPP tanpa rumus rumit, dan saran praktis menaikkan margin. |
| Pemilik Multi-UMKM | Mengelola 2 atau lebih lini usaha berbeda secara paralel. | Pindah profil usaha (*switch business*) cepat dengan laporan keuangan dan riwayat AI terpisah. |
| Calon Perintis Usaha | Belum memiliki transaksi harian, sedang merencanakan modal dan harga jual. | Simulasi HPP, target BEP, dan konsultasi AI mode *cold-start* untuk validasi harga jual. |

**Kategori UMKM yang Didukung:**
- `FNB` (Kuliner, minuman, katering, bakery)
- `RETAIL` (Toko kelontong, fesyen, reseller, dagang barang jadi)
- `SERVICE` (Laundry, barbershop, bengkel, jasa kreatif)
- `OTHER` (Kategori usaha umum lainnya)

## 3. Arsitektur Multi-UMKM (Multi-Tenant Isolation)

Sistem menggunakan pola **Single Database, Shared Schema** dengan isolasi berbasis `businessId`:
- **Relasi Akun ke Usaha:** `User` memiliki relasi **1-to-Many** terhadap `Business`.
- **Onboarding Guard:** Pengguna baru yang belum memiliki UMKM (`businesses.length === 0`) otomatis diarahkan ke layar pembuatan UMKM pertama sebelum dapat mengakses tab utama.
- **Isolasi Backend (Anti-IDOR):** Seluruh endpoint operasional berada di bawah prefix `/api/businesses/:businessId/*` dan wajib melewati middleware `requireBusinessAccess` yang memvalidasi `business.userId === req.user.id`.
- **Isolasi State Mobile:** `activeBusinessId` disimpan secara persisten di storage lokal. Seluruh *query key* data (dashboard, transaksi, produk, sesi chat) wajib menyertakan `activeBusinessId` sehingga perpindahan UMKM tidak pernah meninggalkan *stale cache*.

## 4. Spesifikasi Fitur Fungsional

### Modul 1: Autentikasi & Onboarding UMKM
- Registrasi akun (nama, email, password) dan login berbasis JWT.
- Layar onboarding pembuatan UMKM pertama yang mengumpulkan konteks awal bagi sistem dan AI:
  - Nama UMKM
  - Kategori usaha (`FNB`, `RETAIL`, `SERVICE`, `OTHER`)
  - Modal awal (Rupiah, opsional/default 0)
  - Estimasi biaya tetap bulanan seperti sewa, listrik, gaji tetap (Rupiah)
  - Target omzet bulanan (Rupiah)

### Modul 2: Manajemen Multi-UMKM & Business Switcher
- **Business Switcher** di header utama untuk berpindah antar UMKM milik pengguna secara instan.
- Halaman **Profil & Daftar UMKM** untuk menambah UMKM baru, mengubah profil/biaya tetap/target omzet, atau menghapus UMKM (dengan konfirmasi eksplisit).

### Modul 3: Dashboard Ringkasan Keuangan & Proactive Insight
- Kartu metrik utama berdasarkan UMKM aktif dan filter periode (**Harian**, **Mingguan**, **Bulanan**):
  - Total Omzet (Pemasukan)
  - Total Biaya (Pengeluaran)
  - Laba Bersih dan Persentase Margin Bersih
  - Arus Kas (Cashflow) dan perbandingan tren dengan periode sebelumnya
- **Proactive AI Insight Card:** Menampilkan 1 sampai 2 rekomendasi otomatis di dashboard berdasarkan anomali data nyata (misalnya rasio biaya operasional melebihi ambang aman atau produk dengan margin tipis).

### Modul 4: Pencatatan Transaksi Harian
- Daftar riwayat transaksi per UMKM dengan paginasi, pencarian berdasarkan catatan, serta filter tipe (`INCOME` / `EXPENSE`), kategori, dan rentang tanggal.
- Form input cepat pemasukan dan pengeluaran dengan input Rupiah terformat otomatis (`Rp 150.000`), pemilihan kategori, tanggal transaksi, dan catatan opsional.
- Dukungan edit dan hapus transaksi yang langsung memperbarui ringkasan dashboard.

### Modul 5: Kalkulator Bisnis UMKM (HPP, Margin & BEP)
- **Builder HPP Produk:** Pengguna membuat produk baru dan menambahkan daftar komponen biaya secara dinamis (contoh untuk F&B: bahan baku + kemasan; untuk Retail: harga kulakan + ongkir; untuk Jasa: bahan habis pakai + komisi tenaga).
- **Kalkulasi Otomatis (Deterministik):**
  - `HPP per Unit` = total seluruh komponen biaya produk
  - `Laba Kotor per Unit` = `Harga Jual - HPP per Unit`
  - `Margin Kotor (%)` = `(Laba Kotor / Harga Jual) * 100`
  - **Simulasi Target Margin:** Pengguna dapat memasukkan target margin (misalnya 35% atau 45%) untuk mendapatkan rekomendasi harga jual minimum.
  - **Kalkulator BEP:** Menghitung jumlah unit dan omzet bulanan yang dibutuhkan untuk menutup `monthlyFixedCost` UMKM aktif (`BEP Unit = Biaya Tetap Bulanan / Margin Kontribusi per Unit`).
- Produk hasil kalkulasi disimpan ke daftar produk UMKM agar dapat dianalisis langsung oleh AI Chatbot.

### Modul 6: AI Business Advisor Chatbot (Fitur Unggulan)
- **Daftar Sesi Percakapan per UMKM:** Setiap UMKM memiliki daftar sesi chat terpisah agar konteks konsultasi tidak pernah tercampur.
- **Ruang Chat Interaktif:** Mendukung *quick prompts* (contoh: *"Analisis laba bulan ini"*, *"Cek produk paling untung"*, *"Simulasi kenaikan bahan baku 15%"*), indikator pemrosesan, dan tombol umpan balik jawaban (*Membantu* / *Kurang Tepat*) untuk evaluasi kualitas AI.
- **Mode Cold-Start:** Jika UMKM baru belum memiliki data transaksi, chatbot secara otomatis menyesuaikan diri dengan profil usaha dan data kalkulator HPP/BEP untuk membantu simulasi modal, penentuan harga, dan strategi awal.

## 5. Arsitektur AI Engineering & Anti-Halusinasi

Untuk menjamin keakuratan angka finansial, sistem menerapkan prinsip **Deterministic Calculation + Generative Reasoning**:

1. **Larangan Hitung Mentah oleh LLM:** LLM (Gemini API) tidak pernah diberi ratusan baris transaksi mentah untuk dijumlahkan sendiri. Seluruh angka dihitung oleh `calculation.service.ts` di backend.
2. **Function Calling (Tool-Use AI):** AI dibekali fungsi terverifikasi ke backend:
   - `getFinancialSummary(period)` — mengambil omzet, total biaya, laba bersih, cashflow, dan perbandingan periode sebelumnya.
   - `getProductMargins()` — mengambil daftar produk, HPP, harga jual, dan urutan margin tertinggi hingga terendah.
   - `getExpenseBreakdown(period)` — mengambil rincian pengeluaran per kategori dan pos biaya terbesar.
   - `simulatePriceOrCostChange(productId, costChangePercent, priceChangePercent)` — menghitung dampak simulasi kenaikan bahan baku atau perubahan harga jual terhadap margin dan BEP secara eksak.
3. **UMKM Domain Knowledge & Prompt Architecture:** `prompt.builder.ts` memuat benchmark sehat per kategori usaha (F&B, Retail, Jasa), pedoman gaya komunikasi konkret dalam bahasa Indonesia, serta *few-shot examples* agar rekomendasi AI selalu menyertakan angka relevan dan langkah aksi yang bisa langsung dilakukan.
4. **Memory Management & Guardrails:**
   - Riwayat pesan yang dikirim ke LLM dibatasi menggunakan *sliding window* (6 sampai 10 pesan terakhir) ditambah ringkasan sesi lama untuk mengontrol biaya token.
   - Guardrails menolak permintaan di luar domain bisnis/keuangan UMKM dan memitigasi *prompt injection*.
   - Rate limiting harian per pengguna dan pencatatan pemakaian token pada tabel `AiUsageLog`.
5. **Proactive Insight Caching:** Rekomendasi dashboard dihasilkan menggunakan *Structured JSON Output* dan disimpan di `BusinessInsightCache`, lalu hanya di-regenerate ketika terjadi perubahan transaksi signifikan atau pergantian periode.
6. **AI Evaluation Harness:** Skrip uji otomatis berisi 25 sampai 30 skenario *golden test* (F&B untung, Retail rugi, Jasa *cold-start*, simulasi kenaikan biaya, dan uji *prompt injection*) untuk memastikan 0% kesalahan angka terhadap output `calculation.service.ts`.

## 6. Arsitektur Teknis & Skema Data

### Tech Stack
- **Mobile (`umkm-mobile`):** React Native (Expo Router), TypeScript strict mode, NativeWind, TanStack Query, Zustand, `AsyncStorage` / `expo-secure-store`, `lucide-react-native`.
- **Backend (`umkm-api`):** Node.js, Express, TypeScript strict mode, Prisma ORM, PostgreSQL, Zod, JWT (`jsonwebtoken` + `bcryptjs`).
- **AI Layer:** Google Gemini API (dengan dukungan Function Calling & Structured JSON Output).

### Entitas Database Inti
| Tabel | Peran Utama | Kunci Relasi & Indeks |
| :--- | :--- | :--- |
| `User` | Akun pengguna utama | `id`, `email` (unique) |
| `Business` | Profil UMKM milik pengguna | `userId`, `@@index([userId])` |
| `Product` | Produk/layanan beserta HPP dan harga jual | `businessId`, `@@index([businessId])` |
| `HppComponent` | Rincian komponen biaya pembentuk HPP | `productId`, `@@index([productId])` |
| `Transaction` | Catatan pemasukan & pengeluaran harian | `businessId`, `@@index([businessId, transactionDate])` |
| `ChatSession` | Sesi konsultasi AI terisolasi per UMKM | `businessId`, `@@index([businessId])` |
| `ChatMessage` | Pesan percakapan user dan assistant | `sessionId`, `@@index([sessionId, createdAt])` |
| `BusinessInsightCache` | Cache rekomendasi proaktif dashboard | `businessId`, `periodKey` |
| `AiUsageLog` | Log pemakaian token dan kontrol kuota | `userId`, `businessId`, `createdAt` |
| `AiFeedback` | Umpan balik kualitas jawaban AI | `messageId`, `rating`, `comment` |

*Catatan Presisi Finansial:* Seluruh nominal Rupiah di database disimpan menggunakan tipe integer penuh (`BigInt`) untuk menghindari kesalahan pembulatan *floating-point*, disertai helper serialisasi JSON khusus.

### Kontrak Endpoint API Utama
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Multi-UMKM:** `GET /api/businesses`, `POST /api/businesses`, `PATCH /api/businesses/:businessId`, `DELETE /api/businesses/:businessId`
- **Produk & HPP:** `GET /api/businesses/:businessId/products`, `POST /api/businesses/:businessId/products`, `PATCH /api/businesses/:businessId/products/:productId`, `DELETE /api/businesses/:businessId/products/:productId`
- **Transaksi:** `GET /api/businesses/:businessId/transactions`, `POST /api/businesses/:businessId/transactions`, `PATCH /api/businesses/:businessId/transactions/:txId`, `DELETE /api/businesses/:businessId/transactions/:txId`
- **Analitik & Simulasi:** `GET /api/businesses/:businessId/analytics/summary`, `POST /api/businesses/:businessId/analytics/bep-simulate`, `GET /api/businesses/:businessId/analytics/insights`
- **AI Chatbot:** `GET /api/businesses/:businessId/chat/sessions`, `POST /api/businesses/:businessId/chat/sessions`, `GET /api/businesses/:businessId/chat/sessions/:sessionId/messages`, `POST /api/businesses/:businessId/chat/sessions/:sessionId/messages`, `POST /api/businesses/:businessId/chat/messages/:messageId/feedback`

## 7. Master Roadmap Eksekusi (18 Stage — Frontend First)

Strategi pengembangan dimulai dari **Frontend First** menggunakan *repository layer* lokal yang kontrak datanya identik dengan REST API, diikuti pembangunan Backend Core, AI Engineering, dan integrasi akhir.

| Fase | Stage | Fokus Pekerjaan |
| :--- | :--- | :--- |
| Fase A: Frontend Mobile | Stage 1 | Inisialisasi Expo + TypeScript + NativeWind, `DESIGN.md`, `lib/format.ts`, dan komponen UI dasar |
| Fase A: Frontend Mobile | Stage 2 | Kontrak data (`types/domain.ts`), Zustand Multi-UMKM store, TanStack Query, dan *mock repository* lokal |
| Fase A: Frontend Mobile | Stage 3 | Layar Login, Register, *route guard* 0 UMKM, dan Onboarding Buat UMKM Pertama |
| Fase A: Frontend Mobile | Stage 4 | Bottom Tab Bar, Header `BusinessSwitcher`, dan Manajemen Daftar UMKM di Profil |
| Fase A: Frontend Mobile | Stage 5 | Dashboard Ringkasan Keuangan (Harian/Mingguan/Bulanan) dan Kartu Proactive Insight |
| Fase A: Frontend Mobile | Stage 6 | Modul Pencatatan Transaksi (list, filter, pencarian, input/edit/hapus cepat) |
| Fase A: Frontend Mobile | Stage 7 | Modul Kalkulator UMKM (Builder HPP dinamis, simulasi harga & margin, kalkulator BEP) |
| Fase A: Frontend Mobile | Stage 8 | Layar AI Business Advisor Chatbot (sesi per UMKM, ruang chat, *quick prompts*, *cold-start*, feedback) |
| Fase B: Backend Core | Stage 9 | Fondasi Express + TypeScript + Prisma + PostgreSQL, skema Multi-UMKM, serialisasi `BigInt`, middleware anti-IDOR |
| Fase B: Backend Core | Stage 10 | API Auth (JWT) dan CRUD Profil Multi-UMKM dengan validasi Zod |
| Fase B: Backend Core | Stage 11 | API Produk, Komponen HPP, dan Transaksi Operasional dengan paginasi dan filter |
| Fase B: Backend Core | Stage 12 | `calculation.service.ts`: mesin hitung deterministik HPP, Margin, BEP, Laba Rugi, Cashflow, dan tren |
| Fase C: AI Engineering | Stage 13 | UMKM Domain Knowledge Base (`knowledge/`), `prompt.builder.ts`, *few-shot examples*, dan protokol *cold-start* |
| Fase C: AI Engineering | Stage 14 | `ai-context.service.ts` dan pendaftaran *Function Calling* Gemini API ke mesin hitung backend |
| Fase C: AI Engineering | Stage 15 | Chat Orchestrator, *sliding window* memori, *guardrails*, rate limiting, dan `AiUsageLog` |
| Fase C: AI Engineering | Stage 16 | Proactive Insight Engine (*Structured JSON Output*) dan caching di `BusinessInsightCache` |
| Fase C: AI Engineering | Stage 17 | AI Evaluation Harness (25–30 *golden test cases* anti-halusinasi) dan endpoint `AiFeedback` |
| Fase D: Integrasi | Stage 18 | Migrasi *mock repository* mobile ke API asli, uji end-to-end lintas akun/UMKM, dan finalisasi |

## 8. Kebutuhan Non-Fungsional & Standar Kualitas

- **Keamanan Data:** Password di-hash menggunakan `bcryptjs`, autentikasi memakai Bearer JWT, validasi payload wajib menggunakan `zod`, dan setiap akses sumber daya UMKM wajib lolos cek kepemilikan `businessId`.
- **Akurasi Numerik:** 0% toleransi perbedaan antara angka yang tampil di kalkulator/dashboard dan angka yang dikutip oleh AI Chatbot.
- **Kualitas Antarmuka (`DESIGN.md`):** Mengikuti referensi visual yang akan ditetapkan di `DESIGN.md`, dengan kontras teks minimal WCAG AA, target sentuh minimal 44px, tipografi angka tabular (`tabular-nums`), dan bebas elemen visual generik.
- **Kesiapan Pengembangan:** Seluruh tahap dieksekusi satu per satu (*sequential single-stage*) dengan verifikasi `tsc --noEmit` sebelum lanjut ke stage berikutnya.
