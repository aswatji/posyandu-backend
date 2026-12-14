// // // const { PrismaClient } = require("@prisma/client");
// // // const prisma = new PrismaClient();

// // // // FUNGSI UNTUK SINKRONISASI DARI HP KE SERVER (PUSH)
// // // exports.syncData = async (req, res) => {
// // //   // TANGKAP wilayahKerja DARI HP KADER
// // //   const { kartu_keluarga, warga, wilayahKerja } = req.body;

// // //   if (!wilayahKerja) {
// // //     return res
// // //       .status(400)
// // //       .json({ status: "gagal", pesan: "Wilayah kerja Kader wajib dikirim!" });
// // //   }

// // //   try {
// // //     // 1. SINKRONISASI KARTU KELUARGA
// // //     if (kartu_keluarga && kartu_keluarga.length > 0) {
// // //       for (const kk of kartu_keluarga) {
// // //         const { id, is_synced, is_deleted, ...kkData } = kk;

// // //         // KEAMANAN EKSTRA: Paksa kolom 'desa' menjadi wilayah kerja Kader
// // //         // agar Kader tidak bisa menginput data untuk desa lain.
// // //         kkData.desa = wilayahKerja;

// // //         if (is_deleted === 1) {
// // //           try {
// // //             await prisma.kartuKeluarga.delete({
// // //               where: { nomorKK: kkData.nomorKK },
// // //             });
// // //           } catch (e) {
// // //             /* Abaikan jika sudah tidak ada di server */
// // //           }
// // //         } else {
// // //           await prisma.kartuKeluarga.upsert({
// // //             where: { nomorKK: kkData.nomorKK },
// // //             update: kkData,
// // //             create: kkData,
// // //           });
// // //         }
// // //       }
// // //     }

// // //     // 2. SINKRONISASI DATA WARGA
// // //     if (warga && warga.length > 0) {
// // //       for (const w of warga) {
// // //         if (!w.nomorKkRel && w.is_deleted === 0) continue;

// // //         const { id, kkId, is_synced, is_deleted, ...wargaData } = w;

// // //         // Validasi opsional: Kita bisa cek apakah nomorKkRel warga ini benar-benar ada di desa tersebut
// // //         // Tapi asumsikan relasi nomorKK sudah dikunci di sisi HP.

// // //         if (is_deleted === 1) {
// // //           try {
// // //             await prisma.warga.delete({ where: { nik: wargaData.nik } });
// // //           } catch (e) {
// // //             /* Abaikan jika sudah tidak ada di server */
// // //           }
// // //         } else {
// // //           await prisma.warga.upsert({
// // //             where: { nik: wargaData.nik },
// // //             update: wargaData,
// // //             create: wargaData,
// // //           });
// // //         }
// // //       }
// // //     }

// // //     res.status(200).json({
// // //       status: "sukses",
// // //       pesan: "Sinkronisasi Offline ke Online berhasil!",
// // //     });
// // //   } catch (error) {
// // //     console.error(error);
// // //     res.status(500).json({ status: "gagal", pesan: error.message });
// // //   }
// // // };

// // // // FUNGSI UNTUK MEMBERIKAN DATA KE HP (PULL)
// // // exports.pullData = async (req, res) => {
// // //   try {
// // //     // TANGKAP wilayahKerja DARI HP KADER (Bisa lewat params atau body POST)
// // //     const { wilayahKerja } = req.body;

// // //     if (!wilayahKerja) {
// // //       return res.status(400).json({
// // //         status: "gagal",
// // //         pesan: "Wilayah kerja Kader tidak diketahui.",
// // //       });
// // //     }

// // //     // 1. Ambil KK HANYA YANG BERADA DI DESA KADER TERSEBUT
// // //     const kk = await prisma.kartuKeluarga.findMany({
// // //       where: { desa: wilayahKerja },
// // //     });

// // //     // 2. Ambil Warga HANYA YANG KK-NYA BERADA DI DESA KADER TERSEBUT
// // //     const warga = await prisma.warga.findMany({
// // //       where: {
// // //         KartuKeluarga: {
// // //           desa: wilayahKerja,
// // //         },
// // //       },
// // //     });

// // //     res.status(200).json({
// // //       status: "sukses",
// // //       kartu_keluarga: kk,
// // //       warga: warga,
// // //     });
// // //   } catch (error) {
// // //     console.error(error);
// // //     res.status(500).json({ status: "gagal", pesan: error.message });
// // //   }
// // // };

// // // exports.checkVersion = async (req, res) => {
// // //   try {
// // //     // Saat ini kita hardcode dulu, tapi karena kamu sudah pakai Prisma,
// // //     // suatu saat nanti data ini bisa diambil dari database jika kamu buat tabel 'Settings'
// // //     res.status(200).json({
// // //       latestVersion: "1.0.2",
// // //       minVersion: "1.0.1",
// // //       updateUrl: "https://link-ke-apk-baru-atau-playstore.com", // Ganti dengan link APK kamu
// // //       message:
// // //         "Ada pembaruan fitur baru untuk aplikasi Posyandu. Wajib update ya, Bu Kader!",
// // //     });
// // //   } catch (error) {
// // //     console.error(error);
// // //     res.status(500).json({ status: "gagal", pesan: error.message });
// // //   }
// // // };

// // const { PrismaClient } = require("@prisma/client");
// // const prisma = new PrismaClient();

// // // FUNGSI UNTUK SINKRONISASI DARI HP KE SERVER (PUSH)
// // exports.syncData = async (req, res) => {
// //   // TANGKAP wilayahKerja DARI HP KADER
// //   const { kartu_keluarga, warga, wilayahKerja } = req.body;

// //   if (!wilayahKerja) {
// //     return res
// //       .status(400)
// //       .json({ status: "gagal", pesan: "Wilayah kerja Kader wajib dikirim!" });
// //   }

// //   try {
// //     // 1. SINKRONISASI KARTU KELUARGA
// //     if (kartu_keluarga && kartu_keluarga.length > 0) {
// //       for (const kk of kartu_keluarga) {
// //         const { id, is_synced, is_deleted, ...kkDataLengkap } = kk;

