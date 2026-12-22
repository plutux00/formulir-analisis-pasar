# Formulir Analisis Pasar V2.3 (E-Purchasing & PBJ)

Aplikasi web mandiri berbasis HTML, Tailwind CSS, dan JavaScript untuk membantu **Pejabat Pembuat Komitmen (PPK)** menyusun **Formulir Analisis Pasar Barang & Jasa Lainnya** secara terstruktur sesuai acuan **Peraturan LKPP Nomor 2 Tahun 2026** dan **Peraturan LKPP Nomor 3 Tahun 2026**.

## Fitur Utama

### 1. Form Utama (Identitas & Analisis Pasar)
- **Identitas Paket Pengadaan**: Pencatatan kode/nama paket, OPD/Satker, PPK, sumber dana, tahun anggaran, lokasi penyerahan, tanggal analisis, dan uraian kebutuhan.
- **Analisis 5 Unsur Pasar**: Form terstruktur sesuai **Pasal 12 ayat (6) Perlem LKPP No. 2 Tahun 2026**, meliputi ketersediaan barang/jasa & penyedia katalog, pemenuhan volume & spesifikasi, kemampuan penyedia (waktu, lokasi, layanan), kesesuaian kategori, serta perbandingan harga katalog dengan luar katalog.
- **Pertimbangan Metode & Pelaksana**: Pilihan status ketersediaan katalog, metode/strategi pemilihan (*E-Purchasing* Pembelian Langsung/Negosiasi/Mini-Kompetisi, Pengadaan Langsung, atau lainnya), pelaksana (PP/PPK/Pokja), nilai perkiraan paket, dan justifikasi.

### 2. Master Item Terintegrasi
- Pengelolaan daftar item barang/jasa secara terpusat (tambah, ubah, dan hapus item beserta volume, satuan, serta spesifikasi ringkas).
- **Sinkronisasi Otomatis**: Data dari Master Item otomatis mengalir ke **Lampiran 1**, **Lampiran 2**, **Lampiran 3**, dan **Ringkasan**, sehingga tidak perlu mengetik ulang.

### 3. Lampiran 1 — Penelusuran Katalog & Ketersediaan Pasar
- Pencatatan satu atau lebih penyedia untuk setiap item kebutuhan.
- Kolom evaluasi lengkap: nama penyedia, produk/tautan katalog, status tayang, stok/volume, estimasi waktu pemenuhan, lokasi/layanan, status PDN/Impor, nilai TKDN, SNI, kesesuaian teknis, serta bukti/catatan.
- Daftar penyedia yang diinput di Lampiran 1 otomatis menjadi baris sumber harga pada Lampiran 2.

### 4. Lampiran 2 — Pengumpulan & Analisis Harga Pasar
- **Normalisasi Harga Otomatis**: Perhitungan harga normalisasi dari harga awal ditambah/dikurangi penyesuaian biaya relevan (ongkir, instalasi, pajak, dll.).
- **Statistik Harga Otomatis**: Menghitung secara *real-time* **Jumlah Sumber**, **Harga Minimal**, **Harga Maksimal**, **Rata-rata**, dan **Median** khusus dari sumber berstatus *"Dapat dibandingkan"* dengan harga > 0.
- **Penetapan HPS / Referensi Harga**: Input penetapan jenis acuan harga dan harga satuan per item dengan kalkulasi otomatis total harga per item dan **Total Nilai Paket**.

### 5. Lampiran 3 — Spesifikasi Teknis / KAK & Kebijakan Afirmasi
- **Rincian Mutu & Kuantitas**: Tabel spesifikasi teknis per item yang terhubung langsung dengan Master Item.
- **Ketentuan Umum**: Input spesifikasi waktu serta lokasi dan layanan untuk seluruh item paket.
- **Ceklis Afirmasi**: Reviu pemenuhan kebijakan PDN/TKDN, SNI, UMKK, produk ramah lingkungan hidup, serta kelengkapan dokumen barang impor.

### 6. Ringkasan & Validasi Akhir
- Dashboard ringkasan jumlah item, peringatan item tanpa nama, jumlah sumber harga tercatat, dan total HPS/Referensi Harga seluruh item.
- Daftar periksa (*checklist*) validasi administratif sebelum dokumen difinalisasi.

### 7. Penyimpanan, Ekspor, Impor & Cetak
- **Simpan Lokal**: Menyimpan progres pengisian secara langsung di peramban menggunakan `localStorage`.
- **Ekspor & Impor JSON**: Memudahkan pencadangan (*backup*), pemindahan data antar perangkat, atau pengeditan lanjutan.
- **Ekspor Excel (`.xlsx`)**: Menghasilkan file Excel multi-sheet lengkap (Ringkasan, Daftar Barang, Lampiran 1, Lampiran 2, Statistik Harga, Penetapan Harga, dan Lampiran 3) menggunakan SheetJS.
- **Cetak / Simpan PDF**: Tata letak dioptimalkan khusus untuk pencetakan (`@media print`) dengan pemisahan halaman otomatis per lampiran.