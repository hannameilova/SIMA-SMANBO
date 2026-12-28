const db = require("../config/database");
const bcrypt = require("bcryptjs");
const lokasiService = require("../services/lokasi.service");
const { catatLogAktivitas } = require("../services/logAktivitas.service");

const KATEGORI_LOKASI_VALID = [
  "Ruang Kelas",
  "Ruang Administrasi",
  "Ruang Penunjang",
  "Lainnya",
];

const parsePositiveId = (rawId) => {
  if (typeof rawId !== "string" || !/^[1-9]\d*$/.test(rawId.trim())) {
    return null;
  }

  const parsed = Number(rawId.trim());
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
};

const validateInputLokasi = (body) => {
  const { nama_lokasi, kategori, kategori_lainnya } = body || {};

  if (typeof nama_lokasi !== "string") {
    return { error: "Nama lokasi wajib diisi berupa teks." };
  }

  const namaBersih = nama_lokasi.trim().replace(/\s+/g, " ");

  if (!namaBersih) {
    return { error: "Nama lokasi wajib diisi." };
  }

  if ([...namaBersih].length < 2) {
    return { error: "Nama lokasi minimal 2 karakter." };
  }

  if ([...namaBersih].length > 150) {
    return { error: "Nama lokasi maksimal 150 karakter." };
  }

  if (!KATEGORI_LOKASI_VALID.includes(kategori)) {
    return { error: "Kategori lokasi tidak valid." };
  }

  let kategoriLainnyaBersih = null;

  if (kategori === "Lainnya") {
    if (typeof kategori_lainnya !== "string" || !kategori_lainnya.trim()) {
      return { error: "Nama kategori lainnya wajib diisi." };
    }

    kategoriLainnyaBersih = kategori_lainnya.trim().replace(/\s+/g, " ");

    if ([...kategoriLainnyaBersih].length > 100) {
      return { error: "Nama kategori lainnya maksimal 100 karakter." };
    }
  }

  return {
    namaBersih,
    kategori,
    kategoriLainnyaBersih,
  };
};

const getAllLokasi = async (req, res) => {
  try {
    const { search, kategori } = req.query;

    const lokasi = await lokasiService.getAllLokasi(
      search,
      kategori
    );

    res.status(200).json({
      message: "Data lokasi berhasil diambil.",
      data: lokasi,
    });
  } catch (error) {
    console.error("Get lokasi error:", error.message);

    res.status(500).json({
      message: "Terjadi kesalahan pada server.",
    });
  }
};

const createLokasi = async (req, res) => {
  try {
    const validasi = validateInputLokasi(req.body);

    if (validasi.error) {
      return res.status(400).json({
        message: validasi.error,
      });
    }

    const lokasi = await lokasiService.createLokasi(
      validasi.namaBersih,
      validasi.kategori,
      validasi.kategoriLainnyaBersih
    );

    await catatLogAktivitas({
      jenis: "kelola_inventaris",
      aksi: "Tambah Lokasi Baru",
      user: req.user,
      namaTarget: lokasi.nama_lokasi,
      ringkasan: `Menambahkan lokasi ruangan ${lokasi.nama_lokasi}`,
      detail: {
        aksi: "Tambah Lokasi Baru",
        nama_lokasi: lokasi.nama_lokasi,
        kategori: lokasi.kategori,
        kategori_lainnya: lokasi.kategori_lainnya,
        nama_petugas: req.user?.nama || null,
      },
    });

    return res.status(201).json({
      message: "Lokasi berhasil ditambahkan.",
      data: lokasi,
    });
  } catch (error) {
    console.error("Create lokasi error:", error.message);

    return res.status(error.statusCode || 500).json({
      message: error.statusCode
        ? error.message
        : "Terjadi kesalahan pada server.",
    });
  }
};

