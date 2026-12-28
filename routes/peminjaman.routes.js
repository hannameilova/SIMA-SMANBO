const express = require("express");

const router = express.Router();

const {
    getAsetUntukPeminjamanController,
    getLokasiUntukPeminjamanController,
    getAllPeminjamanController,
    getPeminjamanByIdController,
    createPeminjamanController
} = require("../controllers/peminjaman.controller");

// GET: Mengambil seluruh data peminjaman
router.get("/", getAllPeminjamanController);

// GET: Mengambil daftar aset ringkas untuk form peminjaman
router.get("/aset", getAsetUntukPeminjamanController);

// GET: Mengambil daftar lokasi untuk form peminjaman
router.get("/lokasi", getLokasiUntukPeminjamanController);

// GET: Mengambil detail peminjaman berdasarkan ID
router.get("/:id", getPeminjamanByIdController);

// POST: Mencatat peminjaman baru
router.post("/", createPeminjamanController);

module.exports = router;