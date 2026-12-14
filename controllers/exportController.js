const { google } = require("googleapis");
const { Prisma } = require("@prisma/client");
const prisma = require("../prismaClient");

exports.exportKeSpreadsheetFullOtomatis = async (req, res) => {
  try {
    let authOptions = {
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    };
    if (process.env.GOOGLE_CREDENTIALS) {
      authOptions.credentials = JSON.parse(process.env.GOOGLE_CREDENTIALS);
    } else {
      authOptions.keyFile = "sheetgoogle.json";
    }

    const auth = new google.auth.GoogleAuth(authOptions);
    const client = await auth.getClient();
    const sheets = google.sheets({ version: "v4", auth: client });
    const SPREADSHEET_ID =
      process.env.SPREADSHEET_ID ||
      "1xzsDoZVkFXqYQPJs6qSpPqhkLGq6sUkAjznzb-QW3fw";

    const semuaTabel = Prisma.dmmf.datamodel.models;
    const tabelYangDiekspor = [
      "KartuKeluarga",
      "Warga",
      "User",
      "DataKeluarga",
      "PemeriksaanBalita",
      "PemeriksaanBumil",
      "PemeriksaanRemaja",
      "PemeriksaanUsiaProduktif",
      "PemeriksaanLansia",
      "Kunjungan",
      "SesiPosyandu",
      "PelayananPosyandu",
      "PenyuluhanKelompok",
    ];

    const tabelPemeriksaan = [
      "PemeriksaanBalita",
      "PemeriksaanBumil",
      "PemeriksaanRemaja",
      "PemeriksaanUsiaProduktif",
      "PemeriksaanLansia",
      "Kunjungan",
    ];

    const kolomBlacklist = [
      "password",
      "foto",
      "avatar",
      "image",
      "file",
      "token",
      "fotoprofil",
      "clientsyncid",
      "sesisyncid",
      "datalengkap",
      "detailskrining",
    ];

    const kolomAngkaTeks = [
      "nomorkk",
      "nomorkkrel",
      "nik",
      "nikwarga",
      "nohp",
      "nobpjs",
      "nomortelepon",
    ];

    const infoSpreadsheet = await sheets.spreadsheets.get({
      spreadsheetId: SPREADSHEET_ID,
    });
    const sheetYangSudahAda = infoSpreadsheet.data.sheets.map((s) =>
      s.properties.title.toLowerCase().trim(),
    );

    for (const tabel of semuaTabel) {
      if (!tabelYangDiekspor.includes(tabel.name)) continue;

      const namaModel = tabel.name;
      const namaSheet = "Data " + namaModel;
      const namaDelegate =
        namaModel.charAt(0).toLowerCase() + namaModel.slice(1);
      const namaSheetKecil = namaSheet.toLowerCase().trim();
      const adalahPemeriksaan = tabelPemeriksaan.includes(namaModel);
      const adalahWarga = namaModel === "Warga";
      const adalahPelayananPosyandu = namaModel === "PelayananPosyandu";
      const adalahPenyuluhanKelompok = namaModel === "PenyuluhanKelompok";

      console.log(`\nMemproses tabel: ${namaModel}...`);

      if (!sheetYangSudahAda.includes(namaSheetKecil)) {
        try {
          await sheets.spreadsheets.batchUpdate({
            spreadsheetId: SPREADSHEET_ID,
            resource: {
              requests: [{ addSheet: { properties: { title: namaSheet } } }],
            },
          });
          sheetYangSudahAda.push(namaSheetKecil);
        } catch {
          console.log(
            `- Info: Sheet "${namaSheet}" sudah ada, melangkah ke proses data...`,
          );
        }
      }

      await sheets.spreadsheets.values.clear({
        spreadsheetId: SPREADSHEET_ID,
        range: namaSheet,
      });

      const kolomDatabase = tabel.fields.filter((field) => {
        const namaKolomKecil = field.name.toLowerCase();
        return (
          field.kind === "scalar" && !kolomBlacklist.includes(namaKolomKecil)
        );
      });

      let headerTambahan = [];
      if (adalahPemeriksaan) {
        headerTambahan = ["Nama Warga", "L/P", "Tgl Lahir", "Desa", "Dusun"];
      } else if (adalahPelayananPosyandu) {
        headerTambahan = [
          "Nama Warga",
          "L/P",
          "Tgl Lahir",
          "Desa",
          "Dusun",
          "Nama Posyandu",
        ];
      } else if (adalahPenyuluhanKelompok) {
        headerTambahan = ["Nama Posyandu", "Desa", "Dusun"];
      } else if (adalahWarga) {
        headerTambahan = ["Kepala Keluarga", "Desa", "Dusun"];
      }

      const headerKolom = [
        "No",
        ...headerTambahan,
        ...kolomDatabase.map((field) => field.name),
      ];

      await sheets.spreadsheets.values.update({
        spreadsheetId: SPREADSHEET_ID,
        range: `${namaSheet}!A1`,
        valueInputOption: "USER_ENTERED",
        resource: { values: [headerKolom] },
      });

      const ukuranCicilan = 5000;
      let barisKe = 0;
      let masihAdaData = true;

      while (masihAdaData) {
        const queryOptions = {
          take: ukuranCicilan,
          skip: barisKe,
          orderBy: { id: "asc" },
        };

        if (adalahPemeriksaan) {
          queryOptions.include = {
            Warga: {
              select: {
                nama: true,
                jenisKelamin: true,
                tanggalLahir: true,
                KartuKeluarga: {
                  select: {
                    desa: true,
                    dusun: true,
                  },
                },
              },
            },
          };
        } else if (adalahPelayananPosyandu) {
          queryOptions.include = {
            Warga: {
              select: {
                nama: true,
                jenisKelamin: true,
                tanggalLahir: true,
                KartuKeluarga: {
                  select: {
                    desa: true,
                    dusun: true,
                  },
                },
              },
            },
            SesiPosyandu: {
              select: {
                namaPosyandu: true,
              },
            },
          };
        } else if (adalahPenyuluhanKelompok) {
          queryOptions.include = {
            SesiPosyandu: {
              select: {
                namaPosyandu: true,
                desa: true,
                dusun: true,
              },
            },
          };
        } else if (adalahWarga) {
          queryOptions.include = {
            KartuKeluarga: {
              select: {
                kepalaKeluarga: true,
                desa: true,
                dusun: true,
              },
            },
          };
        }

        const dataBatch = await prisma[namaDelegate].findMany(queryOptions);

        if (dataBatch.length === 0) {
          masihAdaData = false;
          console.log(
            `✅ Selesai! Total ${barisKe} baris diekspor ke "${namaSheet}".`,
          );
          break;
        }

        const barisExcel = dataBatch.map((item, index) => {
          const barisIni = [barisKe + index + 1];

          if (adalahPemeriksaan) {
            barisIni.push(
              item.Warga?.nama || "-",
              item.Warga?.jenisKelamin || "-",
              item.Warga?.tanggalLahir ? `'${item.Warga.tanggalLahir}` : "-",
              item.Warga?.KartuKeluarga?.desa || "-",
              item.Warga?.KartuKeluarga?.dusun || "-",
            );
          } else if (adalahPelayananPosyandu) {
            barisIni.push(
              item.Warga?.nama || "-",
              item.Warga?.jenisKelamin || "-",
              item.Warga?.tanggalLahir ? `'${item.Warga.tanggalLahir}` : "-",
              item.Warga?.KartuKeluarga?.desa || "-",
              item.Warga?.KartuKeluarga?.dusun || "-",
              item.SesiPosyandu?.namaPosyandu || "-",
            );
          } else if (adalahPenyuluhanKelompok) {
            barisIni.push(
              item.SesiPosyandu?.namaPosyandu || "-",
              item.SesiPosyandu?.desa || "-",
              item.SesiPosyandu?.dusun || "-",
            );
          } else if (adalahWarga) {
            barisIni.push(
              item.KartuKeluarga?.kepalaKeluarga || "-",
              item.KartuKeluarga?.desa || "-",
              item.KartuKeluarga?.dusun || "-",
            );
          }

          kolomDatabase.forEach((field) => {
            let nilai = item[field.name];

            if (nilai instanceof Date) {
              const tgl = String(nilai.getDate()).padStart(2, "0");
              const bln = String(nilai.getMonth() + 1).padStart(2, "0");
              const thn = nilai.getFullYear();
              const jam = String(nilai.getHours()).padStart(2, "0");
              const mnt = String(nilai.getMinutes()).padStart(2, "0");
              nilai = `'${tgl}/${bln}/${thn} ${jam}:${mnt}`;
            } else if (
              typeof nilai === "string" &&
              nilai !== "" &&
              kolomAngkaTeks.includes(field.name.toLowerCase())
            ) {
              nilai = `'${nilai}`;
            }

            if (typeof nilai === "string" && nilai.length > 45000) {
              nilai =
                nilai.substring(0, 45000) +
                " ...[DATA TERLALU PANJANG, TERPOTONG OLEH SISTEM]";
            }

            barisIni.push(nilai !== null && nilai !== undefined ? nilai : "-");
          });

          return barisIni;
        });

        await sheets.spreadsheets.values.append({
          spreadsheetId: SPREADSHEET_ID,
          range: `${namaSheet}!A1`,
          valueInputOption: "USER_ENTERED",
          insertDataOption: "INSERT_ROWS",
          resource: { values: barisExcel },
        });

        barisKe += dataBatch.length;
        console.log(`- Mengirim cicilan... (Total terkirim: ${barisKe} baris)`);
      }
    }

    res.status(200).json({
      status: "sukses",
      pesan:
        "Berhasil! Ekspor otomatis lengkap (termasuk 5 Langkah Posyandu ILP) selesai.",
    });
  } catch (error) {
    console.error("❌ Gagal melakukan ekspor data:", error);
    res.status(500).json({
      status: "gagal",
      pesan: "Gagal mengekspor data. Silakan cek log server untuk detailnya.",
    });
  }
};
