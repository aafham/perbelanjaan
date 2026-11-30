# Perbelanjaan

Aplikasi perbelanjaan peribadi dalam HTML, CSS dan JavaScript. Tiada akaun atau API diperlukan.

## Guna aplikasi

- Tukar paparan antara **Bahasa Melayu** dan **English** menggunakan pilihan bahasa di bahagian atas.
- Tukar **mod gelap** atau **mod cerah** menggunakan butang tema. Pilihan paparan disimpan dalam browser jika storan tersedia.
- Isi tarikh, jumlah dalam RM, kategori dan nota pilihan, kemudian pilih **Simpan rekod**.
- Tekan **Ubah** atau **Padam** pada rekod untuk mengemas kini atau membuangnya.
- Cari nota atau kategori, dan tapis senarai mengikut bulan atau kategori.
- Ringkasan jumlah dan pecahan kategori dikira daripada rekod yang sah dalam browser.
- Gunakan **Import CSV** untuk menyemak fail sebelum import. Anda boleh menambah rekod atau memilih untuk menggantikan rekod sedia ada; penggantian meminta pengesahan sekali lagi.

## Sandaran dan pemulihan

1. Tekan **Sandaran JSON** untuk memuat turun salinan lengkap rekod dan skema datanya.
2. Simpan fail itu di tempat yang selamat. Aplikasi tidak menghantarnya ke mana-mana pelayan.
3. Untuk pulih, tekan **Pulih JSON**, pilih fail sandaran dan semak pratonton.
4. Tekan **Pulih dan gantikan**, kemudian sahkan penggantian. Rekod dalam browser ini akan diganti dengan rekod sandaran yang sah.

CSV juga boleh digunakan untuk pertukaran rekod. Pengepala eksport ialah `ID,Tarikh,Jumlah,Kategori,Nota,Dicipta`; import memerlukan `Tarikh`, `Jumlah` dan `Kategori`. `Nota` dan `ID` adalah pilihan. Pengepala tidak sensitif kepada huruf besar/kecil. Import menerima baris Windows atau Unix, koma dan petikan dalam nota serta nota berbilang baris. Sel yang bermula dengan aksara formula spreadsheet akan diawali tanda petik tunggal semasa eksport untuk mengurangkan risiko formula dijalankan.

## Simpanan dan privasi

- Rekod disimpan dalam `localStorage` browser pada peranti ini sahaja. Rekod **tidak disegerakkan** dengan telefon, browser lain atau awan.
- Membersihkan data laman, menukar profil browser atau menggunakan peranti lain boleh menyebabkan rekod tidak kelihatan. Buat sandaran JSON secara berkala.
- Format baharu menggunakan skema versi 2 dan menyimpan jumlah sebagai sen bulat. Data versi lama dalam bentuk senarai dan jumlah RM perpuluhan akan dimigrasikan apabila app dibuka.
- Jika data simpanan rosak, app mengekalkan data asal dan mengunci perubahan biasa sehingga sandaran JSON dipulihkan. Jika storan penuh, perubahan gagal dengan mesej dan state app tidak berubah.
- Aplikasi bermula dengan senarai kosong pada browser baharu; ia tidak memuatkan data demo.

## Jalankan secara setempat

Keperluan: Node.js untuk ujian; Python 3 atau pelayan fail statik untuk membuka app secara setempat.

```powershell
py -3 -m http.server 8000
```

Buka `http://localhost:8000` dalam browser.

## Ujian

Ujian menggunakan modul `expense-core.js` yang sama seperti app:

```powershell
node --test test.js
```

## Terbitkan di Vercel

Repo ini ialah app statik. Sambungkan repo GitHub ke Vercel, gunakan folder repo sebagai **Root Directory**, dan biarkan **Framework Preset** sebagai `Other`. Tiada build command atau output directory khas diperlukan. Selepas perubahan ditolak ke branch yang disambungkan, Vercel akan menerbitkan fail statik. Tetapan Vercel sedia ada tidak perlu diubah untuk ciri ini.

Terbitan Vercel hanya menghantar fail app. Rekod setiap pengguna kekal dalam browser mereka sendiri.
