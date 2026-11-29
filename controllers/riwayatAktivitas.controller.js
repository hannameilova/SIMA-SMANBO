
const riwayatAktivitasService = require("../services/riwayatAktivitas.service");

const getDaftarRiwayatAktivitas = async (req, res) => {
  try {
    const data = await riwayatAktivitasService.getRiwayatAktivitas(
      req.query
    );

    return res.status(200).json({
      message: "Riwayat aktivitas berhasil diambil.",
      data,
    });
  } catch (error) {
    console.error("Get riwayat aktivitas:", error);

    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      message:
        statusCode >= 500
          ? "Terjadi kesalahan saat mengambil riwayat aktivitas."
          : error.message,
    });
  }
};

const getDetailRiwayatAktivitas = async (req, res) => {
  try {
    const data = await riwayatAktivitasService.getDetailAktivitas(
      req.params.id
    );

    return res.status(200).json({
      message: "Detail aktivitas berhasil diambil.",
      data,
    });
  } catch (error) {
    console.error("Get detail riwayat aktivitas:", error);

    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      message:
        statusCode >= 500
          ? "Terjadi kesalahan saat mengambil detail aktivitas."
          : error.message,
    });
  }
};

const getDaftarPenggunaFilter = async (req, res) => {
  try {
    const data = await riwayatAktivitasService.getPenggunaFilter();

    return res.status(200).json({
      message: "Daftar pengguna berhasil diambil.",
      data,
    });
  } catch (error) {
    console.error("Get pengguna filter riwayat aktivitas:", error);

    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      message:
        statusCode >= 500
          ? "Terjadi kesalahan saat mengambil daftar pengguna."
          : error.message,
    });
  }
};

module.exports = {
  getDaftarRiwayatAktivitas,
  getDetailRiwayatAktivitas,
  getDaftarPenggunaFilter,
};
