/**
 * Coordinates of Indonesian provincial capitals and other large cities.
 * timezone: 7 = WIB, 8 = WITA, 9 = WIT.
 * Coordinates are city centres; for best accuracy use your own location.
 */
const c = (name, province, latitude, longitude, timezone) => ({ name, province, latitude, longitude, timezone });

export const CITIES = Object.freeze([
  c('Banda Aceh', 'Aceh', 5.5483, 95.3238, 7),
  c('Medan', 'Sumatera Utara', 3.5952, 98.6722, 7),
  c('Padang', 'Sumatera Barat', -0.9471, 100.4172, 7),
  c('Pekanbaru', 'Riau', 0.5071, 101.4478, 7),
  c('Batam', 'Kepulauan Riau', 1.0456, 104.0305, 7),
  c('Tanjung Pinang', 'Kepulauan Riau', 0.9186, 104.4554, 7),
  c('Jambi', 'Jambi', -1.6101, 103.6131, 7),
  c('Palembang', 'Sumatera Selatan', -2.9761, 104.7754, 7),
  c('Bengkulu', 'Bengkulu', -3.7928, 102.2608, 7),
  c('Bandar Lampung', 'Lampung', -5.3971, 105.2668, 7),
  c('Pangkal Pinang', 'Kepulauan Bangka Belitung', -2.1291, 106.109, 7),
  c('Jakarta', 'DKI Jakarta', -6.2088, 106.8456, 7),
  c('Serang', 'Banten', -6.12, 106.1503, 7),
  c('Tangerang', 'Banten', -6.1783, 106.6319, 7),
  c('Bogor', 'Jawa Barat', -6.5971, 106.806, 7),
  c('Bekasi', 'Jawa Barat', -6.2383, 106.9756, 7),
  c('Bandung', 'Jawa Barat', -6.9175, 107.6191, 7),
  c('Cirebon', 'Jawa Barat', -6.732, 108.5523, 7),
  c('Semarang', 'Jawa Tengah', -6.9667, 110.4167, 7),
  c('Solo (Surakarta)', 'Jawa Tengah', -7.5755, 110.8243, 7),
  c('Yogyakarta', 'DI Yogyakarta', -7.7956, 110.3695, 7),
  c('Surabaya', 'Jawa Timur', -7.2575, 112.7521, 7),
  c('Malang', 'Jawa Timur', -7.9666, 112.6326, 7),
  c('Pontianak', 'Kalimantan Barat', -0.0263, 109.3425, 7),
  c('Palangka Raya', 'Kalimantan Tengah', -2.2161, 113.9135, 7),
  c('Denpasar', 'Bali', -8.6705, 115.2126, 8),
  c('Mataram', 'Nusa Tenggara Barat', -8.5833, 116.1167, 8),
  c('Kupang', 'Nusa Tenggara Timur', -10.1772, 123.607, 8),
  c('Banjarmasin', 'Kalimantan Selatan', -3.3186, 114.5944, 8),
  c('Samarinda', 'Kalimantan Timur', -0.5022, 117.1536, 8),
  c('Balikpapan', 'Kalimantan Timur', -1.2379, 116.8529, 8),
  c('Tanjung Selor', 'Kalimantan Utara', 2.8375, 117.3653, 8),
  c('Makassar', 'Sulawesi Selatan', -5.1477, 119.4327, 8),
  c('Mamuju', 'Sulawesi Barat', -2.6748, 118.8885, 8),
  c('Palu', 'Sulawesi Tengah', -0.8917, 119.8707, 8),
  c('Kendari', 'Sulawesi Tenggara', -3.9985, 122.5129, 8),
  c('Gorontalo', 'Gorontalo', 0.5435, 123.0568, 8),
  c('Manado', 'Sulawesi Utara', 1.4748, 124.8421, 8),
  c('Ambon', 'Maluku', -3.6954, 128.1814, 9),
  c('Ternate', 'Maluku Utara', 0.7833, 127.3667, 9),
  c('Sofifi', 'Maluku Utara', 0.7372, 127.5588, 9),
  c('Sorong', 'Papua Barat Daya', -0.8762, 131.2558, 9),
  c('Manokwari', 'Papua Barat', -0.8615, 134.062, 9),
  c('Nabire', 'Papua Tengah', -3.3667, 135.4833, 9),
  c('Jayapura', 'Papua', -2.5337, 140.7181, 9),
  c('Wamena', 'Papua Pegunungan', -4.0959, 138.95, 9),
  c('Merauke', 'Papua Selatan', -8.4932, 140.4018, 9),
]);

/** Find a city by name (case-insensitive). */
export function findCity(name) {
  const q = String(name).trim().toLowerCase();
  return CITIES.find((x) => x.name.toLowerCase() === q) ?? CITIES.find((x) => x.name.toLowerCase().startsWith(q)) ?? null;
}
