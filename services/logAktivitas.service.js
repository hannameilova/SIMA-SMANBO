const db = require("../config/database");

let tableReadyPromise = null;

const ensureLogTable = () => {
  if (!tableReadyPromise) {
    tableReadyPromise = db
      .query(
        `
          CREATE TABLE IF NOT EXISTS log_aktivitas (
            id_log BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
            jenis ENUM('kelola_inventaris', 'autentikasi')
              COLLATE utf8mb4_unicode_ci NOT NULL,
            aksi VARCHAR(100)
              COLLATE utf8mb4_unicode_ci NOT NULL,
            id_user INT UNSIGNED DEFAULT NULL,
            nama_user VARCHAR(150)
              COLLATE utf8mb4_unicode_ci DEFAULT NULL,
            role_user VARCHAR(50)
              COLLATE utf8mb4_unicode_ci DEFAULT NULL,
            kode_target VARCHAR(50)
              COLLATE utf8mb4_unicode_ci DEFAULT NULL,
            nama_target VARCHAR(150)
              COLLATE utf8mb4_unicode_ci DEFAULT NULL,
            ringkasan VARCHAR(255)
              COLLATE utf8mb4_unicode_ci NOT NULL,
            detail_json JSON DEFAULT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (id_log),
            KEY idx_log_jenis_waktu (jenis, created_at),
            KEY idx_log_user (id_user)
          ) ENGINE=InnoDB
            DEFAULT CHARSET=utf8mb4
            COLLATE=utf8mb4_unicode_ci
        `
      )
      .catch((error) => {
        tableReadyPromise = null;
        throw error;
      });
  }

  return tableReadyPromise;
};

const catatLogAktivitas = async (
  {
    jenis = "kelola_inventaris",
    aksi,
    user = null,
    kodeTarget = null,
    namaTarget = null,
    ringkasan,
    detail = null,
  },
  executor = null
) => {
  try {
    await ensureLogTable();

    const targetDb = executor || db;
    const idUser =
      user?.id && Number.isInteger(Number(user.id)) && Number(user.id) > 0
        ? Number(user.id)
        : null;
    const namaUser =
      typeof user?.nama === "string" && user.nama.trim()
        ? user.nama.trim()
        : null;
    const roleUser =
      typeof user?.role === "string" && user.role.trim()
        ? user.role.trim()
        : null;

    await targetDb.query(
      `
        INSERT INTO log_aktivitas (
          jenis,
          aksi,
          id_user,
          nama_user,
          role_user,
          kode_target,
          nama_target,
          ringkasan,
          detail_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        jenis,
        aksi,
        idUser,
        namaUser,
        roleUser,
        kodeTarget || null,
        namaTarget || null,
        ringkasan,
        detail ? JSON.stringify(detail) : null,
      ]
    );
  } catch (error) {
    console.error("Gagal mencatat log aktivitas:", error.message);
  }
};

module.exports = {
  ensureLogTable,
  catatLogAktivitas,
};
