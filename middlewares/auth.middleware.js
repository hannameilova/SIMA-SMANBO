const jwt = require("jsonwebtoken");
const db = require("../config/database");

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || typeof authHeader !== "string") {
      return res.status(401).json({
        message: "Token tidak ditemukan.",
      });
    }

    const parts = authHeader.trim().split(/\s+/);
    const scheme = parts[0];
    const token = parts[1];

    if (!scheme || scheme.toLowerCase() !== "bearer" || !token) {
      return res.status(401).json({
        message: "Token tidak ditemukan.",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const [rows] = await db.query(
      `SELECT id, nip, nama, role, is_active
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [decoded.id]
    );

    if (rows.length === 0 || Number(rows[0].is_active) !== 1) {
      return res.status(401).json({
        message: "Akun pengguna tidak aktif atau tidak ditemukan.",
      });
    }

    const activeUser = rows[0];

    req.user = {
      id: activeUser.id,
      nip: activeUser.nip,
      nama: activeUser.nama,
      role: activeUser.role,
      iat: decoded.iat,
      exp: decoded.exp,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Token tidak valid atau sudah kedaluwarsa.",
    });
  }
};

module.exports = {
  authenticate,
};