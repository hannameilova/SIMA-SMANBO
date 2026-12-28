const {
    createPengembalian,
} = require("../services/pengembalian.service");

// Mencatat pengembalian barang
const createPengembalianController = async (req, res) => {
    try {
        // Mengambil identitas petugas dari token login
        const idUser = req.user?.id;

        if (!idUser) {
            return res.status(401).json({
                message: "Identitas pengguna tidak ditemukan.",
            });
        }

        const result = await createPengembalian(
            req.body,
            idUser
        );

        return res.status(201).json({
            message: "Pengembalian berhasil dicatat.",
            data: result,
        });

    } catch (error) {
        console.error("Error createPengembalian:", error.message);

        const statusCode = error.statusCode || 500;

        return res.status(statusCode).json({
            message: error.statusCode
                ? error.message
                : "Terjadi kesalahan saat mencatat pengembalian.",
        });
    }
};

module.exports = {
    createPengembalianController,
};