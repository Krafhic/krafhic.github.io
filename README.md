# Krafhic ArtFolio

Versi ini mempertahankan Home, About, dan Contact serta menambahkan halaman Illustration. Website dapat diterbitkan sebagai situs statis di GitHub Pages.

## Isi proyek

- `index.html` — halaman utama.
- `illustration/index.html` — galeri, filter, dan detail karya.
- `config/artworks.json` — sumber data tunggal untuk semua karya.
- `config/index.json` — layanan, tools, dan tautan kontak.
- `assets/js/site.js` — interaksi halaman.
- `assets/css/collection.css` — gaya galeri dan detail.
- `assets/css/style.css` — gaya dasar Krafhic.
- `assets/img/illustrations/` — gambar karya yang sudah ada.

## Menambah karya

1. Unggah gambar ke folder baru, misalnya `assets/img/illustrations/new-work/`.
2. Buka `config/artworks.json` di GitHub dan tambahkan satu objek ke dalam daftar.
3. Simpan perubahan. Setelah publikasi selesai, karya muncul otomatis.

Contoh format (ganti dengan data dan gambar milikmu sendiri):

```json
{
  "id": "new-work",
  "title": "New Work",
  "year": null,
  "categories": ["Automotive", "Vector"],
  "description": "A short description of the artwork.",
  "technique": "",
  "featured": true,
  "cover": "assets/img/illustrations/new-work/final.jpg",
  "slides": [
    {"src": "assets/img/illustrations/new-work/final.jpg", "label": "Final artwork"},
    {"src": "assets/img/illustrations/new-work/sketch.jpg", "label": "Sketch"}
  ]
}
```

- `id` harus unik. Gunakan huruf kecil dan tanda hubung.
- `year` dapat berupa angka, misalnya 2026, atau `null` jika belum diisi.
- Kategori dibuat otomatis dari data. Gunakan ejaan yang konsisten.
- `featured` bernilai `true` agar tampil di Home atau `false` agar hanya ada di Illustration.
- Maksimal lima slide ditampilkan. Taruh hasil akhir di posisi pertama. Tambahkan hanya gambar yang tersedia.
- Tanpa foto proses, cukup isi satu slide. Jika daftar slide kosong, cover dipakai.
- Pisahkan objek dalam daftar dengan koma. Jangan beri koma setelah objek terakhir.

## Mengedit atau menghapus

Edit objek yang sesuai di `config/artworks.json`. Untuk menghapus karya dari galeri, hapus objeknya dan simpan. Gambar yang tidak dipakai boleh dihapus dari folder setelah memastikan tidak dipakai karya lain.

Kategori awal diperkirakan dari nama dan deskripsi pada ZIP. Periksa dan sesuaikan sendiri. Tahun dan teknik yang belum diketahui dibiarkan kosong. Tidak ada foto proses baru yang dibuat.

## Publikasi di GitHub Pages

1. Simpan salinan versi lama repositori sebelum mengganti file.
2. Unggah **isi folder proyek** ke root repositori `krafhic.github.io`. Pastikan `index.html`, `assets`, `config`, dan `illustration` berada sejajar di root.
3. Simpan perubahan pada branch yang digunakan untuk publikasi.
4. Jika Pages belum aktif, buka Settings → Pages → Build and deployment. Pilih Deploy from a branch, lalu branch yang berisi file proyek dan folder `/(root)`. Simpan.
5. Tunggu publikasi selesai. Buka `https://krafhic.github.io/` dan `https://krafhic.github.io/illustration/`.

Jika Pages sudah aktif dari branch tersebut, biasanya tidak perlu menghubungkan ulang. Halaman Illustration mendukung tautan detail seperti `/illustration/?work=red-cephalopoda`.

## Catatan pengujian

Gunakan server HTTP lokal untuk melihat website sebelum publikasi. Membuka HTML dengan klik ganda dapat membuat pembacaan JSON gagal. Pastikan filter, detail, tombol slide, dan tautan kontak berfungsi setelah publikasi. Tombol WhatsApp menyiapkan pesan untuk diperiksa pengunjung sebelum dikirim.
