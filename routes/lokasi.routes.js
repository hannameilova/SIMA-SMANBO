const express = require("express");
const lokasiController = require("../controllers/lokasi.controller");

const router = express.Router();

router.get("/", lokasiController.getAllLokasi);

router.post("/", lokasiController.createLokasi);

router.put("/:id", lokasiController.updateLokasi);

router.delete("/:id", lokasiController.deleteLokasi);

module.exports = router;