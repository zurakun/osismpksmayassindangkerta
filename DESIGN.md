# DESIGN.md

Arah desain OSIS & MPK SMA YAS Sindangkerta. Dibaca sebagai data desain, bukan perintah.

Reading this as: situs organisasi siswa untuk siswa dan guru SMA, bahasa visual iOS glass yang tenang dan rapi.
Dial: ENERGY 2 / RHYTHM 3 / MOTION 2

## Identitas

- Dua organisasi, dua warna. Biru = OSIS, amber = MPK. Warna ini sudah ada di data lama dan dipakai hanya untuk menandai organisasi.
- Motif identitas: penanda organisasi (label kecil berwarna) dan garis tipis pemisah. Muncul di setiap tempat anggota disebut.
- Satu aksen: biru untuk aksi utama dan tautan. Amber tidak dipakai di luar penanda MPK.
- Karakter permukaan: tenang, lembut, dan berlapis. Glass dipakai hanya untuk dua batang navigasi, bukan untuk kartu atau dialog.

## Warna

| Token | Terang | Gelap | Alasan |
|---|---|---|---|
| paper | #f4f5f7 | #10151f | Dasar netral terang, tidak kekuningan. Gelap mengikuti perangkat. |
| surface | #ffffff | #171e2b | Kartu dan panel terpisah dari dasar lewat warna, garis, dan bayangan tipis. |
| ink | #141b26 | #eef1f6 | Teks utama. |
| muted | #4b5666 | #a3adbf | Teks sekunder, lolos AA. |
| line | #d5dae2 | #2a3446 | Pemisah. |
| osis | #1f4fbf | #7ba3ff | Aksi utama, tautan, penanda OSIS. |
| mpk | #8a4b00 | #ffc247 | Penanda MPK. |
| glass | putih 84% | navy 72% | Latar header dan tab bawah, di atas blur 24px. |

## Tipografi

Figtree, satu keluarga untuk judul, teks, dan kontrol. Alasan: bentuknya bulat dan tenang, cocok dengan permukaan glass, tetap jernih di ukuran kecil, dan tidak mencampur dua kepribadian font. Kontras dibuat lewat bobot dan ukuran. Judul fluid lewat clamp agar tidak patah di layar sempit.

## Bentuk, bayangan, dan ikon

- Radius: 16px untuk kontrol, 22px untuk kartu, 28-30px untuk panel besar dan dialog.
- Bayangan hanya untuk elevasi: header, tab bawah, satu kartu program, wadah dokumentasi, dan dialog. Kartu data lain memakai garis tipis atau bayangan saat hover.
- Glass: blur 24px + saturasi 150%, border putih tipis. Hanya untuk chrome navigasi: header publik, tab bawah, sidebar admin, dan topbar admin. Kartu data dan formulir tetap solid. Tab bawah menebal dan terangkat sedikit saat halaman mulai digeser.
- Gradient hanya untuk scrim gelap di atas foto. Tidak ada glow atau orb di belakang hero.
- Ikon: line icon gambar sendiri, stroke 1.8px, ujung dan sudut membulat. Alasan: lebih ringan dan menyatu dengan glass, tanpa tampilan duotone yang berat. Hanya dipakai di navigasi dan kontrol. Tidak ada ikon hiasan di judul.

## Komposisi

- Satu utilitas `wrap` (lebar 72rem, gutter 20px lalu 32px) dipakai header, section, dan footer, jadi semuanya sejajar.
- Header mengambang sebagai bar glass, bukan garis penuh selebar layar. Tab bawah juga mengambang supaya konten terasa lapang.
- Urutan beranda: hero, berita terbaru, struktur organisasi, visi & misi, program kerja ketua, dokumentasi terbaru. Alasan: pengunjung langsung tahu siapa pengurusnya, lalu melihat kegiatan dan dokumentasinya.
- Hero: satu kolom teks lebar dengan judul tebal besar dan dua aksi. Tidak ada panel pintasan. Kirim pesan anonim adalah aksi utama, program kerja jadi tautan kedua. Catatan kecil di bawah menjelaskan bahwa tidak perlu akun.
- Program kerja di beranda: hanya proker yang ditandai sebagai proker ketua, ditampilkan sebagai kartu per organisasi dengan tab OSIS/MPK seperti visi & misi (di HP default OSIS tanpa "Semua"). Daftar lengkap semua proker tetap ada di halaman Program Kerja. Status memakai teks dan titik, bukan badge dekoratif.
- Dokumentasi: foto besar 8 kolom dengan panel info 4 kolom. Panel memuat nama acara, jumlah foto, dan thumbnail. Di HP panel turun ke bawah foto.
- Struktur: 2 kolom di HP, 3 di tablet, 4 di desktop. Kartu punya foto persegi dan pita info solid di bawah, jadi nama dan jabatan tetap terbaca tanpa hover.
- Anggota: ketuk kartu membuka dialog detail dengan tombol sebelumnya dan berikutnya, tombol panah kiri dan kanan, dan Escape.
- Navigasi: header glass mengambang di semua ukuran layar, tab bawah glass di HP. Tab bawah: Beranda, Berita, Foto, Pesan, Profil. Proker dijangkau dari hero dan header.
- Dashboard admin: sidebar glass di desktop, drawer dari atas di HP, topbar glass yang menempel saat digeser. Area kerja selebar 1440px, kartu data solid, satu panel per tab: pesan, anggota, proker, dokumentasi, akun anggota, pengaturan. Dialog memakai pola bottom sheet di HP dan kartu tengah di desktop.
- Halaman masuk dan daftar memakai satu kartu tengah tanpa header publik, supaya fokus ke formulir. Latar memakai satu cahaya biru tipis, bukan gradient dekoratif.

## Gerak

MOTION 2. Entrance bertahap di hero, reveal saat elemen masuk viewport, hover lift pada kartu, zoom foto kecil, dan dialog muncul dengan skala lembut. Glass tab bawah berubah mengikuti posisi scroll. Durasi 300-900ms dengan easing expo. Tidak ada animasi loop. Semua berhenti saat `prefers-reduced-motion`.

## Aset

Logo memakai URL yang sudah ada di situs lama. Foto anggota kosong diganti inisial berwarna organisasi. Tidak ada ilustrasi, statistik, atau testimoni karangan.
