const authService = require("../services/auth.service");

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
    const { nip, password } = req.body;

    const result = await authService.login(nip, password);

    return res.status(200).json({
      message: "Login berhasil.",
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    return handleControllerError(
      res,
      error,
      "Terjadi kesalahan pada server."
    );
  }
};

const getMe = async (req, res) => {
  try {
    const user = await authService.getMe(req.user.id);
    return res.status(200).json({
      message: "Token valid.",
      user,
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
    const { nama, nip } = req.body || {};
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
    const filename = req.file?.filename;
    const user = await authService.updateProfilePhoto(req.user.id, filename);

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

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body || {};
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
  changePassword,
};
