const dashboardService = require("../services/dashboard.service");

const getDashboard = async (req, res) => {
  try {
    const data = await dashboardService.getDashboard({
      nip: req.user.nip,
      role: req.user.role,
    });

    return res.status(200).json({
      message: "Data dashboard berhasil diambil.",
      data,
    });
  } catch (error) {
    console.error("Get dashboard error:", error.message);

    return res.status(500).json({
      message: "Terjadi kesalahan pada server.",
    });
  }
};

module.exports = {
  getDashboard,
};
