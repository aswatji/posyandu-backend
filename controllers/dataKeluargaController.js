// const { PrismaClient } = require("@prisma/client");
// const prisma = new PrismaClient();

// // ========================================================
// // 1. SIMPAN ATAU PERBARUI DATA KELUARGA (UPSERT)
// // ========================================================
// const upsertDataKeluarga = async (req, res) => {
//   try {
//     // 🔥 PERBAIKAN DI SINI:
//     // Pisahkan nomorKkRel dan namaKepalaKeluarga agar tidak ikut tersimpan ke dataLingkungan
//     const { nomorKkRel, ...dataLingkungan } = req.body;

//     // Validasi dasar
//     if (!nomorKkRel) {
//       return res.status(400).json({
//         status: "gagal",
//         pesan: "Nomor KK Relasi (nomorKkRel) wajib diisi!",
//       });
//     }

//     // Pastikan KK Induknya ada di database
//     const cekKk = await prisma.kartuKeluarga.findUnique({
//       where: { nomorKK: nomorKkRel },
//     });

//     if (!cekKk) {
//       return res.status(404).json({
//         status: "gagal",
//         pesan: "Kartu Keluarga Induk tidak ditemukan di server!",
//       });
//     }

//     // Gunakan UPSERT: Jika belum ada di-Create, jika sudah ada di-Update
//     const result = await prisma.dataKeluarga.upsert({
//       where: { nomorKkRel: nomorKkRel },
//       update: {
//         ...dataLingkungan,
//         jmlTotal: Number(dataLingkungan.jmlTotal) || 0,
//         jmlLansia: Number(dataLingkungan.jmlLansia) || 0,
//         jmlDewasa: Number(dataLingkungan.jmlDewasa) || 0,
//         jmlRemaja: Number(dataLingkungan.jmlRemaja) || 0,
//         jmlBalita: Number(dataLingkungan.jmlBalita) || 0,
//         jmlBayi: Number(dataLingkungan.jmlBayi) || 0,
//         jmlNifas: Number(dataLingkungan.jmlNifas) || 0,
//         jmlBumil: Number(dataLingkungan.jmlBumil) || 0,
//       },
//       create: {
//         nomorKkRel: nomorKkRel,
//         ...dataLingkungan,
//         jmlTotal: Number(dataLingkungan.jmlTotal) || 0,
//         jmlLansia: Number(dataLingkungan.jmlLansia) || 0,
//         jmlDewasa: Number(dataLingkungan.jmlDewasa) || 0,
//         jmlRemaja: Number(dataLingkungan.jmlRemaja) || 0,
//         jmlBalita: Number(dataLingkungan.jmlBalita) || 0,
//         jmlBayi: Number(dataLingkungan.jmlBayi) || 0,
//         jmlNifas: Number(dataLingkungan.jmlNifas) || 0,
//         jmlBumil: Number(dataLingkungan.jmlBumil) || 0,
//       },
//     });

//     return res.status(200).json({
//       status: "sukses",
//       pesan: "Data Lingkungan Keluarga berhasil disimpan!",
//       data: result,
//     });
//   } catch (error) {
//     console.error("Error Upsert Data Keluarga:", error);
//     return res
//       .status(500)
//       .json({ status: "error", pesan: "Terjadi kesalahan pada server." });
//   }
// };

// // ========================================================
// // 2. AMBIL DATA KELUARGA BERDASARKAN NOMOR KK
// // ========================================================
// const getDataKeluargaByKK = async (req, res) => {
//   try {
//     const { nomorKkRel } = req.params;

//     const data = await prisma.dataKeluarga.findUnique({
//       where: { nomorKkRel: nomorKkRel },
//     });

//     if (!data) {
//       return res.status(404).json({
//         status: "gagal",
//         pesan: "Data lingkungan keluarga belum diisi.",
//       });
//     }

//     return res.status(200).json({
//       status: "sukses",
//       data: data,
//     });
//   } catch (error) {
//     console.error("Error Get Data Keluarga:", error);
//     return res
//       .status(500)
//       .json({ status: "error", pesan: "Terjadi kesalahan pada server." });
//   }
// };

// module.exports = {
//   upsertDataKeluarga,
//   getDataKeluargaByKK,
// };

const prisma = require("../prismaClient");

const numIntOr = (v, fallback) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : fallback;
};

