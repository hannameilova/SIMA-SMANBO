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

    await catatLogAktivitas({
      jenis: "autentikasi",
      aksi: "Login Pengguna",
      user: result.user,
      kodeTarget: result.user.nip,
      namaTarget: result.user.nama,
      ringkasan: `${result.user.nama} masuk ke sistem SIMA`,
      detail: {
        aksi: "Login Pengguna",
        nama_petugas: result.user.nama,
        nip: result.user.nip,
        peran: result.user.role,
      },
    });

    return res.status(200).json({
      message: "Login berhasil.",
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    console.error("Login error:", error.message);

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        message: error.message,
      });
    }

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

const getMe = async (req, res) => {
  try {
    const user = await authService.getMe(req.user.id);
    return res.status(200).json({
      message: "Token valid.",
      user: {
        ...user,
        iat: req.user.iat,
        exp: req.user.exp,
      },
    });
  } catch (error) {
    return handleControllerError(
      res,
      error,
      "Gagal memuat data pengguna."
    );
  }
};

const updateProfile = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({
        message: "Payload tidak valid.",
      });
    }

    const { nama, nip } = req.body;
    const result = await authService.updateProfile(req.user.id, { nama, nip });

    return res.status(200).json({
      message: "Profil berhasil diperbarui.",
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    return handleControllerError(
      res,
      error,
      "Gagal memperbarui profil."
    );
  }
};

const updateProfilePhoto = async (req, res) => {
  try {
    const user = await authService.updateProfilePhoto(req.user.id, req.file);

    return res.status(200).json({
      message: "Foto profil berhasil diperbarui.",
      user,
    });
  } catch (error) {
    return handleControllerError(
      res,
      error,
      "Gagal memperbarui foto profil."
    );
  }
};

const deleteProfilePhoto = async (req, res) => {
  try {
    const user = await authService.deleteProfilePhoto(req.user.id);

    return res.status(200).json({
      message: "Foto profil berhasil dihapus.",
      user,
    });
  } catch (error) {
    return handleControllerError(
      res,
      error,
      "Gagal menghapus foto profil."
    );
  }
};

const getAvatar = async (req, res) => {
  try {
    const userId = Number(req.params.id);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(404).end();
    }

    const avatar = await authService.getAvatarByUserId(userId);
    if (!avatar) {
      return res.status(404).end();
    }

    res.setHeader("Content-Type", avatar.mimeType);
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    return res.status(200).send(avatar.buffer);
  } catch (error) {
    console.error("Get avatar error:", error.message);
    return res.status(500).end();
  }
};

const changePassword = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({
        message: "Payload tidak valid.",
      });
    }

    const { currentPassword, newPassword, confirmPassword } = req.body;
    await authService.changePassword(req.user.id, {
      currentPassword,
      newPassword,
      confirmPassword,
    });

    return res.status(200).json({
      message: "Password berhasil diperbarui.",
    });
  } catch (error) {
    return handleControllerError(
      res,
      error,
      "Gagal memperbarui password."
    );
  }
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
