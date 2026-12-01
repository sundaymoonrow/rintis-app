# Rintis

Student finance SPA — bagi uang saku, amankan tabungan, dan tumbuhkan kebiasaan finansial lewat Savings Path yang gamified.

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://127.0.0.1:5173`.

```bash
npm run build    # build produksi ke dist/
npm run preview  # pratinjau hasil build
```

## Fitur

- **Onboarding / Payday Splitter** — uang saku default Rp 1.200.000 dengan 25% tabungan. Tiga baris contoh (makan sekolah, bensin, kuota & iCloud) tampil dengan nama dan nominal kosong sebagai placeholder, jadi kamu mengisi sendiri kebutuhanmu sebelum mengaktifkan rencana.
- **Atur Uang Saku sepenuhnya bisa dikustom** — geser persentase tabungan (0–60%), ubah nama & nominal tiap pengeluaran pasti, hapus/tambah pos (maks. 12), tambah **pos tambahan** di luar 3 kategori utama (maks. 6, mis. dana darurat/investasi), dan pilih bagi 4 atau 5 minggu. Tiap pos juga bisa ditandai **Hari 1** (langsung dipotong di awal bulan) atau **Mingguan** (dibagi otomatis ke jatah tiap minggu). Alokasi berlebih diblokir dengan peringatan nominal.
- **Dashboard** — safe-to-spend tracker (hijau → kuning → merah) dengan info jatah mingguan vs pos mingguan, ringkasan "Keluar hari 1", quick log yang memotong saldo pos kategori, checklist tagihan beserta sisa saldonya, grafik pengeluaran bebas, dan bonus ke Path.
- **Savings Path** — 5 level dengan target, hadiah, state terkunci/aktif/tercapai, serta modal perayaan LEVEL UP.
- **Riwayat & Fixed Bills** — centang tagihan dengan label Hari 1/Mingguan dan sisa saldo tiap pos, filter/cari transaksi dengan badge sumber pos, progres tagihan berbasis pemakaian, dan ringkasan kategori (terbuka di Level 2).
- **Wishlist & Investasi** — cooldown 48 jam (dengan tombol simulasi), indikator keterjangkauan, tab investasi terkunci sampai Rp 1.000.000, simulator compound interest di Level 4, dan mode indeks/saham di Level 5.
- **Penyimpanan lokal** — seluruh state tersimpan di `localStorage` (`rintis-app-v1`), tanpa akun atau cloud.

## Cara perhitungan

- **Hari 1** — tabungan dan semua pos bertanda Hari 1 dipotong dari uang saku di awal bulan.
- **Mingguan** — pos bertanda Mingguan dibagi rata ke jumlah minggu (4/5) dan dipotong otomatis dari jatah mingguan.
- **Jatah bebas/minggu** = (uang saku − tabungan − pos Hari 1) ÷ jumlah minggu − pos mingguan per minggu.
- **Saldo kategori (envelope)** — nominal setiap pos adalah saldo kategori tersebut. Transaksi yang masuk ke kategori pos (mis. "Makan sekolah") memotong saldo pos itu sendiri; saldo bisa minus dengan peringatan bila melewati nominal. Transaksi ini **tidak** mengurangi jatah bebas mingguan.
- **Jatah bebas** hanya berkurang oleh pengeluaran yang tidak punya pos kategori (mis. "Jajan" generik). Jadi jatah bebas adalah uang yang masih tersedia untuk kebutuhan lain.
- Karena pos mingguan sudah dipotong otomatis, jangan mencatat ulang pembayarannya di quick log. Centang saja di daftar Fixed Bills.
- Transaksi lama tetap dihitung: bila tidak punya `envelopeId`, kategori dicocokkan berdasarkan nama pos secara otomatis.

## Tema

Latar `#0B0F19`, kartu `#131B2E`, emerald `#10B981`, indigo `#6366F1`, coral `#F43F5E`. Semua nominal Rupiah memakai angka tabular.
