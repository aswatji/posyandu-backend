const express = require("express");
const {
  upsertDataKeluarga,
  getDataKeluargaByKK,
} = require("../controllers/dataKeluargaController");
const { cekApiKey } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(cekApiKey);

// Route untuk menyimpan atau mengupdate data (POST)
router.post("/", upsertDataKeluarga);

// Route untuk mengambil data berdasarkan Nomor KK (GET)
router.get("/:nomorKkRel", getDataKeluargaByKK);

module.exports = router;
