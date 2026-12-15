# Arkib Siaran — Tanyalah Ustaz Hub

Aplikasi web untuk membantu pasukan penerbitan TV3 & TV9 mengurus jadual siaran, rekod episod, dokumen pematuhan (memo & tauliah), serta baki slot penaja (*client*) bagi program **Tanyalah Ustaz** di satu tempat yang kemas dan mudah dicari.

🔗 **Pautan Aplikasi:** [Buka Arkib Siaran — Tanyalah Ustaz Hub](https://ais-pre-aej7qlmbgv4krfgejs2f5g-1064242252125.asia-southeast1.run.app)

---

## Apa yang Aplikasi Ini Boleh Buat?

1. **Jadual Siaran (Mingguan & Bulanan)**
   - Pantau episod yang dijadualkan untuk minggu atau bulan semasa (lengkap dengan tarikh Masihi & Hijrah).
   - Tapis episod dengan pantas mengikut status: **Belum Bersiaran**, **Telah Rakam**, atau **Perlu Semakan Dokumen**.
   - Tambah episod baharu terus daripada papan pemuka.

2. **Arkib & Carian Pantas**
   - Cari rekod episod berdasarkan tajuk, nama panelis, client, atau nombor **Material ID**.
   - Tapis senarai mengikut bulan, status siaran, jenis rakaman (*Live*, *Recorded*, *Repeat*, *Standby*), dan nama client.
   - Salin **Material ID TV3 & TV9** dengan satu klik.

3. **Penjejak Client & Baki Slot**
   - Lihat jumlah kuota slot penaja yang telah digunakan dan baki yang tinggal (contoh: *Al Bayan*, *Musolla Ar Raudhah*, *Olive Jardin*).
   - Semak *deliverables*, catatan tempoh sah, serta dokumen memo berkaitan.
   - Tambah atau kemas kini maklumat client pada bila-bila masa.

4. **Butiran Episod & Semakan Dokumen**
   - Baca sinopsis penuh dan rujukan dalil Al-Quran / Hadis bagi setiap episod.
   - Semak maklumat krew (*Panelis*, *Da'i*, *Producer*) dan status **Tauliah Sah**.
   - Tukar status siaran episod serta sahkan kelengkapan memo penajaan secara terus.

5. **Simpanan Awan & Mod Pratonton**
   - Boleh terus digunakan tanpa log masuk (data disimpan secara tempatan pada pelayar anda).
   - Log masuk menggunakan akaun Google untuk menyimpan dan menyegerakkan data secara automatik melalui **Firebase Firestore**.

---

## Cara Menggunakan Aplikasi

1. Klik pautan aplikasi di atas:  
   **https://ais-pre-aej7qlmbgv4krfgejs2f5g-1064242252125.asia-southeast1.run.app**
2. Anda boleh terus meneroka jadual, mencari arkib, menyemak baki slot client, atau menambah episod baharu.
3. Jika mahu data disimpan di awan (*cloud*), klik **Log Masuk Google** pada bar sisi atau bahagian atas skrin.
4. Untuk pengguna baharu di mod awan, klik **Muat Data Contoh** bagi mengisi 7 episod dan 3 client contoh sebagai permulaan.

---

## Cara Jalankan di Komputer Sendiri (Untuk Pembangun)

Pastikan anda sudah memasang **Node.js** di komputer anda.

```bash
# 1. Muat turun projek ini
git clone <url-repo-anda>
cd <nama-folder-repo>

# 2. Pasang semua pakej yang diperlukan
npm install

# 3. Jalankan aplikasi di komputer anda
npm run dev
```

Kemudian buka pelayar web dan pergi ke alamat yang dipaparkan (kebiasaannya `http://localhost:3000`).

Untuk membina fail versi produksi:

```bash
npm run build
```

---

## Teknologi yang Digunakan

- **React + TypeScript + Vite** — Antaramuka pantas dan mesra pengguna (desktop & telefon pintar).
- **Tailwind CSS** — Reka bentuk gelap moden yang selesa untuk kerja studio.
- **Firebase Authentication & Firestore** — Log masuk Google dan penyimpanan data masa nyata.
