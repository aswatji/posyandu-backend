const express = require("express");
const router = express.Router();
const exportController = require("../controllers/exportController");
const { cekApiKey } = require("../middleware/authMiddleware");

router.use(cekApiKey);

// Endpoint untuk diakses oleh frontend/admin
router.get(
  "/export-excel-otomatis",
  exportController.exportKeSpreadsheetFullOtomatis,
);

module.exports = router;