// //         if (is_deleted === 1) {
// //           try {
// //             await prisma.kartuKeluarga.delete({
// //               where: { nomorKK: kkDataLengkap.nomorKK },
// //             });
// //           } catch (e) {
// //             /* Abaikan jika sudah tidak ada di server */
// //           }
// //         } else {
// //           // 🔥 PENYARINGAN DATA KARTU KELUARGA (AGAR TIDAK ERROR PRISMA)
// //           const dataKKValid = {
// //             nomorKK: kkDataLengkap.nomorKK,
// //             kepalaKeluarga: kkDataLengkap.kepalaKeluarga,
// //             alamatLengkap: kkDataLengkap.alamatLengkap,
// //             nomorRT: kkDataLengkap.nomorRT,
// //             nomorRW: kkDataLengkap.nomorRW,
// //             dusun: kkDataLengkap.dusun,
// //             // Paksa kolom desa sesuai wilayah kerja kader
// //             desa: wilayahKerja,
// //             kecamatan: kkDataLengkap.kecamatan,
// //             latitude: kkDataLengkap.latitude,
// //             longitude: kkDataLengkap.longitude,
// //             diinputOleh: kkDataLengkap.diinputOleh,
// //           };

// //           await prisma.kartuKeluarga.upsert({
// //             where: { nomorKK: dataKKValid.nomorKK },
// //             update: dataKKValid,
// //             create: dataKKValid,
// //           });
// //         }
// //       }
// //     }

// //     // 2. SINKRONISASI DATA WARGA
// //     if (warga && warga.length > 0) {
// //       for (const w of warga) {
// //         if (!w.nomorKkRel && w.is_deleted === 0) continue;

// //         const { id, kkId, is_synced, is_deleted, ...wargaData } = w;

// //         if (is_deleted === 1) {
// //           try {
// //             await prisma.warga.delete({ where: { nik: wargaData.nik } });
// //           } catch (e) {
// //             /* Abaikan jika sudah tidak ada di server */
// //           }
// //         } else {
// //           await prisma.warga.upsert({
// //             where: { nik: wargaData.nik },
// //             update: wargaData,
// //             create: wargaData,
// //           });
// //         }
// //       }
// //     }

// //     res.status(200).json({
// //       status: "sukses",
// //       pesan: "Sinkronisasi Offline ke Online berhasil!",
// //     });
// //   } catch (error) {
// //     console.error(error);
// //     res.status(500).json({ status: "gagal", pesan: error.message });
// //   }
// // };

// // // FUNGSI UNTUK MEMBERIKAN DATA KE HP (PULL)
// // exports.pullData = async (req, res) => {
// //   try {
// //     // TANGKAP wilayahKerja DARI HP KADER
// //     const { wilayahKerja } = req.body;

// //     if (!wilayahKerja) {
// //       return res.status(400).json({
// //         status: "gagal",
// //         pesan: "Wilayah kerja Kader tidak diketahui.",
// //       });
// //     }

// //     // 1. Ambil KK HANYA YANG BERADA DI DESA KADER TERSEBUT
// //     const kk = await prisma.kartuKeluarga.findMany({
// //       where: { desa: wilayahKerja },
// //     });

// //     // 2. Ambil Warga HANYA YANG KK-NYA BERADA DI DESA KADER TERSEBUT
// //     const warga = await prisma.warga.findMany({
// //       where: {
// //         KartuKeluarga: {
// //           desa: wilayahKerja,
// //         },
// //       },
// //     });

// //     res.status(200).json({
// //       status: "sukses",
// //       kartu_keluarga: kk,
// //       warga: warga,
// //     });
// //   } catch (error) {
// //     console.error(error);
// //     res.status(500).json({ status: "gagal", pesan: error.message });
// //   }
// // };

// // // FUNGSI CEK VERSI APLIKASI
// // exports.checkVersion = async (req, res) => {
// //   try {
// //     res.status(200).json({
// //       latestVersion: "1.0.2",
// //       minVersion: "1.0.1",
// //       updateUrl: "https://link-ke-apk-baru-atau-playstore.com",
// //       message:
// //         "Ada pembaruan fitur baru untuk aplikasi Posyandu. Wajib update ya, Bu Kader!",
// //     });
// //   } catch (error) {
// //     console.error(error);
// //     res.status(500).json({ status: "gagal", pesan: error.message });
// //   }
// // };

// // const { PrismaClient } = require("@prisma/client");
// // const prisma = new PrismaClient();

// // // FUNGSI UNTUK SINKRONISASI DARI HP KE SERVER (PUSH)
// // exports.syncData = async (req, res) => {
// //   // TANGKAP wilayahKerja DARI HP KADER
// //   const { kartu_keluarga, warga, wilayahKerja } = req.body;

// //   if (!wilayahKerja) {
// //     return res
// //       .status(400)
// //       .json({ status: "gagal", pesan: "Wilayah kerja Kader wajib dikirim!" });
// //   }
// //   console.log(`\n=========================================`);
// //   console.log(`📥 MENERIMA SYNC DARI: ${wilayahKerja}`);
// //   console.log(
// //     `Jumlah KK diterima: ${kartu_keluarga ? kartu_keluarga.length : 0}`,
// //   );
// //   console.log(`Jumlah Warga diterima: ${warga ? warga.length : 0}`);
// //   console.log(`=========================================\n`);
// //   try {
// //     // 1. SINKRONISASI KARTU KELUARGA
// //     if (kartu_keluarga && kartu_keluarga.length > 0) {
// //       for (const kk of kartu_keluarga) {
// //         if (!w.KartuKeluarga?.connect?.nomorKK && w.is_deleted === 0) {
// //           console.log(`❌ DITOLAK (Tanpa KK): NIK ${w.nik} - Nama: ${w.nama}`);
// //           continue;
// //         }
// //         const { id, is_synced, is_deleted, ...kkDataLengkap } = kk;

// //         if (is_deleted === 1) {
// //           try {
// //             await prisma.kartuKeluarga.delete({
// //               where: { nomorKK: kkDataLengkap.nomorKK },
// //             });
// //           } catch (e) {
// //             // 🎥 CCTV 3: Lacak jika Prisma yang menolak (misal duplicate NIK dll)
// //             console.log(
// //               `⚠️ GAGAL PRISMA (Warga NIK ${wargaData.nik}): ${err.message}`,
// //             );
// //             continue;
// //           }
// //         } else {
// //           // 🔥 PENYARINGAN DATA KARTU KELUARGA (AGAR TIDAK ERROR PRISMA)
// //           const dataKKValid = {
// //             nomorKK: kkDataLengkap.nomorKK,
// //             kepalaKeluarga: kkDataLengkap.kepalaKeluarga,
// //             alamatLengkap: kkDataLengkap.alamatLengkap,
// //             nomorRT: kkDataLengkap.nomorRT,
// //             nomorRW: kkDataLengkap.nomorRW,
// //             dusun: kkDataLengkap.dusun,
// //             // Paksa kolom desa sesuai wilayah kerja kader
// //             desa: wilayahKerja,
// //             kecamatan: kkDataLengkap.kecamatan,
// //             latitude: kkDataLengkap.latitude,
// //             longitude: kkDataLengkap.longitude,
// //             diinputOleh: kkDataLengkap.diinputOleh,
// //           };

