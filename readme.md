# Aplikasi Bantu — Formulir DPP dan Analisis Pasar V2.8 (Barang & Jasa Lainnya)

![Versi](https://img.shields.io/badge/Versi-2.8-blue?style=flat-square)
![Format](https://img.shields.io/badge/Format-Single--File%20HTML-emerald?style=flat-square)
![Regulasi](https://img.shields.io/badge/Acuan-Perlem%20LKPP%202%20%26%203%20%2F%202026-indigo?style=flat-square)

Aplikasi web mandiri (*single-file HTML*) untuk membantu **Pejabat Pembuat Komitmen (PPK)** menyusun **Dokumen Persiapan Pengadaan (DPP)** beserta **Analisis Pasar** (5 unsur wajib) dan **Lampiran Kertas Kerja** secara terintegrasi, rapi, dan siap cetak ke PDF/kertas A4.

---

## ✨ Pembaruan Utama di Versi 2.8
* **Auto Nama File PDF saat Cetak:** Nama file PDF otomatis disesuaikan dengan Nomor Surat DPP (atau Kode Paket jika nomor surat kosong) serta jenis orientasi cetak:
  * Mode **Cetak DPP (Portrait):** `[Nomor_Surat_DPP]_utama.pdf`
  * Mode **Cetak Lampiran (Landscape):** `[Nomor_Surat_DPP]_lampiran.pdf`
  *(Karakter khusus seperti `/`, `\`, `:`, `*`, `?`, `"`, `<`, `>`, `|` otomatis dibersihkan agar aman untuk nama file sistem operasi).*
* **Pemisahan Orientasi Cetak Cerdas:**
  * **A4 Portrait** untuk *Surat DPP*, *Form Utama*, dan *Finalisasi*.
  * **A4 Landscape** untuk *Lampiran 1 (Katalog)*, *Lampiran 2 (Harga & Statistik)*, dan *Lampiran 3 (Spesifikasi & Afirmasi)*.
* **Print Mirroring Otomatis:** Seluruh isian `input`, `select`, dan `textarea` disalin otomatis ke elemen teks statis khusus saat dicetak agar tidak ada teks yang terpotong pada PDF.

---

## ⚖️ Dasar Regulasi Acuan
* **Peraturan LKPP Nomor 2 Tahun 2026** tentang Katalog Elektronik dalam Pengadaan Barang/Jasa Pemerintah *(khususnya Pasal 12 ayat 5 & 6 terkait 5 unsur Analisa Pasar)*.
* **Peraturan LKPP Nomor 3 Tahun 2026** tentang Pedoman Persiapan dan Pelaksanaan Pengadaan Barang/Jasa Pemerintah melalui Penyedia *(Lampiran I untuk Barang & Jasa Lainnya)*.

---

## 🗂️ Struktur Navigasi (Tab Aplikasi)

1. **1. Surat DPP**
   * Unggah **Kop Surat Instansi** (PNG/JPG/WEBP) yang hanya muncul pada halaman header Surat DPP saat dicetak.
   * Tujuan surat (**Yth.**) otomatis menyesuaikan berdasarkan total nilai HPS di Lampiran 2:
     * HPS **> Rp200.000.000**: *Kepala Bagian Pengadaan Barang dan Jasa Setda Kabupaten Tabanan*.
     * HPS **≤ Rp200.000.000**: *Pejabat Pengadaan Pada [Perangkat Daerah]*.
   * Dukungan mode **Non-Konsolidasi** (menampilkan Program, Kegiatan, Sub Kegiatan) dan **Konsolidasi** (menyembunyikan ketiganya).
   * Rincian ketentuan teknis, metode pencairan (GU/LS/UP), cara pembayaran, dan blok pengesahan PA/KPA/PPK.
2. **2. Form Utama**
   * Identitas paket pengadaan, latar belakang kebutuhan.
   * **Analisis Lima Unsur Pasar** sesuai Pasal 12 ayat (6) Perlem LKPP No. 2/2026.
   * Pertimbangan metode & pelaksana pemilihan.
3. **Master Item** *(tidak ikut tercetak sebagai halaman terpisah)*
   * Pusat data item barang/jasa (nama, spesifikasi ringkas, volume, satuan) yang otomatis terhubung ke Surat DPP, Lampiran 1, 2, dan 3.
4. **3. Lampiran 1 — Penelusuran Katalog & Ketersediaan Pasar** *(Landscape)*
   * Pendataan banyak penyedia per item (status tayang, stok, waktu kirim, lokasi/layanan, PDN/Impor, TKDN, SNI, kesesuaian teknis, dan bukti).
5. **4. Lampiran 2 — Pengumpulan & Analisis Harga Pasar** *(Landscape)*
   * Menarik otomatis daftar penyedia dari Lampiran 1.
   * Perhitungan **Normalisasi Harga** (`Harga Awal + Adjust`).
   * Statistik otomatis (**Jumlah Sumber, Minimum, Maksimum, Rata-rata, dan Median**) khusus untuk sumber berstatus *"Dapat dibandingkan"*.
   * Penetapan **HPS / Referensi Harga** per item dan total paket.
6. **5. Lampiran 3 — Lembar Reviu & Penetapan Spesifikasi Teknis / KAK** *(Landscape)*
   * Rincian spesifikasi mutu/kualitas dan kuantitas per item.
   * Ketentuan umum waktu serta lokasi & layanan.
   * Ceklis kebijakan afirmasi (PDN & TKDN, SNI, UMKK, Ramah Lingkungan, Dokumen Barang Impor).
7. **6. Finalisasi** *(Portrait)*
   * Ringkasan paket, rekapitulasi total HPS, dan daftar periksa validasi akhir sebelum dokumen dicetak.

---

## 🛠️ Fitur Penyimpanan & Ekspor/Impor

| Tombol / Fitur | Fungsi |
| :--- | :--- |
| **Simpan** | Menyimpan seluruh isian formulir ke `localStorage` browser perangkat Anda. |
| **Excel** | Mengekspor seluruh data ke file `.xlsx` multi-sheet menggunakan *SheetJS*. |
| **Ekspor via Template** | Mengekspor data ke file template `.xlsx` yang Anda unggah dengan mempertahankan desain, warna, dan rumus menggunakan *ExcelJS*. |
| **Ekspor JSON / Impor JSON** | Mencadangkan (*backup*) atau memindahkan seluruh data paket antar perangkat/browser. |
| **Cetak DPP (Portrait)** | Mencetak Surat DPP, Form Utama, dan Finalisasi dalam format A4 Portrait (`[No_DPP]_utama.pdf`). |
| **Cetak Lampiran (Landscape)** | Mencetak Lampiran 1, 2, dan 3 dalam format A4 Landscape (`[No_DPP]_lampiran.pdf`). |
| **Kosongkan** | Menghapus seluruh data formulir dari halaman dan penyimpanan browser. |

---

## 🚀 Cara Penggunaan Cepat
1. **Lokal (Tanpa Server):** Buka file HTML aplikasi langsung di browser modern (Google Chrome, Microsoft Edge, atau Firefox).
2. **Deploy ke GitHub & Vercel:**
   * Ubah nama file menjadi `index.html`.
   * Unggah `index.html` dan `README.md` ini ke repositori GitHub.
   * Hubungkan repositori ke **Vercel** (*Framework Preset: Other*) untuk langsung mendapatkan tautan web aktif.

---

## ⚠️ Catatan Penting
* **Penyimpanan Lokal:** Karena aplikasi berjalan 100% di sisi klien (*client-side*) menggunakan `localStorage`, biasakan selalu melakukan **Ekspor JSON** sebagai arsip cadangan. Jika mengunggah gambar kop surat, gunakan ukuran file yang terkompresi agar tidak melebihi batas kuota penyimpanan browser.
* **Koneksi Internet:** Diperlukan koneksi internet saat membuka aplikasi agar pustaka CDN (*Tailwind CSS, Google Fonts, Lucide Icons, SheetJS, ExcelJS*) dapat dimuat dengan sempurna.
* **Disclaimer:** Aplikasi ini adalah alat bantu administratif. Verifikasi kembali dasar hukum, ketentuan kategori produk, kewajaran harga, dan keputusan akhir tetap menjadi tanggung jawab Pejabat Pembuat Komitmen (PPK).