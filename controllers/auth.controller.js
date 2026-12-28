const authService = require("../services/auth.service");
const { catatLogAktivitas } = require("../services/logAktivitas.service");

function handleControllerError(res, error, fallbackMessage) {
  const status = error.statusCode || 500;
  if (status >= 500) {
    console.error("Auth controller error:", error.message);
  }
  return res.status(status).json({
    message: status >= 500 ? fallbackMessage : error.message,
  });
}

const login = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({
        message: "NIP dan password wajib diisi.",
      });
    }

    const { nip, password } = req.body;

    if (
      typeof nip !== "string" ||
      nip.trim().length === 0 ||
      typeof password !== "string" ||
      password.length === 0
    ) {
      return res.status(400).json({
        message: "NIP dan password wajib diisi dengan format teks yang valid.",
      });
    }

    const result = await authService.login(nip.trim(), password);

    res.status(200).json({
      message: "Login berhasil.",
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    console.error("Login error:", error.message);

    if (error.message === "NIP atau password salah.") {
      return res.status(401).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Terjadi kesalahan pada server.",
    });
  }
};

const getMe = (req, res) => {
  res.status(200).json({
    message: "Token valid.",
    user: req.user,
  });
};

module.exports = {
  login,
  getMe,
  updateProfile,
  updateProfilePhoto,
  deleteProfilePhoto,
  getAvatar,
  changePassword,
};