// //           try {
// //             await prisma.kartuKeluarga.upsert({
// //               where: { nomorKK: dataKKValid.nomorKK },
// //               update: dataKKValid,
// //               create: dataKKValid,
// //             });
// //           } catch (err) {
// //             console.log(
// //               `⚠️ Gagal simpan KK: ${dataKKValid.nomorKK}`,
// //               err.message,
// //             );
// //           }
// //         }
// //       }
// //     }

// //     // 2. SINKRONISASI DATA WARGA (SEKARANG TAHAN BANTING)
// //     if (warga && warga.length > 0) {
// //       for (const w of warga) {
// //         if (!w.KartuKeluarga?.connect?.nomorKK && w.is_deleted === 0) continue;

// //         const { id, kkId, is_synced, is_deleted, nomorKkRel, ...wargaData } = w;

// //         if (is_deleted === 1) {
// //           try {
// //             await prisma.warga.delete({ where: { nik: wargaData.nik } });
// //           } catch (e) {
// //             /* Abaikan jika sudah tidak ada di server */
// //           }
// //         } else {
// //           try {
// //             await prisma.warga.upsert({
// //               where: { nik: wargaData.nik },
// //               update: {
// //                 ...wargaData,
// //                 // Pastikan format relasi disuntikkan ke update jika perlu
// //                 KartuKeluarga: wargaData.KartuKeluarga,
// //               },
// //               create: wargaData, // wargaData dari HP sudah membawa KartuKeluarga: { connect: ... }
// //             });
// //           } catch (err) {
// //             // 🔥 JIKA GAGAL: CATAT ERROR TAPI LANJUT KE WARGA BERIKUTNYA!
// //             console.log(
// //               `⚠️ Warga NIK ${wargaData.nik} gagal sinkron: ${err.message}`,
// //             );
// //             continue; // Lanjut ke data selanjutnya
// //           }
// //         }
// //       }
// //     }

// //     res.status(200).json({
// //       status: "sukses",
// //       pesan: "Sinkronisasi Offline ke Online berhasil diproses!",
// //     });
// //   } catch (error) {
// //     console.error("ERROR FATAL SYNC:", error);
// //     res.status(500).json({ status: "gagal", pesan: error.message });
// //   }
// // };

// // // FUNGSI UNTUK MEMBERIKAN DATA KE HP (PULL)
// // exports.pullData = async (req, res) => {
// //   try {
// //     // TANGKAP wilayahKerja DARI HP KADER
// //     const { wilayahKerja } = req.body;

// //     if (!wilayahKerja) {
// //       return res.status(400).json({
// //         status: "gagal",
// //         pesan: "Wilayah kerja Kader tidak diketahui.",
// //       });
// //     }

// //     // 1. Ambil KK HANYA YANG BERADA DI DESA KADER TERSEBUT
// //     const kk = await prisma.kartuKeluarga.findMany({
// //       where: { desa: wilayahKerja },
// //     });

// //     // 2. Ambil Warga HANYA YANG KK-NYA BERADA DI DESA KADER TERSEBUT
// //     const warga = await prisma.warga.findMany({
// //       where: {
// //         KartuKeluarga: {
// //           desa: wilayahKerja,
// //         },
// //       },
// //     });

// //     res.status(200).json({
// //       status: "sukses",
// //       kartu_keluarga: kk,
// //       warga: warga,
// //     });
// //   } catch (error) {
// //     console.error(error);
// //     res.status(500).json({ status: "gagal", pesan: error.message });
// //   }
// // };

// // // FUNGSI CEK VERSI APLIKASI
// // exports.checkVersion = async (req, res) => {
// //   try {
// //     res.status(200).json({
// //       latestVersion: "1.0.2",
// //       minVersion: "1.0.1",
// //       updateUrl: "https://link-ke-apk-baru-atau-playstore.com",
// //       message:
// //         "Ada pembaruan fitur baru untuk aplikasi Posyandu. Wajib update ya, Bu Kader!",
// //     });
// //   } catch (error) {
// //     console.error(error);
// //     res.status(500).json({ status: "gagal", pesan: error.message });
// //   }
// // };

// // const { PrismaClient } = require("@prisma/client");
// // const prisma = new PrismaClient();

// // // FUNGSI UNTUK SINKRONISASI DARI HP KE SERVER (PUSH)
// // exports.syncData = async (req, res) => {
// //   // TANGKAP wilayahKerja DARI HP KADER
// //   const { kartu_keluarga, warga, wilayahKerja } = req.body;

// //   if (!wilayahKerja) {
// //     return res
// //       .status(400)
// //       .json({ status: "gagal", pesan: "Wilayah kerja Kader wajib dikirim!" });
// //   }

// //   console.log(`\n=========================================`);
// //   console.log(`📥 MENERIMA SYNC DARI: ${wilayahKerja}`);
// //   console.log(
// //     `Jumlah KK diterima: ${kartu_keluarga ? kartu_keluarga.length : 0}`,
// //   );
// //   console.log(`Jumlah Warga diterima: ${warga ? warga.length : 0}`);
// //   console.log(`=========================================\n`);

// //   try {
// //     // 1. SINKRONISASI KARTU KELUARGA
// //     if (kartu_keluarga && kartu_keluarga.length > 0) {
// //       for (const kk of kartu_keluarga) {
// //         const { id, is_synced, is_deleted, ...kkDataLengkap } = kk;