const updateLokasi = async (req, res) => {
  try {
    const idLokasi = parsePositiveId(req.params.id);

    if (!idLokasi) {
      return res.status(400).json({
        message: "ID lokasi tidak valid.",
      });
    }

    const validasi = validateInputLokasi(req.body);

    if (validasi.error) {
      return res.status(400).json({
        message: validasi.error,
      });
    }

    const lokasi = await lokasiService.updateLokasi(
      idLokasi,
      validasi.namaBersih,
      validasi.kategori,
      validasi.kategoriLainnyaBersih
    );

    if (!lokasi) {
      return res.status(404).json({
        message: "Lokasi tidak ditemukan.",
      });
    }

    await catatLogAktivitas({
      jenis: "kelola_inventaris",
      aksi: "Perbarui Data Lokasi",
      user: req.user,
      namaTarget: lokasi.nama_lokasi,
      ringkasan: `Memperbarui data lokasi ruangan ${lokasi.nama_lokasi}`,
      detail: {
        aksi: "Perbarui Data Lokasi",
        nama_lokasi: lokasi.nama_lokasi,
        kategori: lokasi.kategori,
        kategori_lainnya: lokasi.kategori_lainnya,
        nama_petugas: req.user?.nama || null,
      },
    });

    return res.status(200).json({
      message: "Lokasi berhasil diperbarui.",
      data: lokasi,
    });
  } catch (error) {
    console.error("Update lokasi error:", error.message);

    return res.status(error.statusCode || 500).json({
      message: error.statusCode
        ? error.message
        : "Terjadi kesalahan pada server.",
    });
  }
};

const deleteLokasi = async (req, res) => {
  try {
    const idLokasi = parsePositiveId(req.params.id);

    const {
      password,
      alasan,
      keterangan,
    } = req.body || {};

    // 1. Validasi ID lokasi
    if (!idLokasi) {
      return res.status(400).json({
        message: "ID lokasi tidak valid.",
      });
    }

    // 2. Validasi password
    if (
      typeof password !== "string" ||
      password.trim().length === 0
    ) {
      return res.status(400).json({
        message: "Password wajib diisi untuk menghapus lokasi.",
      });
    }

    // 3. Validasi alasan penghapusan
    const daftarAlasan = [
      "kesalahan_input",
      "data_duplikat",
      "lainnya",
    ];

    if (
      typeof alasan !== "string" ||
      !daftarAlasan.includes(alasan)
    ) {
      return res.status(400).json({
        message: "Alasan penghapusan tidak valid.",
      });
    }

    // 4. Validasi keterangan
    if (
      keterangan !== undefined &&
      keterangan !== null &&
      typeof keterangan !== "string"
    ) {
      return res.status(400).json({
        message: "Keterangan harus berupa teks.",
      });
    }

    const keteranganBersih =
      typeof keterangan === "string"
        ? keterangan.trim()
        : "";

    if (keteranganBersih.length > 500) {
      return res.status(400).json({
        message: "Keterangan maksimal 500 karakter.",
      });
    }

    if (alasan === "lainnya" && !keteranganBersih) {
      return res.status(400).json({
        message: "Keterangan wajib diisi jika memilih alasan lainnya.",
      });
    }

    // 5. Ambil hash password pengguna berdasarkan NIP dari token
    const [userRows] = await db.query(
      `SELECT password_hash
       FROM users
       WHERE nip = ? AND is_active = 1
       LIMIT 1`,
      [req.user.nip]
    );

    if (userRows.length === 0) {
      return res.status(401).json({
        message: "Akun pengguna tidak ditemukan atau tidak aktif.",
      });
    }

    // 6. Verifikasi password
    const passwordValid = await bcrypt.compare(
      password,
      userRows[0].password_hash
    );

    if (!passwordValid) {
      return res.status(401).json({
        message: "Password yang dimasukkan tidak sesuai.",
      });
    }

    // 7. Jalankan penghapusan lokasi
    const result = await lokasiService.deleteLokasi({
      idLokasi,
      alasan,
      keterangan: keteranganBersih || null,
      nipPenghapus: req.user.nip,
    });

    return res.status(200).json({
      message: "Lokasi berhasil dihapus secara permanen.",
      data: result,
    });

  } catch (error) {
    console.error("Error delete lokasi:", error.message);

    if (error.code === "LOKASI_NOT_FOUND") {
      return res.status(404).json({
        message: error.message,
      });
    }

    if (
      error.code === "LOKASI_HAS_STOCK" ||
      error.code === "LOKASI_HAS_REFERENCE"
    ) {
      return res.status(409).json({
        message: error.message,
      });
    }

    if (error.code === "USER_NOT_FOUND") {
      return res.status(401).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Terjadi kesalahan saat menghapus lokasi.",
    });
  }
};

module.exports = {
  getAllLokasi,
  createLokasi,
  updateLokasi,
  deleteLokasi,
};