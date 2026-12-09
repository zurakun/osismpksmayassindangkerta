# Firebase

Data situs ini memakai project Firebase `omyassin-3ff39`. Konfigurasi web ada di
`src/config/pengaturan.json` (bagian `firebase`), jadi tidak perlu menyentuh komponen.

## Koleksi Firestore

| Koleksi | Isi | Akses |
|---|---|---|
| `anggota` | Pengurus OSIS/MPK untuk struktur organisasi | publik baca, admin tulis |
| `proker` | Program kerja, termasuk `unggulan` | publik baca, admin tulis |
| `dokumentasi` | Foto/galeri (`gambar`, `acara`, `tanggal`) | publik baca, admin tulis |
| `berita` | Berita/pengumuman anggota (`judul`, `isi`, `kategori`, `authorUid`, `createdAt`) | publik baca, anggota tulis, penulis/admin hapus |
| `pesan` | Pesan anonim (`isi`, `dibaca`, `createdAt`) | publik kirim, admin baca |
| `members` | Profil akun anggota (`nama`, `username`, `role`, `verified`, `foto`) | publik baca dokumen, daftar admin, pemilik ubah nama/bio/foto |
| `usernames` | Peta username ke uid + email untuk login | publik baca dokumen, daftar admin |
| `membersPrivate` | Verifikasi kode undangan saat daftar | pemilik/admin |
| `admins` | Daftar uid yang boleh masuk dashboard | admin saja |
| `settings/kodeUndangan` | Kode undangan aktif (`kode`) | admin saja |

## Aturan keamanan

`firestore.rules` di root proyek adalah aturan yang **seharusnya** terpasang. File ini belum
tentu sudah aktif di project. Cek Firebase Console > Firestore Database > Rules, lalu samakan
dengan isi file tersebut.

Pasang lewat Firebase Console atau CLI:

```bash
npm run firebase:login
npm run deploy:rules
```

`firebase.json` dan `.firebaserc` sudah menunjuk ke project `omyassin-3ff39`, jadi perintah di
atas tidak perlu argumen tambahan.

### Cek aturan sudah benar-benar terpasang

Aturan di project ini sempat tertinggal di versi lama: akun login mana pun bisa membuat
dokumen `admins/{uid}` untuk dirinya sendiri dan membaca semua `pesan`. Kalau masih begitu,
aturan baru belum aktif walaupun file `firestore.rules` sudah benar.

Cek di Firebase Console > Firestore Database > Rules:

- Blok `admins` harus memakai `allow write: if admin();`. Tidak boleh ada aturan yang
  mengizinkan pemilik uid menulis dokumen adminnya sendiri.
- Blok `pesan` harus memberi `read`, `update`, dan `delete` hanya untuk `admin()`.
- Blok `members` dan `usernames` boleh `get` publik, tetapi `list` hanya untuk `admin()`.

Kalau salah satu masih longgar, jalankan `npm run deploy:rules` lagi dan pastikan tidak ada
error. Setelah aturan baru aktif, akun yang tidak ada di `admins` akan ditolak saat login
admin, dan hanya admin yang bisa membuka pesan anonim.

Aturan ini penting karena:

- Password dan akun tetap di Firebase Auth, bukan di Firestore.
- Kode undangan tidak pernah dikirim ke client; `membersPrivate` dicek di server.
- Profil `members` dan `usernames` baru boleh dibuat setelah `membersPrivate` berhasil.
- Pesan anonim tidak bisa dibaca publik, hanya admin.
- Berita boleh ditulis anggota yang punya dokumen `members`, tapi hanya penulis atau admin yang bisa menghapus.
- Hanya uid di koleksi `admins` yang bisa membaca pesan dan menulis data situs.
- Login admin tidak boleh menulis ke `admins`. Kalau aturan lama masih mengizinkan siapa pun
  menulis `admins`, pasang aturan baru sebelum situs dipakai publik.

Kalau login admin gagal:

- `Akun ini bukan admin` berarti uid akun itu tidak ada di `admins`.
- `permission-denied` dari Firestore juga berarti akun itu bukan admin (aturan hanya
  mengizinkan admin membaca `admins`).
- Cek uid lewat Firebase Console > Authentication, lalu tambahkan dokumen `admins/{uid}`.

## Admin pertama

Aturan baru tidak mengizinkan pembuatan admin dari client. Kalau `admins` masih kosong:

1. Buat akun lewat Firebase Console > Authentication.
2. Salin uid akun tersebut.
3. Buat dokumen `admins/{uid}` dengan field `email` di Firestore Console.

Setelah itu admin bisa menambah admin lain dari tab **Pengaturan** dashboard, atau lewat
dokumen `admins/{uid}` di Firestore Console.

## Upload media

Foto diunggah ke repo GitHub media memakai token pribadi (fine-grained token dengan izin
**Contents: Read and write**). Token hanya disimpan di `sessionStorage` tab browser dan
hilang saat tab ditutup. Jangan memakai token akun bersama di komputer sekolah.
