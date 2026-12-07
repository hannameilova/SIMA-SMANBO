const express = require("express");

const router = express.Router();

const {
    getAllPeminjamanController,
    getPeminjamanByIdController,
    createPeminjamanController
} = require("../controllers/peminjaman.controller");
const { getAllAset } = require("../controllers/aset.controller");
const { getAllLokasi } = require("../controllers/lokasi.controller");

// GET: Mengambil seluruh data peminjaman
router.get("/", getAllPeminjamanController);

// GET: Mengambil daftar aset untuk form peminjaman
router.get("/aset", getAllAset);

// GET: Mengambil daftar lokasi untuk form peminjaman
router.get("/lokasi", getAllLokasi);

// GET: Mengambil detail peminjaman berdasarkan ID
router.get("/:id", getPeminjamanByIdController);

// POST: Mencatat peminjaman baru
router.post("/", createPeminjamanController);

module.exports = router;