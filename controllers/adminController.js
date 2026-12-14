const prisma = require("../prismaClient");

exports.getAllDataForAdmin = async (req, res) => {
  try {
    const { desa } = req.query;

    const filterKondisi = {};
    if (desa) {
      filterKondisi.KartuKeluarga = {
        desa: { contains: desa, mode: "insensitive" },
      };
    }

    const semuaWarga = await prisma.warga.findMany({
      where: filterKondisi,
      include: { KartuKeluarga: true },
      orderBy: { createdAt: "desc" },
    });

    const dataRapi = semuaWarga.map((w) => ({
      id_warga: w.id,
      nik: w.nik,
      nama_lengkap: w.nama,
      tanggal_lahir: w.tanggalLahir || "-",
      jenis_kelamin: w.jenisKelamin || "-",
      status_keluarga: w.statusKeluarga || "-",
      status_kehamilan: w.statusKehamilan || "TIDAK_HAMIL",
      riwayat_penyakit: w.riwayatPenyakit || "TIDAK_ADA",
      no_bpjs: w.noBPJS || "-",
      no_hp: w.noHp || "-",
      nomor_kk: w.KartuKeluarga?.nomorKK || "Tidak Ada KK",
      kepala_keluarga: w.KartuKeluarga?.kepalaKeluarga || "-",
      desa: w.KartuKeluarga?.desa || "Tanpa Desa",
      dusun: w.KartuKeluarga?.dusun || "-",
      rt_rw: `${w.KartuKeluarga?.nomorRT || "-"}/${w.KartuKeluarga?.nomorRW || "-"}`,
      kader_penginput: w.diinputOleh || "Anonim",
      tanggal_input: w.createdAt,
    }));

    res.status(200).json({
      status: "sukses",
      total_data: dataRapi.length,
      data: dataRapi,
    });
  } catch (error) {
    console.error("Gagal tarik data admin:", error);
    res.status(500).json({ status: "gagal", pesan: error.message });
  }
};
