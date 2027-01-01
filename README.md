# 🎨 Panduan Krafhic ArtFolio

> Buka halaman ini setiap kali mau upload karya.

## 📐 Contekan ukuran

| Gambar | Ukuran (px) | Rasio | Maks. file | Di web |
|---|---|---|---|---|
| 🖼️ Karya **Works** | 1600 × 2000 | 4:5 | **400 KB** | Thumbnail Works dipotong 4:5 |
| 📁 **Cover album** | 1600 × 1200 | 4:3 | **400 KB** | Dipotong 4:3 |
| 📜 **Foto isi album** | lebar 1920, tinggi bebas | bebas | **500 KB** | Utuh, menyambung tanpa jarak |

**Export:** JPEG kualitas 80–85 (atau WebP), warna **sRGB**.

**Nama file:** huruf kecil, tanpa spasi, dan selalu baru.
✅ `gryphon-biru-2027.jpg` ❌ `1.jpg`, `Final Fix (2).jpg`

---

## 🖼️ Menambah karya (Works)

1. Buka Pages CMS → **Artwork Manager** → tambah item.
2. Isi **Artwork ID** (contoh: `gryphon-biru`, jangan sampai kembar).
3. Isi **Title, Year, Categories, Description**.
4. Upload **Cover Image**.
   - **Artwork Slides** (opsional, **maks. 5**): hasil akhir di urutan pertama, lalu proses. Ukurannya sama dengan karya (1600 × 2000, maks. 400 KB).
5. Centang **Show on Home** kalau mau tampil di Featured Works (**maks. 8**, mengikuti urutan daftar).
6. **Save**.

💡 Ketik kategori dengan ejaan yang sama, supaya filternya tidak dobel.

## 📁 Menambah project

1. Buka **Project Manager** → tambah item.
2. Isi **Project ID**, **Album Name**, dan **Year**.
3. Upload **Album Cover**.
4. Upload **Project Photos**, lalu geser untuk mengatur urutan (atas ke bawah).
5. Centang **Tools Used**.
6. Aktifkan **Show on Website**, lalu **Save**.

💡 Desain panjang? Potong per bagian (tinggi maks. ±2400 px), lebarnya sama, tanpa margin putih.
💡 Teks di dalam gambar landscape harus besar, karena di HP gambarnya mengecil.

---

## ⚙️ Mengubah info web (Status & Services)

| Mau ubah | Kolom |
|---|---|
| Badge komisi | **Commission Status**: open, limited, closed |
| Email tombol Hire | **Email for Project Hire Button** |
| Paragraf About | **About Paragraphs** |
| Layanan & langkah order | **Services**, **Order Steps** |
| Tanya jawab | **FAQ** |
| Testimoni | **Testimonials** (hanya yang asli) |

## 🧩 Ikon software baru

Upload SVG ke `assets/img/tools/`, misalnya `adobe-photoshop.svg`.
Software yang belum ada di pilihan CMS perlu ditambahkan juga di `.pages.yml`.

---

## 🚀 Update file web di GitHub

1. **Cadangkan dulu:** Code → Download ZIP.
2. Ekstrak zip perubahan.
3. **Add file → Upload files**, seret **isi** foldernya, lalu Commit.
4. `.pages.yml`: klik ikon pensil → **Cmd + A** → tempel → Commit.

⚠️ File di folder `config/` menyimpan isi CMS-mu. Jangan ditimpa dengan versi lama.
👀 Di Mac, file berawalan titik terlihat dengan **Cmd + Shift + .**

---

## 🛠️ Kalau ada masalah

| Gejala | Coba |
|---|---|
| Perubahan belum muncul | Tunggu beberapa menit, lalu **Cmd + Shift + R** |
| Gambar lama masih tampil | Pakai nama file baru |
| Gambar rusak/kosong | Cek apakah filenya terhapus dari Media |
| Loading lambat | Cek ukuran file, kompres di bawah batas |
| Project tidak muncul | Cek **Show on Website**, ID, dan Album Name |
| Scroll HP berat | Pastikan "Situs desktop" di Chrome tidak aktif |

---

## ✅ Cek sebelum Save

- [ ] Ukuran dan rasio sesuai
- [ ] File di bawah batas KB
- [ ] Nama file baru dan unik
- [ ] Ejaan judul dan kategori benar
- [ ] Sudah dilihat di HP setelah tayang
