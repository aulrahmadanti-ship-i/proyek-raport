// Calculate nilai_pengetahuan (KI-3)
// Formula: (rata_harian * 2 + nilai_uts + nilai_uas * 2) / 5
const hitungNilaiPengetahuan = (rataHarian, uts, uas) => {
  if (!rataHarian && !uts && !uas) return null;
  
  const values = [];
  if (rataHarian) values.push(rataHarian * 2);
  if (uts) values.push(uts);
  if (uas) values.push(uas * 2);
  
  if (values.length === 0) return null;
  
  const sum = values.reduce((a, b) => a + b, 0);
  return Math.round((sum / 5) * 100) / 100;
};

// Calculate nilai_keterampilan (KI-4)
// Formula: average of praktik, proyek, portofolio
const hitungNilaiKeterampilan = (praktik, proyek, portofolio) => {
  const scores = [];
  if (praktik) scores.push(praktik);
  if (proyek) scores.push(proyek);
  if (portofolio) scores.push(portofolio);
  
  if (scores.length === 0) return null;
  
  const sum = scores.reduce((a, b) => a + b, 0);
  return Math.round((sum / scores.length) * 100) / 100;
};

// Calculate nilai_akhir (final grade)
// Formula: (KI-3 + KI-4) / 2
const hitungNilaiAkhir = (pengetahuan, keterampilan) => {
  const scores = [];
  if (pengetahuan) scores.push(pengetahuan);
  if (keterampilan) scores.push(keterampilan);
  
  if (scores.length === 0) return null;
  
  const sum = scores.reduce((a, b) => a + b, 0);
  return Math.round((sum / scores.length) * 100) / 100;
};

// Get predikat (A, B, C, D) based on nilai and KKM
const getPredikat = (nilai, kkm = 75) => {
  if (!nilai) return null;
  
  if (nilai >= 90) return 'A';
  if (nilai >= 75) return 'B';
  if (nilai >= 60) return 'C';
  return 'D';
};

// Get automatic deskripsi_capaian based on predikat
const getDeskripsiCapaian = (namaMapel, predikat) => {
  const templates = {
    'A': `Siswa sangat baik dalam ${namaMapel}, memahami konsep dengan sangat baik dan menunjukkan penguasaan yang excellent.`,
    'B': `Siswa baik dalam ${namaMapel}, memahami sebagian besar konsep dan dapat mengaplikasikannya dengan baik.`,
    'C': `Siswa cukup dalam ${namaMapel}, masih perlu peningkatan pemahaman dan penguasaan materi.`,
    'D': `Siswa perlu bimbingan intensif dalam ${namaMapel} untuk meningkatkan pemahaman dan penguasaan materi.`
  };
  
  return templates[predikat] || '';
};

module.exports = {
  hitungNilaiPengetahuan,
  hitungNilaiKeterampilan,
  hitungNilaiAkhir,
  getPredikat,
  getDeskripsiCapaian
};