// //         if (is_deleted === 1) {
// //           try {
// //             await prisma.kartuKeluarga.delete({
// //               where: { nomorKK: kkDataLengkap.nomorKK },
// //             });
// //           } catch (e) {
// //             /* Abaikan jika sudah tidak ada di server */
// //           }
// //         } else {
// //           // 🔥 PENYARINGAN DATA KARTU KELUARGA (AGAR TIDAK ERROR PRISMA)
// //           const dataKKValid = {
// //             nomorKK: kkDataLengkap.nomorKK,
// //             kepalaKeluarga: kkDataLengkap.kepalaKeluarga,
// //             alamatLengkap: kkDataLengkap.alamatLengkap,
// //             nomorRT: kkDataLengkap.nomorRT,
// //             nomorRW: kkDataLengkap.nomorRW,
// //             dusun: kkDataLengkap.dusun,
// //             desa: wilayahKerja,
// //             kecamatan: kkDataLengkap.kecamatan,
// //             latitude: kkDataLengkap.latitude,
// //             longitude: kkDataLengkap.longitude,
// //             diinputOleh: kkDataLengkap.diinputOleh,
// //           };

// //           try {
// //             await prisma.kartuKeluarga.upsert({
// //               where: { nomorKK: dataKKValid.nomorKK },
// //               update: dataKKValid,
// //               create: dataKKValid,
// //             });
// //           } catch (err) {
// //             console.log(
// //               `⚠️ Gagal simpan KK: ${dataKKValid.nomorKK} - ${err.message}`,
// //             );
// //           }
// //         }
// //       }
// //     }

// //     // 2. SINKRONISASI DATA WARGA (SEKARANG TAHAN BANTING)
// //     if (warga && warga.length > 0) {
// //       for (const w of warga) {
// //         // 🎥 CCTV 2: Pengecekan 'w' yang BENAR ada di sini!
// //         if (!w.KartuKeluarga?.connect?.nomorKK && w.is_deleted === 0) {
// //           console.log(`❌ DITOLAK (Tanpa KK): NIK ${w.nik} - Nama: ${w.nama}`);
// //           continue;
// //         }

// //         const { id, kkId, is_synced, is_deleted, nomorKkRel, ...wargaData } = w;

// //         if (is_deleted === 1) {
// //           try {
// //             await prisma.warga.delete({ where: { nik: wargaData.nik } });
// //           } catch (e) {
// //             /* Abaikan jika sudah tidak ada di server */
// //           }
// //         } else {
// //           try {
// //             await prisma.warga.upsert({
// //               where: { nik: wargaData.nik },
// //               update: {
// //                 ...wargaData,
// //                 KartuKeluarga: wargaData.KartuKeluarga,
// //               },
// //               create: wargaData,
// //             });
// //           } catch (err) {
// //             // 🎥 CCTV 3: Lacak error warga
// //             console.log(
// //               `⚠️ Warga NIK ${wargaData.nik} gagal sinkron: ${err.message}`,
// //             );
// //             continue;
// //           }
// //         }
// //       }
// //     }

// //     res.status(200).json({
// //       status: "sukses",
// //       pesan: "Sinkronisasi Offline ke Online berhasil diproses!",
// //     });
// //   } catch (error) {
// //     console.error("ERROR FATAL SYNC:", error);
// //     res.status(500).json({ status: "gagal", pesan: error.message });
// //   }
// // };

// // // FUNGSI UNTUK MEMBERIKAN DATA KE HP (PULL)
// // exports.pullData = async (req, res) => {
// //   try {
// //     const { wilayahKerja } = req.body;

// //     if (!wilayahKerja) {
// //       return res.status(400).json({
// //         status: "gagal",
// //         pesan: "Wilayah kerja Kader tidak diketahui.",
// //       });
// //     }

// //     const kk = await prisma.kartuKeluarga.findMany({
// //       where: { desa: wilayahKerja },
// //     });

// //     const warga = await prisma.warga.findMany({
// //       where: {
// //         KartuKeluarga: {
// //           desa: wilayahKerja,
// //         },
// //       },
// //     });

// //     res.status(200).json({
// //       status: "sukses",
// //       kartu_keluarga: kk,
// //       warga: warga,
// //     });
// //   } catch (error) {
// //     console.error(error);
// //     res.status(500).json({ status: "gagal", pesan: error.message });
// //   }
// // };

// // // FUNGSI CEK VERSI APLIKASI
// // exports.checkVersion = async (req, res) => {
// //   try {
// //     res.status(200).json({
// //       latestVersion: "1.0.2",
// //       minVersion: "1.0.1",
// //       updateUrl: "https://link-ke-apk-baru-atau-playstore.com",
// //       message:
// //         "Ada pembaruan fitur baru untuk aplikasi Posyandu. Wajib update ya, Bu Kader!",
// //     });
// //   } catch (error) {
// //     console.error(error);
// //     res.status(500).json({ status: "gagal", pesan: error.message });
// //   }
// // };

// const { PrismaClient } = require("@prisma/client");
// const prisma = new PrismaClient();

// // ==============================================================
// // 🚀 FUNGSI UNTUK SINKRONISASI DARI HP KE SERVER (PUSH)
// // ==============================================================
// exports.syncData = async (req, res) => {
//   // TANGKAP wilayahKerja DARI HP KADER
//   const { kartu_keluarga, warga, wilayahKerja } = req.body;

//   try {
//     // 1. SINKRONISASI KARTU KELUARGA
//     if (kartu_keluarga && kartu_keluarga.length > 0) {
//       for (const kk of kartu_keluarga) {
//         const { id, is_synced, is_deleted, ...kkDataLengkap } = kk;

//         if (is_deleted === 1) {
//           try {
//             await prisma.kartuKeluarga.delete({
//               where: { nomorKK: kkDataLengkap.nomorKK },
//             });
//           } catch (e) {
//             /* Abaikan jika sudah tidak ada di server */
//           }
//         } else {
//           const dataKKValid = {
//             nomorKK: kkDataLengkap.nomorKK,
//             kepalaKeluarga: kkDataLengkap.kepalaKeluarga,
//             alamatLengkap: kkDataLengkap.alamatLengkap,
//             nomorRT: kkDataLengkap.nomorRT,
//             nomorRW: kkDataLengkap.nomorRW,
//             dusun: kkDataLengkap.dusun,
//             // 🔥 JIKA ADMIN (wilayahKerja kosong), gunakan data desa asli dari HP
//             desa: wilayahKerja ? wilayahKerja : kkDataLengkap.desa,
//             kecamatan: kkDataLengkap.kecamatan,
//             latitude: kkDataLengkap.latitude,
//             longitude: kkDataLengkap.longitude,
//             diinputOleh: kkDataLengkap.diinputOleh,
//           };

//           try {
//             await prisma.kartuKeluarga.upsert({
//               where: { nomorKK: dataKKValid.nomorKK },
//               update: dataKKValid,
//               create: dataKKValid,
//             });
//           } catch (err) {
//             console.log(
//               `⚠️ Gagal simpan KK: ${dataKKValid.nomorKK} - ${err.message}`,
//             );
//           }
//         }
//       }
//     }

