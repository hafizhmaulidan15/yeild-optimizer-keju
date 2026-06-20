# PRD — Project B: Yield Optimizer Keju
**Version:** 1.0.0  
**Status:** Draft  
**Tanggal:** Juni 2026  
**Author:** Tim Produk

---

## Daftar Isi

1. [Executive Summary](#1-executive-summary)
2. [Problem Statement](#2-problem-statement)
3. [Goals & Success Metrics](#3-goals--success-metrics)
4. [User Personas](#4-user-personas)
5. [Scope & Out of Scope](#5-scope--out-of-scope)
6. [Fitur & Requirements](#6-fitur--requirements)
7. [Data Model](#7-data-model)
8. [Logika Bisnis & Rumus](#8-logika-bisnis--rumus)
9. [Arsitektur Teknis](#9-arsitektur-teknis)
10. [UI/UX Design Specification](#10-uiux-design-specification)
11. [Tech Stack & Dependency](#11-tech-stack--dependency)
12. [Implementasi & Timeline](#12-implementasi--timeline)
13. [Risiko & Mitigasi](#13-risiko--mitigasi)
14. [Appendix](#14-appendix)

---

## 1. Executive Summary

**Yield Optimizer Keju** adalah aplikasi web internal untuk pabrik keju yang membantu operator dan manajer produksi memantau, memprediksi, dan mengoptimalkan yield (hasil produksi) keju dari setiap batch produksi.

Saat ini, selisih antara yield yang diharapkan dan yield aktual sering terjadi tanpa dapat dianalisis secara sistematis — terutama ketika kualitas susu bervariasi (TS rendah, kadar air tinggi). Aplikasi ini menjadi sistem pencatatan, prediksi, dan analitik terpadu yang menjawab pertanyaan inti: **"Dari volume susu ini, berapa kg keju yang akan kita hasilkan?"**

---

## 2. Problem Statement

### Masalah Utama

| No | Masalah | Dampak |
|----|---------|--------|
| 1 | Yield tidak bisa diprediksi sebelum produksi | Sulit merencanakan stok & penjualan |
| 2 | Tidak ada pencatatan sistematis per batch | Tidak bisa analisis tren atau penyebab kegagalan |
| 3 | Variasi TS susu tidak terdeteksi tepat waktu | Keju gagal atau rendemen sangat rendah |
| 4 | Tidak ada perbandingan real vs target | Tidak ada dasar evaluasi performa operator |
| 5 | Data tersebar di catatan manual / WhatsApp | Kehilangan data historis, tidak bisa diolah |

### Root Cause

Proses produksi keju sangat sensitif terhadap komposisi susu (TS, Fat, Protein) namun tidak ada sistem yang menghubungkan data input susu → proses produksi → output keju secara terintegrasi.

---

## 3. Goals & Success Metrics

### Primary Goals

- **G1:** Digitalisasi pencatatan batch produksi keju (menggantikan catatan manual)
- **G2:** Prediksi yield sebelum produksi dimulai dengan akurasi ≥ 85%
- **G3:** Visualisasi tren untuk mendukung keputusan operasional

### Success Metrics (KPI)

| Metrik | Target | Cara Ukur |
|--------|--------|-----------|
| Akurasi prediksi yield | ≥ 85% (error ≤ 15%) | |prediksi - real| / real |
| Waktu input per batch | ≤ 3 menit | UX testing |
| Adopsi pengguna | 100% batch tercatat dalam 30 hari | Jumlah entri / total produksi |
| Pengurangan yield loss | ≥ 5% dalam 3 bulan | Rata-rata rendemen bulan ini vs baseline |

---

## 4. User Personas

### Persona 1 — Operator Produksi (Primary User)

> **"Saya butuh cara cepat input data produksi tanpa ganggu ritme kerja."**

- **Siapa:** Staf produksi yang menangani proses pembuatan keju setiap hari
- **Device:** Smartphone (Android), mungkin tangan basah/kotor
- **Kebutuhan utama:** Form input sederhana, tombol besar, tidak butuh login rumit
- **Pain point:** Form yang panjang, wajib isi semua field, aplikasi lambat
- **Frekuensi pakai:** Setiap batch (1-3x per hari)

### Persona 2 — Manajer Produksi / Pak Trie (Secondary User)

> **"Saya perlu tahu tren yield minggu ini dan apakah ada batch yang bermasalah."**

- **Siapa:** Pengambil keputusan produksi, perencanaan stok
- **Device:** Laptop / tablet
- **Kebutuhan utama:** Dashboard ringkasan, grafik tren, prediksi akurat
- **Pain point:** Data tersebar, tidak bisa lihat big picture dengan cepat
- **Frekuensi pakai:** Harian (review) + Mingguan (evaluasi)

---

## 5. Scope & Out of Scope

### In Scope (v1.0)

- Input dan penyimpanan data batch produksi
- Kalkulasi rendemen real secara otomatis
- Prediksi yield berdasarkan rumus empiris (TS × 0.65)
- Dashboard dengan chart tren, rendemen, dan perbandingan
- Riwayat batch dengan filter dan sorting
- Rekomendasi teks otomatis (misal: "Jika TS naik 1%, yield +4 kg")

### Out of Scope (v1.0 — pertimbangkan v2.0)

- Prediksi berbasis ML/regresi linear (butuh ≥ 15 data batch)
- Integrasi langsung dengan alat Lactoscan
- Manajemen inventori susu atau bahan baku
- Sistem akuntansi / harga jual keju
- Multi-lokasi / multi-pabrik
- Notifikasi / alert otomatis via WhatsApp/email

---

## 6. Fitur & Requirements

### 6.1 Halaman Input Batch

**FR-01:** Operator dapat mengisi form batch produksi dengan field berikut:

| Field | Tipe | Wajib | Validasi |
|-------|------|-------|----------|
| Tanggal Produksi | Date picker | Ya | Tidak boleh masa depan |
| Jenis Keju | Dropdown | Ya | Mozza, Cottage, Cheddar, Lainnya |
| Volume Susu (L) | Number | Ya | 1 – 2000 |
| Total Solids / TS (%) | Decimal | Ya | 5 – 25 |
| Fat (%) | Decimal | Tidak | 0 – 15 |
| Protein (%) | Decimal | Tidak | 0 – 10 |
| Suhu Koagulasi (°C) | Number | Tidak | 20 – 45 |
| Waktu Koagulasi (menit) | Number | Tidak | 10 – 120 |
| pH saat curd dipotong | Decimal | Tidak | 4.0 – 7.0 |
| Berat Keju Basah Real (kg) | Decimal | Tidak* | ≥ 0 |
| Jumlah pcs | Number | Tidak | ≥ 0 |
| Berat per pcs (kg) | Decimal | Tidak | ≥ 0 |
| Catatan Tambahan | Textarea | Tidak | Max 500 karakter |

> *Berat keju boleh diisi setelah produksi selesai (update batch)

**FR-02:** Setelah TS dan Volume diisi, sistem langsung menampilkan **yield prediksi** secara real-time (tanpa reload).

**FR-03:** Setelah berat keju real diisi, sistem otomatis menghitung:
- Rendemen real (%)
- Selisih vs prediksi (kg dan %)

**FR-04:** Tombol "Simpan Batch" menyimpan data ke database.

**FR-05:** Jika batch sudah tersimpan, operator dapat membuka batch lama dan mengisi/update berat keju real.

---

### 6.2 Halaman Dashboard

**FR-06:** Dashboard menampilkan ringkasan statistik periode yang bisa dipilih (7 hari / 30 hari / semua waktu):

- Total batch diproduksi
- Rata-rata rendemen (%)
- Total volume susu diproses (L)
- Total keju dihasilkan (kg)
- Batch dengan rendemen tertinggi & terendah

**FR-07:** Chart 1 — **Yield Trend per Batch** (line chart)  
- Sumbu X: nomor batch / tanggal  
- Sumbu Y: yield real (kg)  
- Ditampilkan juga garis yield prediksi untuk perbandingan

**FR-08:** Chart 2 — **Rendemen per Jenis Keju** (bar chart)  
- Sumbu X: jenis keju  
- Sumbu Y: rata-rata rendemen (%)  
- Warna berbeda per jenis keju

**FR-09:** Chart 3 — **Real vs Prediksi** (scatter plot)  
- Sumbu X: yield prediksi (kg)  
- Sumbu Y: yield real (kg)  
- Garis diagonal = ideal (prediksi = real)  
- Titik di atas garis = lebih bagus dari prediksi

**FR-10:** Semua chart responsif dan bisa di-hover untuk melihat detail batch.

---

### 6.3 Halaman Prediksi

**FR-11:** Form prediksi cepat: input Volume dan TS → tampilkan yield prediksi secara instan.

**FR-12:** Tampilkan rentang keyakinan: `Prediksi ± 10%` (misalnya: "35 kg ± 3.5 kg")

**FR-13:** Tampilkan rekomendasi otomatis:
- "Jika TS dinaikkan 1%, yield diperkirakan naik ~X kg"
- "Rendemen saat ini tergolong [rendah/normal/tinggi] dibandingkan rata-rata batch sebelumnya"

**FR-14:** Setelah ada ≥ 15 data batch, sistem beralih ke model regresi linear untuk prediksi yang lebih akurat (upgrade otomatis di background).

---

### 6.4 Halaman Riwayat Batch

**FR-15:** Tabel seluruh batch produksi dengan kolom:

| Kolom | Keterangan |
|-------|-----------|
| No. Batch | Auto-generate |
| Tanggal | Format DD/MM/YYYY |
| Jenis Keju | Label berwarna |
| Volume Susu (L) | |
| TS (%) | |
| Yield Real (kg) | |
| Yield Prediksi (kg) | |
| Rendemen (%) | Warna: merah < 8%, kuning 8-9%, hijau ≥ 10% |
| Selisih (kg) | Positif/negatif dengan warna |
| Aksi | Lihat detail, Edit |

**FR-16:** Filter berdasarkan:
- Rentang tanggal (date range picker)
- Jenis keju (multi-select)

**FR-17:** Sorting klik header kolom (rendemen tertinggi/terendah, tanggal terbaru).

**FR-18:** Export data ke CSV / Excel.

---

### 6.5 Non-Functional Requirements

| Kategori | Requirement |
|----------|-------------|
| Performa | Halaman load < 2 detik pada jaringan 4G |
| Responsif | Mobile-first, optimal di layar 375px ke atas |
| Offline | Form input tetap bisa diisi offline, sinkronisasi saat online (v2) |
| Keamanan | Basic auth atau login sederhana (email + password) |
| Browser | Chrome, Safari mobile (iOS/Android), Chrome desktop |
| Ketersediaan | 99% uptime (Vercel + managed hosting) |

---

## 7. Data Model

### Tabel: `batches`

```sql
CREATE TABLE batches (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_number    SERIAL,
  created_at      TIMESTAMP DEFAULT NOW(),
  updated_at      TIMESTAMP DEFAULT NOW(),
  
  -- Identifikasi
  production_date DATE NOT NULL,
  cheese_type     VARCHAR(50) NOT NULL,  -- mozza, cottage, cheddar, other
  notes           TEXT,
  
  -- Input Susu
  milk_volume_L       DECIMAL(8,2) NOT NULL,
  total_solids_pct    DECIMAL(5,2) NOT NULL,
  fat_pct             DECIMAL(5,2),
  protein_pct         DECIMAL(5,2),
  
  -- Parameter Proses
  coagulation_temp_C  DECIMAL(4,1),
  coagulation_time_min INT,
  curd_cut_pH         DECIMAL(4,2),
  
  -- Output Real
  cheese_weight_kg    DECIMAL(8,3),
  cheese_pcs_count    INT,
  cheese_weight_per_pcs DECIMAL(6,3),
  
  -- Kalkulasi (computed)
  yield_real_kg       DECIMAL(8,3),  -- = cheese_weight_kg
  yield_predicted_kg  DECIMAL(8,3),  -- = milk_volume_L * (TS * 0.65) / 100
  rendemen_real_pct   DECIMAL(5,2),  -- = (yield_real / milk_volume) * 100
  rendemen_pred_pct   DECIMAL(5,2),  -- = TS * 0.65
  yield_diff_kg       DECIMAL(8,3)   -- = yield_real - yield_predicted
);
```

### Tabel: `ml_models` (untuk fase regresi)

```sql
CREATE TABLE ml_models (
  id           UUID PRIMARY KEY,
  created_at   TIMESTAMP DEFAULT NOW(),
  coefficients JSONB,  -- {volume: a, TS: b, fat: c, protein: d, pH: e, intercept: f}
  trained_on   INT,    -- jumlah batch yang dipakai training
  rmse         DECIMAL(8,4),
  r_squared    DECIMAL(5,4),
  is_active    BOOLEAN DEFAULT false
);
```

---

## 8. Logika Bisnis & Rumus

### 8.1 Rumus Prediksi (Fase 1 — Empiris)

Berlaku sejak awal hingga ada ≥ 15 data batch:

```
Rendemen Prediksi (%) = TS (%) × 0.65
Yield Prediksi (kg)   = Volume Susu (L) × Rendemen Prediksi / 100
```

**Contoh:**
- Volume: 500 L, TS: 12.5%
- Rendemen prediksi: 12.5 × 0.65 = **8.125%**
- Yield prediksi: 500 × 8.125 / 100 = **40.6 kg**

> Catatan: Data dari Pak Trie menunjukkan TS 11% → rendemen 7.2%, TS ~12.5% → rendemen ~10%. Faktor 0.65 adalah pendekatan konservatif awal yang bisa dikalibrasi.

### 8.2 Rumus Kalkulasi Real

```
Rendemen Real (%) = (Berat Keju Real (kg) / Volume Susu (L)) × 100
Selisih (kg)      = Yield Real − Yield Prediksi
Selisih (%)       = (Selisih (kg) / Yield Prediksi) × 100
```

### 8.3 Rekomendasi Otomatis

```
ΔYield per 1% TS = Volume Susu (L) × 0.65 / 100
```

Contoh: Volume 500 L → ΔYield per 1% TS = 500 × 0.65 / 100 = **3.25 kg**

Teks rekomendasi: *"Jika TS dinaikkan 1%, yield diperkirakan naik ~3.25 kg"*

### 8.4 Rentang Keyakinan (Confidence Range)

Fase 1 (empiris): ± 15% dari prediksi  
Fase 2 (regresi, setelah 15+ batch): ± 1.96 × RMSE model

### 8.5 Klasifikasi Rendemen

| Rendemen | Status | Warna |
|---------|--------|-------|
| < 8% | Rendah | Merah |
| 8% – 9.9% | Normal | Kuning |
| ≥ 10% | Tinggi | Hijau |

### 8.6 Upgrade ke Regresi Linear (Fase 2)

Setelah ≥ 15 batch tersimpan dengan data lengkap, backend secara otomatis:
1. Menjalankan regresi linear: `Yield = a(Volume) + b(TS) + c(Fat) + d(Protein) + e(pH) + intercept`
2. Menyimpan koefisien ke tabel `ml_models`
3. Mengaktifkan model baru jika R² ≥ 0.75
4. Prediksi di frontend otomatis menggunakan model baru

---

## 9. Arsitektur Teknis

### 9.1 Diagram Arsitektur

```
┌─────────────────────────────────────────────────────────┐
│                    USER (HP / Laptop)                   │
└─────────────────────┬───────────────────────────────────┘
                      │ HTTPS
┌─────────────────────▼───────────────────────────────────┐
│          Next.js Frontend (Vercel)                      │
│  ┌──────────┐ ┌───────────┐ ┌──────────┐ ┌──────────┐  │
│  │ /input   │ │/dashboard │ │/prediksi │ │/riwayat  │  │
│  └──────────┘ └───────────┘ └──────────┘ └──────────┘  │
│  React Query (caching) + Zustand (state)                │
└─────────────────────┬───────────────────────────────────┘
                      │ REST API / HTTPS
┌─────────────────────▼───────────────────────────────────┐
│              FastAPI Backend (Railway / Fly.io)         │
│                                                         │
│  POST /api/batches          → Simpan batch baru         │
│  GET  /api/batches          → List semua batch          │
│  GET  /api/batches/:id      → Detail batch              │
│  PATCH /api/batches/:id     → Update batch (berat real) │
│  GET  /api/dashboard        → Aggregasi statistik       │
│  POST /api/predict          → Hitung yield prediksi     │
│  GET  /api/export/csv       → Export CSV                │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│                PostgreSQL (Supabase)                    │
│         Table: batches   │   Table: ml_models           │
└─────────────────────────────────────────────────────────┘
```

### 9.2 API Endpoints Detail

#### `POST /api/predict`
**Request:**
```json
{
  "milk_volume_L": 500,
  "total_solids_pct": 12.5,
  "fat_pct": 3.8,
  "protein_pct": 3.2,
  "pH": 6.4
}
```
**Response:**
```json
{
  "yield_predicted_kg": 40.6,
  "rendemen_predicted_pct": 8.13,
  "confidence_range_kg": 6.09,
  "method": "empirical",
  "recommendation": "Jika TS dinaikkan 1%, yield diperkirakan naik ~3.25 kg"
}
```

#### `POST /api/batches`
**Request:** Seluruh field batch (lihat Data Model)  
**Response:** Batch yang tersimpan termasuk `id`, `batch_number`, kalkulasi

#### `GET /api/dashboard?period=30`
**Response:**
```json
{
  "total_batches": 12,
  "avg_rendemen_pct": 9.4,
  "total_milk_L": 5800,
  "total_cheese_kg": 544,
  "chart_yield_trend": [...],
  "chart_rendemen_by_type": [...],
  "chart_real_vs_pred": [...]
}
```

---

## 10. UI/UX Design Specification

### 10.1 Design Principles

1. **Mobile-first:** Semua interaksi dirancang untuk jempol (thumb zone) terlebih dahulu
2. **Data density rendah per layar:** Satu tujuan per layar, tidak crowded
3. **Feedback instan:** Setiap input langsung tunjukkan kalkulasi, tidak perlu tekan tombol
4. **Error prevention:** Validasi saat blur, bukan saat submit
5. **Progressive disclosure:** Field opsional tersembunyi di balik "Lihat lebih banyak"

---

### 10.2 Design System

#### Warna (Color Tokens)

```
Primary:       #1B6CA8   (biru tua — aksi utama)
Primary Light: #E8F4FD   (background info)
Success:       #22C55E   (rendemen tinggi ≥ 10%)
Warning:       #F59E0B   (rendemen normal 8-9.9%)
Danger:        #EF4444   (rendemen rendah < 8%)
Neutral 900:   #111827   (teks utama)
Neutral 600:   #4B5563   (teks sekunder)
Neutral 200:   #E5E7EB   (border, divider)
Neutral 50:    #F9FAFB   (background halaman)
White:         #FFFFFF   (card background)
```

#### Tipografi

```
Font Family:   Inter (Google Fonts)
Heading 1:     24px / Bold / Neutral 900
Heading 2:     18px / SemiBold / Neutral 900
Heading 3:     16px / SemiBold / Neutral 900
Body:          14px / Regular / Neutral 600
Label:         12px / Medium / Neutral 600
Number Large:  32px / Bold / Primary  (untuk angka kunci di dashboard)
```

#### Spacing

```
4px base unit
xs: 4px | sm: 8px | md: 16px | lg: 24px | xl: 32px | 2xl: 48px
```

#### Border Radius

```
Card:    12px
Button:  8px
Input:   8px
Badge:   99px (pill)
```

#### Elevasi (Shadow)

```
Card:    0 1px 3px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06)
Modal:   0 20px 25px rgba(0,0,0,0.15)
```

---

### 10.3 Komponen UI

#### Tombol

```
Primary Button:   bg-primary, text-white, hover: bg-primary-dark
Secondary Button: bg-white, border-neutral200, text-neutral900
Danger Button:    bg-danger, text-white
Size:             height 44px (mobile), min-width 120px
```

#### Form Input

```
Height:           44px (layak untuk tap di HP)
Border:           1px solid #E5E7EB
Focus:            2px ring #1B6CA8
Error:            border #EF4444 + pesan error merah di bawah
Label:            di atas input, 12px medium
Placeholder:      gray-400
```

#### Card

```
Background:  white
Border:      none
Shadow:      card shadow
Padding:     16px (mobile), 24px (desktop)
Border-radius: 12px
```

#### Badge / Label Status

```
Rendemen Tinggi:  bg-green-100, text-green-700, "✓ Tinggi"
Rendemen Normal:  bg-yellow-100, text-yellow-700, "~ Normal"
Rendemen Rendah:  bg-red-100, text-red-700, "↓ Rendah"
```

---

### 10.4 Layout & Navigation

#### Bottom Navigation (Mobile)

```
┌─────────────────────────────────────────┐
│  [📊 Dashboard] [➕ Input] [🔮 Prediksi] [📋 Riwayat] │
└─────────────────────────────────────────┘
```

- Fixed di bawah layar
- 4 tab dengan ikon + label
- Active tab: ikon biru + underline

#### Sidebar (Desktop ≥ 1024px)

```
┌──────────┬────────────────────────────┐
│  Logo    │  Konten Utama              │
│──────────│                            │
│ Dashboard│                            │
│ Input    │                            │
│ Prediksi │                            │
│ Riwayat  │                            │
│          │                            │
└──────────┴────────────────────────────┘
```

---

### 10.5 Wireframe Per Halaman

---

#### HALAMAN: INPUT BATCH

```
┌─────────────────────────────────┐
│ ← Input Batch Baru              │
├─────────────────────────────────┤
│ Tanggal Produksi                │
│ [📅 18 Juni 2026             ▼] │
│                                 │
│ Jenis Keju                      │
│ [Mozza          ▼]              │
├─────────────────────────────────┤
│ DATA SUSU                       │
│ Volume Susu (L)                 │
│ [500                          ] │
│                                 │
│ Total Solids / TS (%)           │
│ [12.5                         ] │
│                                 │
│ ┌─────────────────────────────┐ │
│ │ 🔮 Prediksi Yield           │ │
│ │  40.6 kg (rendemen 8.1%)   │ │
│ │  Range: 34.5 – 46.7 kg     │ │
│ └─────────────────────────────┘ │
│                                 │
│ ▼ Parameter Opsional            │
│   (Fat %, Protein %, Suhu...)   │
├─────────────────────────────────┤
│ HASIL PRODUKSI (isi setelah     │
│ produksi selesai)               │
│                                 │
│ Berat Keju Real (kg)            │
│ [                             ] │
│                                 │
│ Jumlah pcs                      │
│ [                             ] │
│                                 │
│ ┌─────────────────────────────┐ │
│ │ Rendemen Real: — %          │ │
│ │ Selisih:       — kg         │ │
│ └─────────────────────────────┘ │
│                                 │
│ Catatan                         │
│ [                             ] │
│                                 │
│ [      SIMPAN BATCH       ]     │
└─────────────────────────────────┘
```

**UX Notes:**
- Prediksi card muncul otomatis saat Volume dan TS terisi
- Section "Parameter Opsional" collapsed by default, bisa expand
- Kalkulasi rendemen real muncul realtime saat berat diisi
- Tombol simpan sticky di bawah layar pada mobile

---

#### HALAMAN: DASHBOARD

```
┌─────────────────────────────────┐
│ Dashboard    [30 hari ▼]        │
├─────────────────────────────────┤
│ ┌──────────┐  ┌──────────────┐  │
│ │ 12       │  │ 9.4%         │  │
│ │ Batch    │  │ Rata Rendemen│  │
│ └──────────┘  └──────────────┘  │
│ ┌──────────┐  ┌──────────────┐  │
│ │ 5,800 L  │  │ 544 kg       │  │
│ │ Vol Susu │  │ Total Keju   │  │
│ └──────────┘  └──────────────┘  │
├─────────────────────────────────┤
│ Yield Trend                     │
│ ╭──────────────────────────╮    │
│ │  [Line chart: real vs    │    │
│ │   prediksi per batch]    │    │
│ ╰──────────────────────────╯    │
├─────────────────────────────────┤
│ Rendemen per Jenis Keju         │
│ ╭──────────────────────────╮    │
│ │  [Bar chart]             │    │
│ │  Mozza █████ 10.2%       │    │
│ │  Cottage ████ 9.1%       │    │
│ ╰──────────────────────────╯    │
├─────────────────────────────────┤
│ Real vs Prediksi                │
│ ╭──────────────────────────╮    │
│ │  [Scatter plot]          │    │
│ │  ... diagonal line ...   │    │
│ ╰──────────────────────────╯    │
└─────────────────────────────────┘
```

**UX Notes:**
- Period selector (7 hari / 30 hari / Semua) di kanan header
- Stat cards: 2×2 grid di mobile, 4×1 di desktop
- Chart bisa di-tap untuk melihat detail batch spesifik
- Scroll page, tidak pakai tab antar chart

---

#### HALAMAN: PREDIKSI

```
┌─────────────────────────────────┐
│ Kalkulator Prediksi Yield       │
├─────────────────────────────────┤
│ Volume Susu (L)                 │
│ [500                          ] │
│                                 │
│ Total Solids / TS (%)           │
│ [12.5                         ] │
│                                 │
│ Fat (%) — Opsional              │
│ [                             ] │
├─────────────────────────────────┤
│ ┌─────────────────────────────┐ │
│ │ 🎯 PREDIKSI YIELD           │ │
│ │                             │ │
│ │  40.6 kg                   │ │
│ │  Rentang: 34.5 – 46.7 kg   │ │
│ │                             │ │
│ │  Rendemen: 8.1%   [Normal] │ │
│ │                             │ │
│ │  ─────────────────────────  │ │
│ │  💡 Rekomendasi             │ │
│ │  Jika TS dinaikkan 1%,     │ │
│ │  yield naik ~3.25 kg       │ │
│ │                             │ │
│ │  Rendemen Anda (8.1%) di   │ │
│ │  bawah rata-rata 30 hari   │ │
│ │  (9.4%). Cek kualitas susu.│ │
│ └─────────────────────────────┘ │
│                                 │
│ [Simpan sebagai Batch Baru →]   │
└─────────────────────────────────┘
```

**UX Notes:**
- Semua update realtime saat slider/input berubah
- Tombol "Simpan sebagai Batch Baru" prefill form input dengan nilai ini
- Pada badge status: merah, kuning, hijau sesuai klasifikasi rendemen

---

#### HALAMAN: RIWAYAT BATCH

```
┌─────────────────────────────────┐
│ Riwayat Batch    [+ Filter]     │
├─────────────────────────────────┤
│ [🔍 Cari...]  [Semua Jenis ▼]  │
│ [📅 Jun 1 – Jun 30            ] │
│ Sort: [Rendemen Tertinggi ▼]   │
├─────────────────────────────────┤
│ #012 — 18 Jun 2026              │
│ Mozza | 500 L | TS 12.5%        │
│ Real: 48 kg  Pred: 40.6 kg      │
│ Rendemen: 9.6%  [Normal]        │
│ Selisih: +7.4 kg ↑              │
│                          [→]    │
├─────────────────────────────────┤
│ #011 — 17 Jun 2026              │
│ Cottage | 300 L | TS 11.0%      │
│ Real: 20 kg  Pred: 21.5 kg      │
│ Rendemen: 6.7%  [Rendah]        │
│ Selisih: -1.5 kg ↓              │
│                          [→]    │
├─────────────────────────────────┤
│ [Export CSV]                    │
└─────────────────────────────────┘
```

**UX Notes:**
- Card-style list di mobile, table di desktop
- Warna selisih: hijau jika positif, merah jika negatif
- Tap card → buka detail batch lengkap
- Filter panel slide-up dari bawah (mobile) / sidebar (desktop)
- Export CSV trigger download langsung

---

#### HALAMAN: DETAIL BATCH (Modal / Full Page)

```
┌─────────────────────────────────┐
│ ← Batch #012                    │
│                           [Edit]│
├─────────────────────────────────┤
│ 18 Juni 2026 · Mozzarella        │
│                                 │
│ INPUT SUSU                      │
│ Volume: 500 L                   │
│ TS: 12.5% | Fat: 3.8%           │
│ Protein: 3.2%                   │
│                                 │
│ PROSES                          │
│ Suhu: 35°C | Waktu: 45 mnt      │
│ pH: 6.4                         │
│                                 │
│ HASIL                           │
│ ┌───────────────┬─────────────┐  │
│ │ Real          │ Prediksi    │  │
│ │ 48 kg         │ 40.6 kg     │  │
│ │ 9.6%          │ 8.1%        │  │
│ └───────────────┴─────────────┘  │
│                                 │
│ Selisih: +7.4 kg (+18.2%)       │
│ ✅ Lebih baik dari prediksi     │
│                                 │
│ CATATAN                         │
│ "Susu segar dari sumber baru,   │
│ kualitas bagus"                 │
└─────────────────────────────────┘
```

---

### 10.6 States & Micro-interactions

#### Loading States

- **Skeleton loading** untuk card dan chart (bukan spinner)
- Chart fade-in dengan animasi 300ms
- Tombol simpan: disable + show "Menyimpan..." saat proses

#### Empty States

- **Belum ada batch:** Ilustrasi keju + "Mulai catat batch pertamamu" + tombol "Input Batch"
- **Filter tidak ada hasil:** "Tidak ada batch untuk filter ini. Coba ubah filter."

#### Error States

- **Koneksi gagal:** Toast merah di atas, auto-retry setelah 5 detik
- **Validasi form:** Highlight field merah + pesan di bawah field (bukan alert popup)
- **Server error:** Pesan umum + link "Coba lagi"

#### Success States

- **Simpan batch:** Toast hijau "Batch #013 berhasil disimpan" + navigasi ke riwayat
- **Update batch:** Toast hijau "Berat real berhasil diperbarui"
- **Export:** Toast biru "File CSV sedang diunduh"

---

## 11. Tech Stack & Dependency

| Layer | Teknologi | Alasan |
|-------|-----------|--------|
| Frontend Framework | Next.js 14 (App Router) | SSR, routing mudah, Vercel-native |
| UI Components | Tailwind CSS + shadcn/ui | Cepat, konsisten, mobile-friendly |
| State Management | Zustand | Ringan, cukup untuk scope ini |
| Data Fetching | TanStack Query (React Query) | Caching, refetch, loading state otomatis |
| Charts | Recharts | Ringan, composable, React-native |
| Form | React Hook Form + Zod | Validasi kuat, performa baik |
| Backend Framework | FastAPI (Python) | Cepat, mudah integrasi scikit-learn nanti |
| Database | PostgreSQL via Supabase | Managed, gratis tier cukup untuk awal |
| ORM | SQLAlchemy + Alembic | Migrasi terstruktur |
| ML (Fase 2) | scikit-learn (LinearRegression) | Sederhana, cukup untuk regresi linear |
| Auth | Supabase Auth (email + password) | Sudah termasuk di Supabase |
| Deploy Frontend | Vercel | Free tier, preview deployment |
| Deploy Backend | Railway | Mudah deploy FastAPI, $5/bulan |
| File Export | pandas (backend CSV) | Standar Python, sudah tersedia |

---

## 12. Implementasi & Timeline

### Total Estimasi: 7 Hari Kerja

| Tahap | Durasi | Deliverable | Dependencies |
|-------|--------|-------------|--------------|
| **Tahap 1:** Setup & Infrastruktur | Hari 1 | Repo, DB schema, Supabase connected, deploy skeleton | — |
| **Tahap 2:** Backend Core | Hari 2 | API: /batches CRUD + /predict endpoint | Tahap 1 |
| **Tahap 3:** Form Input & Prediksi | Hari 3 | Halaman Input + Halaman Prediksi functional | Tahap 2 |
| **Tahap 4:** Dashboard | Hari 4 | 3 chart + statistik + filter period | Tahap 2 |
| **Tahap 5:** Riwayat & Export | Hari 5 | Tabel riwayat + filter + export CSV | Tahap 2 |
| **Tahap 6:** Polish & Testing | Hari 6 | Mobile testing, edge cases, error states | Tahap 3-5 |
| **Tahap 7:** Deploy & Handover | Hari 7 | Production deploy, user guide 1 halaman | Tahap 6 |

### Detail Tahap 1 — Setup

```
□ Buat repository GitHub (monorepo: /frontend + /backend)
□ Init Next.js 14 project + Tailwind + shadcn/ui
□ Init FastAPI project + SQLAlchemy
□ Setup Supabase project (PostgreSQL + Auth)
□ Jalankan migrasi: buat tabel batches
□ Deploy frontend ke Vercel (skeleton)
□ Deploy backend ke Railway (health check endpoint)
□ Connect frontend ↔ backend (CORS, env vars)
```

### Detail Tahap 2 — Backend Core

```
□ POST /api/batches — simpan batch baru
□ GET  /api/batches — list dengan pagination & filter
□ GET  /api/batches/:id — detail batch
□ PATCH /api/batches/:id — update berat real
□ POST /api/predict — kalkulasi prediksi (rumus empiris)
□ GET  /api/dashboard — aggregasi statistik
□ GET  /api/export/csv — generate dan return file
□ Unit test untuk rumus kalkulasi
```

---

## 13. Risiko & Mitigasi

| Risiko | Probabilitas | Dampak | Mitigasi |
|--------|-------------|--------|----------|
| Data tidak dicatat konsisten oleh operator | Tinggi | Tinggi | Form semudah mungkin, hanya 3 field wajib |
| TS dari Lactoscan tidak akurat | Sedang | Sedang | Tambah field "catatan" untuk flag nilai abnormal |
| Prediksi tidak akurat di awal (< 15 batch) | Tinggi | Rendah | Tampilkan disclaimer "Prediksi awal ±15%" |
| Hilang koneksi internet saat input | Sedang | Sedang | Simpan draft di localStorage, sinkron saat online (v2) |
| Adopsi rendah oleh operator | Sedang | Tinggi | Training langsung, bantu input beberapa batch pertama |
| Over-engineering terlalu cepat | Rendah | Sedang | Strict scope: v1 dulu, regresi ML di v2 |

---

## 14. Appendix

### A. Data yang Perlu Dicatat Mulai Sekarang

Sebelum aplikasi selesai, operator perlu catat manual:

1. Tanggal produksi
2. Volume susu (L)
3. TS dari Lactoscan (%)
4. Berat keju jadi (kg)
5. Jumlah pcs
6. Jenis keju (mozza / cottage / dll)
7. Catatan khusus (TS rendah, added water tinggi, susu dari sumber baru, dll)

Template sederhana untuk WhatsApp / kertas:

```
📅 Tanggal: ___
🥛 Volume: ___ L
📊 TS: ___%
🧀 Jenis: ___
⚖️ Berat jadi: ___ kg
📦 Jumlah pcs: ___
📝 Catatan: ___
```

### B. Referensi Rumus

- van den Berg, G. et al. — "Cheese yield: factors affecting composition and their influence on yield"
- Data empiris Pak Trie: TS 11% → rendemen 7.2%, TS 12.5% → rendemen ~10%
- Faktor koreksi empiris awal: 0.65 (akan dikalibrasi ulang setelah 15+ batch)

### C. Glosarium

| Istilah | Definisi |
|---------|---------|
| TS (Total Solids) | Persentase padatan total dalam susu (non-air) |
| Rendemen | Persentase berat keju dari volume susu: (kg keju / L susu) × 100 |
| Batch | Satu sesi produksi keju dari satu volume susu tertentu |
| Yield | Berat total keju yang dihasilkan (kg) |
| Curd | Gumpalan protein susu setelah koagulasi, sebelum menjadi keju |
| RMSE | Root Mean Square Error — ukuran akurasi prediksi model ML |
| R² | Koefisien determinasi — seberapa baik model menjelaskan variasi data |

---

*PRD ini adalah living document. Update versi setiap kali ada perubahan scope signifikan.*

**Changelog:**
- v1.0.0 (Jun 2026): Initial PRD — Yield Optimizer Keju
