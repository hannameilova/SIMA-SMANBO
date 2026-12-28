const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/database");

let schemaReadyPromise = null;

function ensureFotoProfilColumn() {
  if (schemaReadyPromise) {
    return schemaReadyPromise;
  }

  schemaReadyPromise = (async () => {
    try {
      const [cols] = await db.query(
        "SHOW COLUMNS FROM users LIKE 'foto_profil'"
      );

      if (cols.length === 0) {
        await db.query(
          "ALTER TABLE users ADD COLUMN foto_profil MEDIUMTEXT NULL DEFAULT NULL AFTER role"
        );
      } else if (
        String(cols[0].Type || "").toLowerCase().startsWith("varchar")
      ) {
        await db.query(
          "ALTER TABLE users MODIFY COLUMN foto_profil MEDIUMTEXT NULL DEFAULT NULL"
        );
      }
    } catch (error) {
      schemaReadyPromise = null;
      console.error("Gagal memastikan kolom foto_profil:", error.message);
    }
  })();

  return schemaReadyPromise;
}

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function formatUserResponse(user) {
  let fotoProfil = null;

  if (user.foto_profil) {
    if (String(user.foto_profil).startsWith("data:image/")) {
      const version = user.updated_at
        ? new Date(user.updated_at).getTime()
        : Date.now();
      fotoProfil = `/auth/avatar/${user.id}?v=${version}`;
    } else {
      fotoProfil = user.foto_profil;
    }
  }

  return {
    id: user.id,
    nip: user.nip,
    nama: user.nama,
    role: user.role,
    foto_profil: fotoProfil,
  };
}

function signUserToken(user) {
  return jwt.sign(
    {
      id: user.id,
      nip: user.nip,
      nama: user.nama,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1h",
    }
  );
}

const login = async (nip, password) => {
  const cleanNip = typeof nip === "string" ? nip.trim() : "";

  if (!cleanNip || typeof password !== "string" || password.length === 0) {
    throw createHttpError(
      "NIP dan password wajib diisi dengan format teks yang valid.",
      400
    );
  }

  await ensureFotoProfilColumn();

  const [users] = await db.query(
    "SELECT * FROM users WHERE nip = ? AND is_active = 1",
    [cleanNip]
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
  await ensureFotoProfilColumn();

  const [users] = await db.query(
    "SELECT id, nip, nama, role, foto_profil, updated_at FROM users WHERE id = ? AND is_active = 1",
    [userId]
  );

  if (users.length === 0) {
    throw createHttpError("Pengguna tidak ditemukan atau tidak aktif.", 404);
  }

  return formatUserResponse(users[0]);
};

const updateProfile = async (userId, { nama, nip }) => {
  await ensureFotoProfilColumn();

  const trimmedNama = typeof nama === "string" ? nama.trim() : "";
  const trimmedNip = typeof nip === "string" ? nip.trim() : "";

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

const updateProfilePhoto = async (userId, file) => {
  await ensureFotoProfilColumn();

  if (!file || !file.buffer) {
    throw createHttpError("File foto wajib dipilih.", 400);
  }

  const rawMime = String(file.mimetype || "image/jpeg").toLowerCase();
  const mimeType = rawMime === "image/jpg" ? "image/jpeg" : rawMime;
  const dataUri = `data:${mimeType};base64,${file.buffer.toString("base64")}`;

  const [result] = await db.query(
    "UPDATE users SET foto_profil = ? WHERE id = ? AND is_active = 1",
    [dataUri, userId]
  );

  if (result.affectedRows === 0) {
    throw createHttpError("Pengguna tidak ditemukan.", 404);
  }

  return getMe(userId);
};

const deleteProfilePhoto = async (userId) => {
  await ensureFotoProfilColumn();

  const [result] = await db.query(
    "UPDATE users SET foto_profil = NULL WHERE id = ? AND is_active = 1",
    [userId]
  );

  if (result.affectedRows === 0) {
    throw createHttpError("Pengguna tidak ditemukan.", 404);
  }

  return getMe(userId);
};

const getAvatarByUserId = async (userId) => {
  await ensureFotoProfilColumn();

  const [users] = await db.query(
    "SELECT foto_profil FROM users WHERE id = ? AND is_active = 1",
    [userId]
  );

  if (users.length === 0 || !users[0].foto_profil) {
    return null;
  }

  const raw = String(users[0].foto_profil);
  const match = raw.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/i);
  if (!match) {
    return null;
  }

  return {
    mimeType:
      match[1].toLowerCase() === "image/jpg"
        ? "image/jpeg"
        : match[1].toLowerCase(),
    buffer: Buffer.from(match[2], "base64"),
  };
};

const changePassword = async (
  userId,
  { currentPassword, newPassword, confirmPassword }
) => {
  if (
    typeof currentPassword !== "string" ||
    !currentPassword ||
    typeof newPassword !== "string" ||
    !newPassword ||
    typeof confirmPassword !== "string" ||
    !confirmPassword
  ) {
    throw createHttpError("Semua field password wajib diisi.", 400);
  }

  if (newPassword.length < 8) {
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
  getAvatarByUserId,
  changePassword,
};
