const express = require("express");

const riwayatAktivitasController = require("../controllers/riwayatAktivitas.controller");

const router = express.Router();

router.get("/", riwayatAktivitasController.getDaftarRiwayatAktivitas);

router.get(
  "/filters/users",
  riwayatAktivitasController.getDaftarPenggunaFilter
);

router.get("/:id", riwayatAktivitasController.getDetailRiwayatAktivitas);

module.exports = router;