//     // 2. SINKRONISASI DATA WARGA (SEKARANG TAHAN BANTING & PINTAR)
//     if (warga && warga.length > 0) {
//       for (const w of warga) {
//         // 1. Ekstrak data yang masuk dari HP
//         const {
//           id,
//           kkId,
//           is_synced,
//           is_deleted,
//           nomorKkRel,
//           KartuKeluarga,
//           ...wargaData
//         } = w;

//         // 🔥 2. TRIK JITU: Rakit relasi KK secara manual di backend!
//         // Mau HP kirim pakai aplikasi versi lama (nomorKkRel) atau versi baru (KartuKeluarga), backend siap terima!
//         let relasiKkKePrisma = undefined;

//         if (nomorKkRel) {
//           // Jika dari aplikasi lama
//           relasiKkKePrisma = { connect: { nomorKK: String(nomorKkRel) } };
//         } else if (KartuKeluarga?.connect?.nomorKK) {
//           // Jika dari aplikasi baru
//           relasiKkKePrisma = KartuKeluarga;
//         }

//         // 3. Jika setelah dirakit ternyata tetap tidak ada KK-nya, tolak dengan sopan
//         if (!relasiKkKePrisma && is_deleted === 0) {
//           console.log(
//             `❌ DITOLAK (Tanpa KK): NIK ${wargaData.nik} - Nama: ${wargaData.nama}`,
//           );
//           continue; // Lanjut ke data selanjutnya
//         }

//         if (is_deleted === 1) {
//           try {
//             await prisma.warga.delete({ where: { nik: wargaData.nik } });
//           } catch (e) {
//             /* Abaikan jika sudah tidak ada di server */
//           }
//         } else {
//           try {
//             await prisma.warga.upsert({
//               where: { nik: wargaData.nik },
//               update: {
//                 ...wargaData,
//                 KartuKeluarga: relasiKkKePrisma, // Masukkan relasi yang sudah dirakit
//               },
//               create: {
//                 ...wargaData,
//                 KartuKeluarga: relasiKkKePrisma, // Masukkan relasi yang sudah dirakit
//               },
//             });
//           } catch (err) {
//             // 🎥 CCTV 3: Lacak error Prisma
//             console.log(
//               `⚠️ Warga NIK ${wargaData.nik} gagal sinkron: ${err.message}`,
//             );
//             continue;
//           }
//         }
//       }
//     }

//     res.status(200).json({
//       status: "sukses",
//       pesan: "Sinkronisasi Offline ke Online berhasil diproses!",
//     });
//   } catch (error) {
//     console.error("ERROR FATAL SYNC:", error);
//     res.status(500).json({ status: "gagal", pesan: error.message });
//   }
// };

// // ==============================================================
// // 📥 FUNGSI UNTUK MEMBERIKAN DATA KE HP (PULL)
// // ==============================================================
// // exports.pullData = async (req, res) => {
// //   try {
// //     const { wilayahKerja } = req.body;

// //     if (!wilayahKerja) {
// //       return res.status(400).json({
// //         status: "gagal",
// //         pesan: "Wilayah kerja Kader tidak diketahui.",
// //       });
// //     }

// //     const kk = await prisma.kartuKeluarga.findMany({
// //       where: { desa: wilayahKerja },
// //     });

// //     const warga = await prisma.warga.findMany({
// //       where: {
// //         KartuKeluarga: {
// //           desa: wilayahKerja,
// //         },
// //       },
// //     });

// //     res.status(200).json({
// //       status: "sukses",
// //       kartu_keluarga: kk,
// //       warga: warga,
// //     });
// //   } catch (error) {
// //     console.error(error);
// //     res.status(500).json({ status: "gagal", pesan: error.message });
// //   }
// // };
// // ==============================================================
// // 📥 FUNGSI UNTUK MEMBERIKAN DATA KE HP (PULL)
// // ==============================================================
// exports.pullData = async (req, res) => {
//   try {
//     const { wilayahKerja } = req.body;

//     const filterKK = wilayahKerja ? { desa: wilayahKerja } : {};
//     const filterWarga = wilayahKerja
//       ? { KartuKeluarga: { desa: wilayahKerja } }
//       : {};

//     const kk = await prisma.kartuKeluarga.findMany({
//       where: filterKK,
//       include: {
//         DataKeluarga: true,
//       },
//     });

//     const warga = await prisma.warga.findMany({
//       where: filterWarga,
//     });

//     res.status(200).json({
//       status: "sukses",
//       kartu_keluarga: kk,
//       warga: warga,
//     });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ status: "gagal", pesan: error.message });
//   }
// };

// // ==============================================================
// // 📱 FUNGSI CEK VERSI APLIKASI
// // ==============================================================
// exports.checkVersion = async (req, res) => {
//   try {
//     res.status(200).json({
//       latestVersion: "1.0.2",
//       minVersion: "1.0.1",
//       updateUrl: "https://link-ke-apk-baru-atau-playstore.com",
//       message:
//         "Ada pembaruan fitur baru untuk aplikasi Posyandu. Wajib update ya, Bu Kader!",
//     });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ status: "gagal", pesan: error.message });
//   }
// };

const prisma = require("../prismaClient");

const numFloat = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : null;
};
const numInt = (v) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : null;
};

