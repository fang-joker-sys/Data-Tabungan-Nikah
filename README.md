# Persiapan Fadhil dan Dian
Persiapan dan Tabungan Pernikahan

🌐 **Website:** https://fang-joker-sys.github.io/Data-Tabungan-Nikah/

## Foto bersama (Google Drive)
Foto di menu Dokumentasi, Seserahan, dan Vendor bisa disimpan di Google Drive supaya terlihat di HP Fadhil dan Dian.
1. Salin isi [`google-drive/Code.gs`](google-drive/Code.gs) ke proyek baru di https://script.google.com lalu simpan.
2. **Terapkan → Deployment baru → Aplikasi web**. Jalankan sebagai: *Saya*. Yang memiliki akses: *Siapa saja*. Izinkan akses.
3. Tempel **URL aplikasi web** (`.../exec`) di website: menu **Dokumentasi → Sambungkan**.
4. Ketuk **Kirim sambungan ke Dian lewat WhatsApp**. Dian cukup membuka link itu sekali.

URL `/exec` tidak disimpan di kode website, hanya di browser masing-masing. Foto tersimpan di folder Drive *Persiapan Fadhil dan Dian - Foto*.

## Galeri album Google Photos
Di menu Dokumentasi, bagian paling atas menampilkan foto dari album bersama Google Photos.
- Tempel link album (Google Photos → album → Bagikan → **Salin link**). Link disimpan di Drive, jadi otomatis muncul di HP pasangan.
- Galeri diambil oleh skrip Drive. Jika skrip dipasang sebelum fitur ini ada, perbarui: tempel `google-drive/Code.gs` terbaru, Simpan, lalu **Terapkan → Kelola deployment → pensil → Versi baru → Terapkan**, dan izinkan akses lagi.

## Sinkron data dan cadangan
Menu **Sinkron dan cadangan** di Dashboard.
- **Otomatis:** jika Google Drive sudah tersambung (menu Dokumentasi), checklist, budget, tanggal, vendor, pengeluaran, mahar, dan tabungan tersimpan di `data.json` di folder Drive dan tersinkron ke kedua HP. Skrip yang dipasang sebelum fitur ini perlu diperbarui (Versi baru).
- **Manual:** *Kirim lewat WhatsApp* membuat link berisi data; pasangan cukup membukanya. Data digabung: centang dari dua HP tetap ada, perubahan terbaru yang dipakai.
- **File cadangan:** simpan dan buka file `.json` untuk berjaga-jaga.

## Pasang sebagai aplikasi
Website bisa dipasang di layar utama (Android: tombol *Pasang* di Dashboard; iPhone: Safari → Bagikan → Tambahkan ke Layar Utama) dan tetap terbuka saat offline.
