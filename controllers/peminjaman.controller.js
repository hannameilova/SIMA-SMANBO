const {
    getAsetUntukPeminjaman,
    getLokasiUntukPeminjaman,
    getAllPeminjaman,
    getPeminjamanById,
    createPeminjaman
} = require("../services/peminjaman.service");

// ==========================================
// GET: Mengambil daftar aset untuk form peminjaman
// ==========================================

const getAsetUntukPeminjamanController = async (req, res) => {
    try {
        const data = await getAsetUntukPeminjaman();

        return res.status(200).json({
            message: "Data aset berhasil diambil.",
            data,
        });
    } catch (error) {
        console.error("Error getAsetUntukPeminjaman:", error.message);

        return res.status(500).json({
            message: "Terjadi kesalahan saat mengambil daftar aset peminjaman.",
        });
    }
};

// ==========================================
// GET: Mengambil daftar lokasi untuk form peminjaman
// ==========================================

const getLokasiUntukPeminjamanController = async (req, res) => {
    try {
        const data = await getLokasiUntukPeminjaman();

        return res.status(200).json({
            message: "Data lokasi berhasil diambil.",
            data,
        });
    } catch (error) {
        console.error("Error getLokasiUntukPeminjaman:", error.message);

        return res.status(500).json({
            message: "Terjadi kesalahan saat mengambil daftar lokasi peminjaman.",
        });
    }
};

// ==========================================
// GET: Mengambil seluruh data peminjaman
// ==========================================

const getAllPeminjamanController = async (req, res) => {
    try {
        const data = await getAllPeminjaman();

        return res.status(200).json({
            message: "Data peminjaman berhasil diambil.",
            data: data
        });

    } catch (error) {
        console.error("Error getAllPeminjaman:", error.message);

        return res.status(500).json({
            message: "Terjadi kesalahan saat mengambil data peminjaman."
        });
    }
};


// ==========================================
// GET: Mengambil detail peminjaman berdasarkan ID
// ==========================================

const getPeminjamanByIdController = async (req, res) => {
    try {
        const rawId = String(req.params.id || "").trim();

        if (!/^[1-9]\d*$/.test(rawId)) {
            return res.status(400).json({
                message: "ID peminjaman tidak valid."
            });
        }

        const id = Number(rawId);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "ID peminjaman tidak valid."
            });
        }

        const data = await getPeminjamanById(id);

        // Memeriksa apakah data ditemukan
        if (!data) {
            return res.status(404).json({
                message: "Data peminjaman tidak ditemukan."
            });
        }

        return res.status(200).json({
            message: "Detail peminjaman berhasil diambil.",
            data: data
        });

    } catch (error) {
        console.error("Error getPeminjamanById:", error.message);

        return res.status(500).json({
            message: "Terjadi kesalahan saat mengambil detail peminjaman."
        });
    }
};


// ==========================================
// POST: Mencatat peminjaman baru
// ==========================================

const createPeminjamanController = async (req, res) => {
    try {
        // Mengambil ID petugas dari token login
        const idUser = req.user?.id;

        if (!idUser) {
            return res.status(401).json({
                message: "Identitas pengguna tidak ditemukan."
            });
        }

        // Memanggil service untuk menyimpan peminjaman
        const result = await createPeminjaman(
            req.body,
            idUser
        );

        return res.status(201).json({
            message: "Peminjaman berhasil dicatat.",
            data: result
        });

    } catch (error) {
        console.error("Error createPeminjaman:", error.message);

        const statusCode = error.statusCode || 500;

        return res.status(statusCode).json({
            message: error.statusCode
                ? error.message
                : "Terjadi kesalahan saat mencatat peminjaman."
        });
    }
};


module.exports = {
    getAsetUntukPeminjamanController,
    getLokasiUntukPeminjamanController,
    getAllPeminjamanController,
    getPeminjamanByIdController,
    createPeminjamanController
};