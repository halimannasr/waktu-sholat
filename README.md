# waktu-sholat

Library JavaScript untuk menghitung **jadwal sholat** dan **konversi kalender Hijriah**. Metode bawaannya mengikuti kriteria **Kementerian Agama RI**. Tanpa dependensi, bisa dipakai di Node.js maupun browser.

> **[Lihat demo jadwal sholat →](https://halimannasr.github.io/waktu-sholat/demo/)**

[English below](#english)

## Fitur

- Imsak, Subuh, Terbit, Dhuha, Dzuhur, Ashar, Maghrib, dan Isya.
- Metode **Kemenag RI** (Subuh -20°, Isya -18°, ihtiyat 2 menit). Hasilnya selisih paling banyak 1 menit dari jadwal resmi Bimas Islam untuk Jakarta (ada di tes).
- Metode lain: Muhammadiyah (Subuh -18°), JAKIM, MWL, ISNA, Mesir, dan Umm al-Qura. Semua parameter bisa diubah.
- Ashar menurut jumhur atau Hanafi.
- Jadwal satu bulan penuh.
- Konversi Masehi ↔ Hijriah, dengan nama bulan dalam Bahasa Indonesia dan Arab. Sudah diuji cocok dengan kalender `islamic-civil` bawaan JavaScript untuk setiap hari dari tahun 2000 sampai 2040.
- Koordinat 47 kota di Indonesia, lengkap dengan zona WIB/WITA/WIT.

## Instalasi

```bash
npm install waktu-sholat
```

## Cara pakai

```js
import { getPrayerTimes, findCity, toHijri } from 'waktu-sholat';

const jadwal = getPrayerTimes('2026-12-06', findCity('Jakarta'));
console.log(jadwal.times);
// { imsak: '03:57', subuh: '04:07', terbit: '05:27', dhuha: '05:55',
//   dzuhur: '11:47', ashar: '15:12', maghrib: '18:00', isya: '19:16' }

console.log(toHijri('2026-12-06').formatted);
// 25 Jumadil Akhir 1448 H
```

### Lokasi sendiri

```js
getPrayerTimes(new Date(), {
  latitude: -7.0051,
  longitude: 110.4381,
  timezone: 7,     // WIB = 7, WITA = 8, WIT = 9
  elevation: 200,  // meter, opsional
});
```

### Opsi

```js
getPrayerTimes('2026-03-01', findCity('Yogyakarta'), {
  method: 'muhammadiyah', // kemenag (default), muhammadiyah, jakim, mwl, isna, egypt, makkah
  asr: 'hanafi',          // 'standard' (default) atau 'hanafi'
  ihtiyat: 2,             // menit
  imsak: 10,              // menit sebelum Subuh
  fajr: 20, isha: 18,     // sudut matahari (derajat)
});
```

### Jadwal bulanan

```js
import { getMonthlySchedule, findCity } from 'waktu-sholat';
const bulanIni = getMonthlySchedule(2026, 12, findCity('Surabaya'));
```

### Kalender Hijriah

```js
import { toHijri, toGregorian } from 'waktu-sholat';

toHijri('2026-02-18');               // { year: 1447, month: 9, day: 1, monthName: 'Ramadhan', ... }
toGregorian(1447, 10, 1).iso;        // tanggal 1 Syawal 1447 menurut kalender tabular
toHijri('2026-02-18', { adjust: -1 }); // geser 1 hari agar sesuai hasil sidang isbat
```

## Catatan penting

- **Tanggal Hijriah memakai kalender tabular (hisab urfi).** Awal Ramadhan, Idul Fitri, dan Idul Adha di Indonesia ditetapkan lewat sidang isbat (rukyat dan kriteria MABIMS), sehingga bisa berbeda 1 hari. Gunakan opsi `adjust` untuk menyesuaikan.
- Hasil jadwal bisa berbeda 1–2 menit dari jadwal resmi karena perbedaan titik koordinat kota yang dipakai.
- Untuk daerah lintang tinggi (di atas sekitar 48°), Subuh dan Isya bisa bernilai `null` di musim panas. Penyesuaian untuk lintang tinggi belum didukung.

## Menjalankan secara lokal

```bash
npm test
npx serve .   # lalu buka http://localhost:3000/demo/
```

## Kontribusi

Kontribusi sangat diterima! Ide yang sedang dicari:

- Kriteria visibilitas hilal MABIMS (tinggi 3°, elongasi 6,4°) untuk prediksi awal bulan.
- Penyesuaian lintang tinggi (angle-based, one-seventh).
- Arah kiblat.
- Data koordinat kabupaten/kota yang lebih lengkap.

Lihat [CONTRIBUTING.md](CONTRIBUTING.md).

## Lisensi

[MIT](LICENSE)

---

## English

**waktu-sholat** is a dependency-free JavaScript library for Islamic prayer times and Hijri date conversion. The default method follows Indonesia's Ministry of Religious Affairs (Kemenag RI: Fajr 20°, Isha 18°, 2-minute safety margin) and matches the official Jakarta schedule within one minute. Other methods (MWL, ISNA, Egypt, Umm al-Qura, JAKIM, Muhammadiyah) and Hanafi Asr are supported. Hijri conversion uses the tabular (islamic-civil) calendar.

```js
import { getPrayerTimes, toHijri } from 'waktu-sholat';
getPrayerTimes('2026-12-06', { latitude: 51.5072, longitude: -0.1276, timezone: 0 }, { method: 'mwl' });
```