// ==============================================================
// PUSH: SINKRONISASI DARI HP KE SERVER
// ==============================================================
exports.syncData = async (req, res) => {
  const {
    wilayahKerja,
    kartu_keluarga = [],
    data_keluarga = [],
    warga = [],
    pemeriksaan_balita = [],
    pemeriksaan_bumil = [],
    pemeriksaan_remaja = [],
    pemeriksaan_usia_produktif = [],
    pemeriksaan_lansia = [],
    kunjungan = [],
  } = req.body;

  try {
    // 1. KARTU KELUARGA
    for (const kk of kartu_keluarga) {
      if (!kk.nomorKK) continue;
      if (kk.is_deleted === 1) {
        try {
          await prisma.kartuKeluarga.delete({
            where: { nomorKK: String(kk.nomorKK) },
          });
        } catch {}
        continue;
      }

      const dataKKValid = {
        nomorKK: String(kk.nomorKK),
        kepalaKeluarga: kk.kepalaKeluarga || "",
        alamatLengkap: kk.alamatLengkap || null,
        nomorRT: kk.nomorRT || null,
        nomorRW: kk.nomorRW || null,
        dusun: kk.dusun || null,
        desa: wilayahKerja ? wilayahKerja : kk.desa || null,
        kecamatan: kk.kecamatan || "Laeya",
        latitude: kk.latitude ? String(kk.latitude) : null,
        longitude: kk.longitude ? String(kk.longitude) : null,
        diinputOleh: kk.diinputOleh || null,
      };

      try {
        await prisma.kartuKeluarga.upsert({
          where: { nomorKK: dataKKValid.nomorKK },
          update: dataKKValid,
          create: dataKKValid,
        });
      } catch (err) {
        console.log(
          `⚠️ Gagal simpan KK ${dataKKValid.nomorKK}: ${err.message}`,
        );
      }
    }

    // 2. DATA KELUARGA (KUESIONER LINGKUNGAN OFFLINE)
    for (const dk of data_keluarga) {
      if (!dk.nomorKkRel) continue;
      const dataDKValid = {
        namaKepalaKeluarga: dk.namaKepalaKeluarga || null,
        desa: wilayahKerja ? wilayahKerja : dk.desa || null,
        jmlTotal: Number(dk.jmlTotal) || 0,
        jmlLansia: Number(dk.jmlLansia) || 0,
        jmlDewasa: Number(dk.jmlDewasa) || 0,
        jmlRemaja: Number(dk.jmlRemaja) || 0,
        jmlBalita: Number(dk.jmlBalita) || 0,
        jmlBayi: Number(dk.jmlBayi) || 0,
        jmlNifas: Number(dk.jmlNifas) || 0,
        jmlBumil: Number(dk.jmlBumil) || 0,
        punyaJKN: dk.punyaJKN || null,
        airBersih: dk.airBersih || null,
        airTerlindung: dk.airTerlindung || null,
        punyaJamban: dk.punyaJamban || null,
        jambanSaniter: dk.jambanSaniter || null,
        ventilasiCukup: dk.ventilasiCukup || null,
        gangguanJiwa: dk.gangguanJiwa || null,
        penyakitTBC: dk.penyakitTBC || "Tidak",
        penyakitHipertensi: dk.penyakitHipertensi || "Tidak",
        penyakitDM: dk.penyakitDM || "Tidak",
        diinputOleh: dk.diinputOleh || null,
      };

      try {
        await prisma.dataKeluarga.upsert({
          where: { nomorKkRel: String(dk.nomorKkRel) },
          update: dataDKValid,
          create: { nomorKkRel: String(dk.nomorKkRel), ...dataDKValid },
        });
      } catch (err) {
        console.log(
          `⚠️ Gagal simpan DataKeluarga ${dk.nomorKkRel}: ${err.message}`,
        );
      }
    }

    // 3. WARGA
    for (const w of warga) {
      if (!w.nik) continue;

      if (w.is_deleted === 1) {
        try {
          await prisma.warga.delete({ where: { nik: String(w.nik) } });
        } catch {}
        continue;
      }

      const nomorKk = w.nomorKkRel || w.KartuKeluarga?.connect?.nomorKK;
      if (!nomorKk) continue;

      const wargaValid = {
        nomorRekamMedis: w.nomorRekamMedis || null,
        nama: w.nama || "",
        tanggalLahir: w.tanggalLahir || null,
        jenisKelamin: w.jenisKelamin || null,
        golonganDarah: w.golonganDarah || null,
        statusKeluarga: w.statusKeluarga || null,
        pekerjaan: w.pekerjaan || null,
        pendidikan: w.pendidikan || null,
        noHp: w.noHp || null,
        statusPernikahan: w.statusPernikahan || null,
        statusKehamilan: w.statusKehamilan || "TIDAK_HAMIL",
        noBPJS: w.noBPJS || null,
        alergi: w.alergi || null,
        riwayatPenyakit: w.riwayatPenyakit || null,
        disabilitas: w.disabilitas || null,
        catatanKhusus: w.catatanKhusus || null,
        diinputOleh: w.diinputOleh || null,
        KartuKeluarga: { connect: { nomorKK: String(nomorKk) } },
      };

      try {
        await prisma.warga.upsert({
          where: { nik: String(w.nik) },
          update: wargaValid,
          create: { nik: String(w.nik), ...wargaValid },
        });
      } catch (err) {
        console.log(`⚠️ Gagal simpan Warga ${w.nik}: ${err.message}`);
      }
    }

    // 4. PEMERIKSAAN BALITA
    for (const b of pemeriksaan_balita) {
      if (!b.clientSyncId || !b.nikWarga) continue;
      let detail = {};
      try {
        detail = b.dataLengkap ? JSON.parse(b.dataLengkap) : {};
      } catch {}
      const jmlTbc = [
        detail.gejalaTbcBatuk,
        detail.gejalaTbcDemam,
        detail.gejalaTbcBBNonIncr,
        detail.gejalaTbcKontak,
      ].filter(Boolean).length;

      const dataValid = {
        nikWarga: String(b.nikWarga),
        tglKunjungan: b.tglKunjungan || "",
        beratBadan: numFloat(b.beratBadan),
        tinggiBadan: numFloat(b.tinggiBadan),
        lingkarKepala: numFloat(b.lingkarKepala),
        lila: numFloat(detail.lila),
        gejalaTbc: jmlTbc,
        isDirujuk: detail.isDirujuk ? 1 : 0,
        lokasiRujukan: detail.lokasiRujukan || null,
        dataLengkap: b.dataLengkap || null,
        diinputOleh: b.diinputOleh || null,
      };
      try {
        await prisma.pemeriksaanBalita.upsert({
          where: { clientSyncId: b.clientSyncId },
          update: dataValid,
          create: { clientSyncId: b.clientSyncId, ...dataValid },
        });
      } catch (err) {
        console.log(`⚠️ Gagal sync Balita ${b.clientSyncId}: ${err.message}`);
      }
    }

    // 5. PEMERIKSAAN BUMIL
    for (const bm of pemeriksaan_bumil) {
      if (!bm.clientSyncId || !bm.nikWarga) continue;
      const dataValid = {
        nikWarga: String(bm.nikWarga),
        tglPeriksa: bm.tglPeriksa || "",
        usiaKehamilan: numInt(bm.usiaKehamilan),
        beratBadan: numFloat(bm.beratBadan),
        tekananSistolik: numInt(bm.tekananSistolik),
        tekananDiastolik: numInt(bm.tekananDiastolik),
        lila: numFloat(bm.lila),
        tinggiFundus: numFloat(bm.tinggiFundus),
        denyutJantungJanin: numInt(bm.denyutJantungJanin),
        presentasiJanin: bm.presentasiJanin || null,
        statusAnemia: bm.statusAnemia || "Normal",
        catatanKhusus: bm.catatanKhusus || null,
        diinputOleh: bm.diinputOleh || null,
      };
      try {
        await prisma.pemeriksaanBumil.upsert({
          where: { clientSyncId: bm.clientSyncId },
          update: dataValid,
          create: { clientSyncId: bm.clientSyncId, ...dataValid },
        });
      } catch (err) {
        console.log(`⚠️ Gagal sync Bumil ${bm.clientSyncId}: ${err.message}`);
      }
    }

    // 6. PEMERIKSAAN REMAJA
    for (const r of pemeriksaan_remaja) {
      if (!r.clientSyncId || !r.nikWarga) continue;
      const dataValid = {
        nikWarga: String(r.nikWarga),
        tglPeriksa: r.tglPeriksa || "",
        beratBadan: numFloat(r.beratBadan),
        tinggiBadan: numFloat(r.tinggiBadan),
        imt: numFloat(r.imt),
        imtKategori: r.imtKategori || null,
        lingkarPerut: numFloat(r.lingkarPerut),
        lila: numFloat(r.lila),
        tekananSistolik: numInt(r.tekananSistolik),
        tekananDiastolik: numInt(r.tekananDiastolik),
        gulaDarah: numFloat(r.gulaDarah),
        kadarHb: numFloat(r.kadarHb),
        skriningAnemia: r.skriningAnemia || "Normal",
        statusMerokok: r.statusMerokok || "Tidak",
        aktifitasFisik: r.aktifitasFisik || null,
        konsumsiBuahSayur: r.konsumsiBuahSayur || null,
        tbcBatuk: r.tbcBatuk ? 1 : 0,
        tbcDemam: r.tbcDemam ? 1 : 0,
        tbcBbTurun: r.tbcBbTurun ? 1 : 0,
        tbcKontak: r.tbcKontak ? 1 : 0,
        hHome: r.hHome ? 1 : 0,
        hEducation: r.hEducation ? 1 : 0,
        hEating: r.hEating ? 1 : 0,
        hActivity: r.hActivity ? 1 : 0,
        hDrugs: r.hDrugs ? 1 : 0,
        hSexuality: r.hSexuality ? 1 : 0,
        hSelfImage: r.hSelfImage ? 1 : 0,
        hSafety: r.hSafety ? 1 : 0,
        edukasi: r.edukasi || null,
        rujuk: r.rujuk ? 1 : 0,
        catatanKhusus: r.catatanKhusus || null,
        diinputOleh: r.diinputOleh || null,
      };
      try {
        await prisma.pemeriksaanRemaja.upsert({
          where: { clientSyncId: r.clientSyncId },
          update: dataValid,
          create: { clientSyncId: r.clientSyncId, ...dataValid },
        });
      } catch (err) {
        console.log(`⚠️ Gagal sync Remaja ${r.clientSyncId}: ${err.message}`);
      }
    }

    // 7. PEMERIKSAAN USIA PRODUKTIF
    for (const p of pemeriksaan_usia_produktif) {
      if (!p.clientSyncId || !p.nikWarga) continue;
      const detailObj = {
        pumaNapas: p.pumaNapas || 0,
        pumaDahak: p.pumaDahak || 0,
        pumaBatuk: p.pumaBatuk || 0,
        pumaSpirometri: p.pumaSpirometri || 0,
      };
      for (let i = 1; i <= 20; i++) detailObj[`jiwa${i}`] = p[`jiwa${i}`] || 0;

      const dataValid = {
        nikWarga: String(p.nikWarga),
        tglPeriksa: p.tglPeriksa || "",
        beratBadan: numFloat(p.beratBadan),
        tinggiBadan: numFloat(p.tinggiBadan),
        imt: numFloat(p.imt),
        imtKategori: p.imtKategori || null,
        tekananSistolik: numInt(p.tekananSistolik),
        tekananDiastolik: numInt(p.tekananDiastolik),
        lingkarPerut: numFloat(p.lingkarPerut),
        gulaDarah: numFloat(p.gulaDarah),
        kolesterol: numFloat(p.kolesterol),
        asamUrat: numFloat(p.asamUrat),
        mataKanan: p.mataKanan || "Normal",
        mataKiri: p.mataKiri || "Normal",
        telingaKanan: p.telingaKanan || "Normal",
        telingaKiri: p.telingaKiri || "Normal",
        pumaRokok: numInt(p.pumaRokok) || 0,
        skorPuma: numInt(p.skorPuma) || 0,
        tbcBatuk: p.tbcBatuk ? 1 : 0,
        tbcDemam: p.tbcDemam ? 1 : 0,
        tbcBbTurun: p.tbcBbTurun ? 1 : 0,
        tbcKontak: p.tbcKontak ? 1 : 0,
        alatKontrasepsi: p.alatKontrasepsi ? 1 : 0,
        statusMerokok: p.statusMerokok || "Tidak",
        aktifitasFisik: p.aktifitasFisik || null,
        konsumsiBuahSayur: p.konsumsiBuahSayur || null,
        skorJiwa: numInt(p.skorJiwa) || 0,
        detailSkrining: JSON.stringify(detailObj),
        edukasi: p.edukasi || null,
        rujuk: p.rujuk ? 1 : 0,
        catatanKhusus: p.catatanKhusus || null,
        diinputOleh: p.diinputOleh || null,
      };
      try {
        await prisma.pemeriksaanUsiaProduktif.upsert({
          where: { clientSyncId: p.clientSyncId },
          update: dataValid,
          create: { clientSyncId: p.clientSyncId, ...dataValid },
        });
      } catch (err) {
        console.log(
          `⚠️ Gagal sync Produktif ${p.clientSyncId}: ${err.message}`,
        );
      }
    }

    // 8. PEMERIKSAAN LANSIA
    for (const l of pemeriksaan_lansia) {
      if (!l.clientSyncId || !l.nikWarga) continue;
      const detailObj = {};
      for (let i = 1; i <= 10; i++) detailObj[`aks${i}`] = l[`aks${i}`] || 0;
      for (let i = 1; i <= 11; i++)
        detailObj[`skilas${i}`] = l[`skilas${i}`] || 0;
      for (let i = 1; i <= 20; i++) detailObj[`jiwa${i}`] = l[`jiwa${i}`] || 0;

      const dataValid = {
        nikWarga: String(l.nikWarga),
        tglPeriksa: l.tglPeriksa || "",
        beratBadan: numFloat(l.beratBadan),
        tinggiBadan: numFloat(l.tinggiBadan),
        imt: numFloat(l.imt),
        imtKategori: l.imtKategori || null,
        tekananSistolik: numInt(l.tekananSistolik),
        tekananDiastolik: numInt(l.tekananDiastolik),
        lingkarPerut: numFloat(l.lingkarPerut),
        gulaDarah: numFloat(l.gulaDarah),
        kolesterol: numFloat(l.kolesterol),
        asamUrat: numFloat(l.asamUrat),
        statusMerokok: l.statusMerokok || "Tidak",
        aktifitasFisik: l.aktifitasFisik || null,
        konsumsiBuahSayur: l.konsumsiBuahSayur || null,
        skorAks: numInt(l.skorAks) || 0,
        kategoriAks: l.kategoriAks || null,
        jumlahSkilas: numInt(l.jumlahSkilas) || 0,
        skorJiwa: numInt(l.skorJiwa) || 0,
        detailSkrining: JSON.stringify(detailObj),
        edukasi: l.edukasi || null,
        rujuk: l.rujuk ? 1 : 0,
        catatanKhusus: l.catatanKhusus || null,
        diinputOleh: l.diinputOleh || null,
      };
      try {
        await prisma.pemeriksaanLansia.upsert({
          where: { clientSyncId: l.clientSyncId },
          update: dataValid,
          create: { clientSyncId: l.clientSyncId, ...dataValid },
        });
      } catch (err) {
        console.log(`⚠️ Gagal sync Lansia ${l.clientSyncId}: ${err.message}`);
      }
    }

    // 9. KUNJUNGAN UMUM (FormSiklusHidup)
    for (const k of kunjungan) {
      if (!k.clientSyncId || !k.nikWarga) continue;
      const dataValid = {
        nikWarga: String(k.nikWarga),
        tanggal: k.tanggal || "",
        kategoriSiklus: k.kategoriSiklus || null,
        beratBadan: numFloat(k.beratBadan),
        tinggiBadan: numFloat(k.tinggiBadan),
        imt: numFloat(k.imt),
        imtKategori: k.imtKategori || null,
        tensiSistolik: numInt(k.tensiSistolik),
        tensiDiastolik: numInt(k.tensiDiastolik),
        tensiKategori: k.tensiKategori || null,
        lingkarKepala: numFloat(k.lingkarKepala),
        usiaKehamilanBulan: numInt(k.usiaKehamilanBulan),
        lingkarLenganAtas: numFloat(k.lingkarLenganAtas),
        lingkarPerut: numFloat(k.lingkarPerut),
        gulaDarah: numFloat(k.gulaDarah),
        kolesterol: numFloat(k.kolesterol),
        asamUrat: numFloat(k.asamUrat),
        skriningAnemia: k.skriningAnemia || null,
        skriningGeriatri: k.skriningGeriatri || null,
        catatan: k.catatan || null,
        diinputOleh: k.diinputOleh || null,
      };
      try {
        await prisma.kunjungan.upsert({
          where: { clientSyncId: k.clientSyncId },
          update: dataValid,
          create: { clientSyncId: k.clientSyncId, ...dataValid },
        });
      } catch (err) {
        console.log(
          `⚠️ Gagal sync Kunjungan ${k.clientSyncId}: ${err.message}`,
        );
      }
    }

    res.status(200).json({
      status: "sukses",
      pesan: "Sinkronisasi Offline ke Online berhasil diproses!",
    });
  } catch (error) {
    console.error("ERROR FATAL SYNC:", error);
    res.status(500).json({ status: "gagal", pesan: error.message });
  }
};

