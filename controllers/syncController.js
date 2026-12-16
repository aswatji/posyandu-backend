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
    sesi_posyandu = [],
    pelayanan_posyandu = [],
    penyuluhan_kelompok = [],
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
        stbmCtps: dk.stbmCtps || null,
        stbmPammRt: dk.stbmPammRt || null,
        stbmSampah: dk.stbmSampah || null,
        stbmLimbah: dk.stbmLimbah || null,
        bebasJentik: dk.bebasJentik || null,
        skorStbm: numInt(dk.skorStbm) ?? 0,
        stbmLengkap: dk.stbmLengkap || "Tidak",
        phbsPersalinanNakes: dk.phbsPersalinanNakes || null,
        phbsAsiEksklusif: dk.phbsAsiEksklusif || null,
        phbsTimbangBalita: dk.phbsTimbangBalita || null,
        phbsBuahSayur: dk.phbsBuahSayur || null,
        phbsAktivitasFisik: dk.phbsAktivitasFisik || null,
        phbsTidakMerokok: dk.phbsTidakMerokok || null,
        skorPhbs: numInt(dk.skorPhbs) ?? 0,
        totalIndikatorPhbs: numInt(dk.totalIndikatorPhbs) ?? 7,
        statusPhbs: dk.statusPhbs || "Belum PHBS",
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
        isAsiEksklusif: detail.isAsiEksklusif ? 1 : 0,
        isMpasiSesuai: detail.isMpasiSesuai ? 1 : 0,
        imunisasiDiberikan: detail.imunisasiDiberikan || null,
        isVitaminA: detail.isVitaminA ? 1 : 0,
        isObatCacing: detail.isObatCacing ? 1 : 0,
        isMtPanganLokal: detail.isMtPanganLokal ? 1 : 0,
        porsiMtPangan: detail.porsiMtPangan || null,
        isDapatKonseling: detail.isDapatKonseling ? 1 : 0,
        persenProteinHewani: detail.persenProteinHewani
          ? String(detail.persenProteinHewani)
          : null,
        gejalaSakit: detail.gejalaSakit || null,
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
        riwayatHipertensi: bm.riwayatHipertensi || "Tidak",
        riwayatHipertensiKeluarga: bm.riwayatHipertensiKeluarga || "Tidak",
        minumObatHipertensi: bm.minumObatHipertensi || "Tidak Perlu",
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
        riwayatHipertensi: r.riwayatHipertensi || "Tidak",
        riwayatHipertensiKeluarga: r.riwayatHipertensiKeluarga || "Tidak",
        minumObatHipertensi: r.minumObatHipertensi || "Tidak Perlu",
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
        riwayatHipertensi: p.riwayatHipertensi || "Tidak",
        riwayatHipertensiKeluarga: p.riwayatHipertensiKeluarga || "Tidak",
        minumObatHipertensi: p.minumObatHipertensi || "Tidak Perlu",
        riwayatDm: p.riwayatDm || "Tidak",
        minumObatDm: p.minumObatDm || "Tidak Perlu",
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
        riwayatHipertensi: l.riwayatHipertensi || "Tidak",
        riwayatHipertensiKeluarga: l.riwayatHipertensiKeluarga || "Tidak",
        minumObatHipertensi: l.minumObatHipertensi || "Tidak Perlu",
        riwayatDm: l.riwayatDm || "Tidak",
        minumObatDm: l.minumObatDm || "Tidak Perlu",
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

    // 10. SESI POSYANDU ILP
    for (const s of sesi_posyandu) {
      if (!s.clientSyncId) continue;
      if (s.is_deleted === 1) {
        try {
          await prisma.sesiPosyandu.delete({
            where: { clientSyncId: String(s.clientSyncId) },
          });
        } catch {}
        continue;
      }
      if (!s.namaPosyandu) continue;
      const dataValid = {
        tanggal: s.tanggal || "",
        namaPosyandu: s.namaPosyandu,
        desa: wilayahKerja ? wilayahKerja : s.desa || null,
        dusun: s.dusun || null,
        kaderPelaksana: s.kaderPelaksana || null,
        statusSesi: s.statusSesi || "AKTIF",
        catatan: s.catatan || null,
        diinputOleh: s.diinputOleh || null,
      };
      try {
        await prisma.sesiPosyandu.upsert({
          where: { clientSyncId: s.clientSyncId },
          update: dataValid,
          create: { clientSyncId: s.clientSyncId, ...dataValid },
        });
      } catch (err) {
        console.log(
          `⚠️ Gagal sync SesiPosyandu ${s.clientSyncId}: ${err.message}`,
        );
      }
    }

    // 11. PELAYANAN 5 LANGKAH POSYANDU ILP
    for (const p of pelayanan_posyandu) {
      if (!p.clientSyncId || !p.sesiSyncId || !p.nikWarga) continue;
      const dataValid = {
        sesiSyncId: String(p.sesiSyncId),
        nikWarga: String(p.nikWarga),
        tanggal: p.tanggal || "",
        siklusHidup: p.siklusHidup || "USIA_PRODUKTIF",
        langkahSelesai: numInt(p.langkahSelesai) || 1,
        statusSelesai: p.statusSelesai ? 1 : 0,
        beratBadan: numFloat(p.beratBadan),
        tinggiBadan: numFloat(p.tinggiBadan),
        imt: numFloat(p.imt),
        imtKategori: p.imtKategori || null,
        lingkarKepala: numFloat(p.lingkarKepala),
        lila: numFloat(p.lila),
        lingkarPerut: numFloat(p.lingkarPerut),
        usiaKehamilan: numInt(p.usiaKehamilan),
        tekananSistolik: numInt(p.tekananSistolik),
        tekananDiastolik: numInt(p.tekananDiastolik),
        gulaDarah: numFloat(p.gulaDarah),
        kolesterol: numFloat(p.kolesterol),
        asamUrat: numFloat(p.asamUrat),
        kadarHb: numFloat(p.kadarHb),
        gejalaTbc: numInt(p.gejalaTbc) || 0,
        hasilSkrining: p.hasilSkrining || null,
        layananDiberikan: p.layananDiberikan || null,
        rujuk: p.rujuk ? 1 : 0,
        tujuanRujukan: p.tujuanRujukan || null,
        topikEdukasi: p.topikEdukasi || null,
        catatan: p.catatan || null,
        diinputOleh: p.diinputOleh || null,
      };
      try {
        await prisma.pelayananPosyandu.upsert({
          where: { clientSyncId: p.clientSyncId },
          update: dataValid,
          create: { clientSyncId: p.clientSyncId, ...dataValid },
        });
      } catch (err) {
        console.log(
          `⚠️ Gagal sync PelayananPosyandu ${p.clientSyncId}: ${err.message}`,
        );
      }
    }

    // 12. PENYULUHAN KELOMPOK POSYANDU (LANGKAH 5)
    for (const pk of penyuluhan_kelompok) {
      if (!pk.clientSyncId || !pk.sesiSyncId || !pk.topik) continue;
      const dataValid = {
        sesiSyncId: String(pk.sesiSyncId),
        tanggal: pk.tanggal || "",
        topik: pk.topik,
        sasaran: pk.sasaran || null,
        pemateri: pk.pemateri || null,
        jumlahPeserta: numInt(pk.jumlahPeserta) || 0,
        mediaEdukasi: pk.mediaEdukasi || null,
        catatan: pk.catatan || null,
        diinputOleh: pk.diinputOleh || null,
      };
      try {
        await prisma.penyuluhanKelompok.upsert({
          where: { clientSyncId: pk.clientSyncId },
          update: dataValid,
          create: { clientSyncId: pk.clientSyncId, ...dataValid },
        });
      } catch (err) {
        console.log(
          `⚠️ Gagal sync PenyuluhanKelompok ${pk.clientSyncId}: ${err.message}`,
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
    const filterSesi = wilayahKerja ? { desa: wilayahKerja } : {};
    const filterSesiRel = wilayahKerja
      ? { SesiPosyandu: { desa: wilayahKerja } }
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
      sesi_posyandu,
      pelayanan_posyandu,
      penyuluhan_kelompok,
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
      prisma.sesiPosyandu.findMany({ where: filterSesi }),
      prisma.pelayananPosyandu.findMany({ where: filterSesiRel }),
      prisma.penyuluhanKelompok.findMany({ where: filterSesiRel }),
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
      sesi_posyandu,
      pelayanan_posyandu,
      penyuluhan_kelompok,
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
