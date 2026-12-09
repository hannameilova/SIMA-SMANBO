const fs = require("fs");
const path = require("path");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../config/database");
const { PROFILE_UPLOAD_DIR } = require("../middlewares/upload.middleware");

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function formatUserResponse(user) {
  return {
    id: user.id,
    nip: user.nip,
    nama: user.nama,
    role: user.role,
    foto_profil: user.foto_profil || null,
  };
}

function signUserToken(user) {
  return jwt.sign(
    {
      id: user.id,
      nip: user.nip,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1h",
    }
  );
}

function removeLocalProfilePhoto(photoUrl) {
  if (!photoUrl || typeof photoUrl !== "string") {
    return;
  }

  if (!photoUrl.startsWith("/uploads/profile/")) {
    return;
  }

  const filename = path.basename(photoUrl);
  const fullPath = path.join(PROFILE_UPLOAD_DIR, filename);

  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch (err) {
      console.error("Gagal menghapus file foto lama:", err.message);
    }
  }
}

const login = async (nip, password) => {
  const [users] = await db.query(
    "SELECT * FROM users WHERE nip = ? AND is_active = 1",
    [nip]
  );

  if (users.length === 0) {
    throw createHttpError("NIP atau password salah.", 401);
  }

  const user = users[0];

  const passwordMatch = await bcrypt.compare(password, user.password_hash);

  if (!passwordMatch) {
    throw createHttpError("NIP atau password salah.", 401);
  }

  const token = signUserToken(user);

  return {
    token,
    user: formatUserResponse(user),
  };
};

const getMe = async (userId) => {
  const [users] = await db.query(
    "SELECT id, nip, nama, role, foto_profil FROM users WHERE id = ? AND is_active = 1",
    [userId]
  );

  if (users.length === 0) {
    throw createHttpError("Pengguna tidak ditemukan atau tidak aktif.", 404);
  }

  return formatUserResponse(users[0]);
};

const updateProfile = async (userId, { nama, nip }) => {
  const trimmedNama = String(nama ?? "").trim();
  const trimmedNip = String(nip ?? "").trim();

  if (!trimmedNama) {
    throw createHttpError("Nama lengkap wajib diisi.", 400);
  }

  if (trimmedNama.length > 100) {
    throw createHttpError("Nama lengkap maksimal 100 karakter.", 400);
  }

  if (!trimmedNip) {
    throw createHttpError("Username (NIP) wajib diisi.", 400);
  }

  if (/\s/.test(trimmedNip)) {
    throw createHttpError("Username (NIP) tidak boleh mengandung spasi.", 400);
  }

  if (trimmedNip.length > 30) {
    throw createHttpError("Username (NIP) maksimal 30 karakter.", 400);
  }

  const [existing] = await db.query(
    "SELECT id FROM users WHERE nip = ? AND id != ?",
    [trimmedNip, userId]
  );

  if (existing.length > 0) {
    throw createHttpError(
      "Username (NIP) sudah digunakan oleh pengguna lain.",
      409
    );
  }

  const [result] = await db.query(
    "UPDATE users SET nama = ?, nip = ? WHERE id = ? AND is_active = 1",
    [trimmedNama, trimmedNip, userId]
  );

  if (result.affectedRows === 0) {
    throw createHttpError("Pengguna tidak ditemukan.", 404);
  }

  const user = await getMe(userId);
  const token = signUserToken(user);

  return { token, user };
};

const updateProfilePhoto = async (userId, filename) => {
  if (!filename) {
    throw createHttpError("File foto wajib dipilih.", 400);
  }

  const newPhotoUrl = `/uploads/profile/${filename}`;

  const [users] = await db.query(
    "SELECT id, foto_profil FROM users WHERE id = ? AND is_active = 1",
    [userId]
  );

  if (users.length === 0) {
    removeLocalProfilePhoto(newPhotoUrl);
    throw createHttpError("Pengguna tidak ditemukan.", 404);
  }

  const oldPhotoUrl = users[0].foto_profil;

  await db.query("UPDATE users SET foto_profil = ? WHERE id = ?", [
    newPhotoUrl,
    userId,
  ]);

  if (oldPhotoUrl && oldPhotoUrl !== newPhotoUrl) {
    removeLocalProfilePhoto(oldPhotoUrl);
  }

  return getMe(userId);
};

const deleteProfilePhoto = async (userId) => {
  const [users] = await db.query(
    "SELECT id, foto_profil FROM users WHERE id = ? AND is_active = 1",
    [userId]
  );

  if (users.length === 0) {
    throw createHttpError("Pengguna tidak ditemukan.", 404);
  }

  const oldPhotoUrl = users[0].foto_profil;

  await db.query("UPDATE users SET foto_profil = NULL WHERE id = ?", [userId]);

  if (oldPhotoUrl) {
    removeLocalProfilePhoto(oldPhotoUrl);
  }

  return getMe(userId);
};

const changePassword = async (
  userId,
  { currentPassword, newPassword, confirmPassword }
) => {
  if (!currentPassword || !newPassword || !confirmPassword) {
    throw createHttpError("Semua field password wajib diisi.", 400);
  }

  if (String(newPassword).length < 8) {
    throw createHttpError("Password baru minimal 8 karakter.", 400);
  }

  if (!/[a-zA-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
    throw createHttpError(
      "Password baru harus memiliki kombinasi huruf dan angka.",
      400
    );
  }

  if (newPassword !== confirmPassword) {
    throw createHttpError(
      "Konfirmasi password baru tidak sesuai dengan password baru.",
      400
    );
  }

  const [users] = await db.query(
    "SELECT id, password_hash FROM users WHERE id = ? AND is_active = 1",
    [userId]
  );

  if (users.length === 0) {
    throw createHttpError("Pengguna tidak ditemukan.", 404);
  }

  const passwordMatch = await bcrypt.compare(
    currentPassword,
    users[0].password_hash
  );

  if (!passwordMatch) {
    throw createHttpError("Password saat ini tidak sesuai.", 400);
  }

  const newHash = await bcrypt.hash(newPassword, 10);

  await db.query("UPDATE users SET password_hash = ? WHERE id = ?", [
    newHash,
    userId,
  ]);
};

module.exports = {
  login,
  getMe,
  updateProfile,
  updateProfilePhoto,
  deleteProfilePhoto,
  changePassword,
};