const upsertDataKeluarga = async (req, res) => {
  try {
    const body = req.body || {};
    const { nomorKkRel } = body;

    if (!nomorKkRel) {
      return res.status(400).json({
        status: "gagal",
        pesan: "Nomor KK Relasi (nomorKkRel) wajib diisi!",
      });
    }

    const cekKk = await prisma.kartuKeluarga.findUnique({
      where: { nomorKK: String(nomorKkRel) },
    });

    if (!cekKk) {
      return res.status(404).json({
        status: "gagal",
        pesan: "Kartu Keluarga Induk belum ada di server. Silakan Sync dulu!",
      });
    }

    const dataValid = {
      namaKepalaKeluarga: body.namaKepalaKeluarga || null,
      desa: body.desa || cekKk.desa || null,
      jmlTotal: Number(body.jmlTotal) || 0,
      jmlLansia: Number(body.jmlLansia) || 0,
      jmlDewasa: Number(body.jmlDewasa) || 0,
      jmlRemaja: Number(body.jmlRemaja) || 0,
      jmlBalita: Number(body.jmlBalita) || 0,
      jmlBayi: Number(body.jmlBayi) || 0,
      jmlNifas: Number(body.jmlNifas) || 0,
      jmlBumil: Number(body.jmlBumil) || 0,
      punyaJKN: body.punyaJKN || null,
      airBersih: body.airBersih || null,
      airTerlindung: body.airTerlindung || null,
      punyaJamban: body.punyaJamban || null,
      jambanSaniter: body.jambanSaniter || null,
      ventilasiCukup: body.ventilasiCukup || null,
      stbmCtps: body.stbmCtps || null,
      stbmPammRt: body.stbmPammRt || null,
      stbmSampah: body.stbmSampah || null,
      stbmLimbah: body.stbmLimbah || null,
      bebasJentik: body.bebasJentik || null,
      skorStbm: numIntOr(body.skorStbm, 0),
      stbmLengkap: body.stbmLengkap || "Tidak",
      phbsPersalinanNakes: body.phbsPersalinanNakes || null,
      phbsAsiEksklusif: body.phbsAsiEksklusif || null,
      phbsTimbangBalita: body.phbsTimbangBalita || null,
      phbsBuahSayur: body.phbsBuahSayur || null,
      phbsAktivitasFisik: body.phbsAktivitasFisik || null,
      phbsTidakMerokok: body.phbsTidakMerokok || null,
      skorPhbs: numIntOr(body.skorPhbs, 0),
      totalIndikatorPhbs: numIntOr(body.totalIndikatorPhbs, 7),
      statusPhbs: body.statusPhbs || "Belum PHBS",
      gangguanJiwa: body.gangguanJiwa || null,
      penyakitTBC: body.penyakitTBC || "Tidak",
      penyakitHipertensi: body.penyakitHipertensi || "Tidak",
      penyakitDM: body.penyakitDM || "Tidak",
      diinputOleh: body.diinputOleh || null,
    };

    const result = await prisma.dataKeluarga.upsert({
      where: { nomorKkRel: String(nomorKkRel) },
      update: dataValid,
      create: { nomorKkRel: String(nomorKkRel), ...dataValid },
    });

    return res.status(200).json({
      status: "sukses",
      pesan: "Data Lingkungan Keluarga berhasil disimpan!",
      data: result,
    });
  } catch (error) {
    console.error("Error Upsert Data Keluarga:", error);
    return res
      .status(500)
      .json({ status: "error", pesan: "Terjadi kesalahan pada server." });
  }
};

const getDataKeluargaByKK = async (req, res) => {
  try {
    const { nomorKkRel } = req.params;

    const data = await prisma.dataKeluarga.findUnique({
      where: { nomorKkRel: String(nomorKkRel) },
    });

    if (!data) {
      return res.status(404).json({
        status: "gagal",
        pesan: "Data lingkungan keluarga belum diisi.",
      });
    }

    return res.status(200).json({
      status: "sukses",
      data: data,
    });
  } catch (error) {
    console.error("Error Get Data Keluarga:", error);
    return res
      .status(500)
      .json({ status: "error", pesan: "Terjadi kesalahan pada server." });
  }
};

module.exports = {
  upsertDataKeluarga,
  getDataKeluargaByKK,
};
