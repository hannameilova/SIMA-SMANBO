require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./config/database");

const authRoutes = require("./routes/auth.routes");
const lokasiRoutes = require("./routes/lokasi.routes");
const asetRoutes = require("./routes/aset.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const stokOpnameRoutes = require("./routes/stokOpname.routes");
const perpindahanAsetRoutes = require("./routes/perpindahanAset.routes");
const peminjamanRoutes = require("./routes/peminjaman.routes");
const pengembalianRoutes = require("./routes/pengembalian.routes");
const riwayatAktivitasRoutes = require("./routes/riwayatAktivitas.routes");

const { authenticate } = require("./middlewares/auth.middleware");
const { authorize } = require("./middlewares/role.middleware");

const app = express();

app.use(cors());
app.use(express.json());

// Menangani body JSON yang tidak valid
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      message: "Format payload JSON tidak valid.",
    });
  }
  return next(err);
});

// Autentikasi
app.use("/auth", authRoutes);

// Dashboard untuk Wakasek Sarpras
app.use(
  "/api/dashboard",
  authenticate,
  authorize("Wakasek Sarpras"),
  dashboardRoutes
);

// Data lokasi hanya untuk Wakasek Sarpras
app.use(
  "/lokasi",
  authenticate,
  authorize("Wakasek Sarpras"),
  lokasiRoutes
);

// Modul Stok Opname hanya untuk Wakasek Sarpras
app.use(
  "/stok-opname",
  authenticate,
  authorize("Wakasek Sarpras"),
  stokOpnameRoutes
);

// Modul Perpindahan Aset hanya untuk Wakasek Sarpras
app.use(
  "/perpindahan-aset",
  authenticate,
  authorize("Wakasek Sarpras"),
  perpindahanAsetRoutes
);

// Modul Peminjaman untuk Wakasek Sarpras dan Tata Usaha
app.use(
  "/peminjaman",
  authenticate,
  authorize("Wakasek Sarpras", "Tata Usaha"),
  peminjamanRoutes
);

app.use(
  "/pengembalian",
  authenticate,
  authorize("Wakasek Sarpras", "Tata Usaha"),
  pengembalianRoutes
);

// Riwayat aktivitas hanya untuk Wakasek Sarpras
app.use(
  "/riwayat-aktivitas",
  authenticate,
  authorize("Wakasek Sarpras"),
  riwayatAktivitasRoutes
);

// Master aset hanya untuk Wakasek Sarpras
app.use(
  "/aset",
  authenticate,
  authorize("Wakasek Sarpras"),
  asetRoutes
);

app.get(["/", "/api", "/api/index"], (req, res) => {
  res.json({
    status: "ok",
    message: "Backend SIMA berhasil berjalan!",
  });
});

app.get(["/health", "/api/health"], async (req, res) => {
  try {
    await db.query("SELECT 1");
    return res.status(200).json({
      status: "ok",
      backend: "running",
      database: "connected",
      jwt_configured: Boolean(process.env.JWT_SECRET),
    });
  } catch (error) {
    console.error("Health check DB error:", error.code || error.message);
    return res.status(503).json({
      status: "error",
      backend: "running",
      database: "disconnected",
      error_code: error.code || "DB_CONNECTION_FAILED",
      jwt_configured: Boolean(process.env.JWT_SECRET),
    });
  }
});

app.get(
  "/test-db",
  authenticate,
  authorize("Wakasek Sarpras"),
  async (req, res) => {
    try {
      const [rows] = await db.query("SELECT 1 AS hasil");

      res.json({
        message: "Database berhasil terhubung!",
        data: rows,
      });
    } catch (error) {
      console.error("Database error:", error.message);

      res.status(500).json({
        message: "Database gagal terhubung.",
      });
    }
  }
);

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
  });
}

module.exports = app;