// ==============================================================
// PULL: TARIK DATA TERBARU DARI SERVER KE HP
// ==============================================================
exports.pullData = async (req, res) => {
  try {
    const { wilayahKerja } = req.body || {};

    const filterKK = wilayahKerja ? { desa: wilayahKerja } : {};
    const filterWarga = wilayahKerja
      ? { KartuKeluarga: { desa: wilayahKerja } }
      : {};
    const filterPeriksa = wilayahKerja
      ? { Warga: { KartuKeluarga: { desa: wilayahKerja } } }
      : {};

    const [
      kk,
      warga,
      pemeriksaan_balita,
      pemeriksaan_bumil,
      pemeriksaan_remaja,
      pemeriksaan_usia_produktif,
      pemeriksaan_lansia,
      kunjungan,
    ] = await Promise.all([
      prisma.kartuKeluarga.findMany({
        where: filterKK,
        include: { DataKeluarga: true },
      }),
      prisma.warga.findMany({ where: filterWarga }),
      prisma.pemeriksaanBalita.findMany({ where: filterPeriksa }),
      prisma.pemeriksaanBumil.findMany({ where: filterPeriksa }),
      prisma.pemeriksaanRemaja.findMany({ where: filterPeriksa }),
      prisma.pemeriksaanUsiaProduktif.findMany({ where: filterPeriksa }),
      prisma.pemeriksaanLansia.findMany({ where: filterPeriksa }),
      prisma.kunjungan.findMany({ where: filterPeriksa }),
    ]);

    res.status(200).json({
      status: "sukses",
      kartu_keluarga: kk,
      warga,
      pemeriksaan_balita,
      pemeriksaan_bumil,
      pemeriksaan_remaja,
      pemeriksaan_usia_produktif,
      pemeriksaan_lansia,
      kunjungan,
    });
  } catch (error) {
    console.error("ERROR PULL:", error);
    res.status(500).json({ status: "gagal", pesan: error.message });
  }
};

// ==============================================================
// CEK VERSI APLIKASI
// ==============================================================
exports.checkVersion = async (req, res) => {
  try {
    res.status(200).json({
      latestVersion: "1.0.2",
      minVersion: "1.0.1",
      updateUrl: "https://link-ke-apk-baru-atau-playstore.com",
      message:
        "Ada pembaruan fitur baru untuk aplikasi Posyandu. Wajib update ya, Bu Kader!",
    });
  } catch (error) {
    res.status(500).json({ status: "gagal", pesan: error.message });
  }
};
