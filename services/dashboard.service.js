const db = require("../config/database");
const riwayatAktivitasService = require("./riwayatAktivitas.service");

const ROLE_WAKASEK = "Wakasek Sarpras";

const AREA_DASHBOARD = [
  "Sarana",
  "Ruang Administrasi",
  "Lainnya",
];

const KATEGORI_BARANG = [
  "habis_pakai",
  "tidak_habis_pakai",
];

const LABEL_KATEGORI_BARANG = {
  habis_pakai: "Habis Pakai",
  tidak_habis_pakai: "Tidak Habis Pakai",
};

const LABEL_AKTIVITAS = {
  perubahan_data: {
    judul: "Penghapusan Data",
    deskripsi: "menghapus data",
  },
  kelola_inventaris: {
    judul: "Kelola Inventaris",
    deskripsi: "memperbarui data inventaris",
  },
  autentikasi: {
    judul: "Autentikasi",
    deskripsi: "masuk ke sistem",
  },
  stok_opname: {
    judul: "Stok Opname",
    deskripsi: "melakukan stok opname",
  },
  perpindahan_aset: {
    judul: "Perpindahan Aset",
    deskripsi: "melakukan perpindahan aset",
  },
  peminjaman: {
    judul: "Peminjaman Aset",
    deskripsi: "mencatat peminjaman aset",
  },
  pengembalian: {
    judul: "Pengembalian Aset",
    deskripsi: "mencatat pengembalian aset",
  },
};

const AREA_CASE = `
  CASE
    WHEN l.kategori IN ('Ruang Kelas', 'Ruang Penunjang') THEN 'Sarana'
    WHEN l.kategori = 'Ruang Administrasi' THEN 'Ruang Administrasi'
    ELSE 'Lainnya'
  END
`;

const toNumber = (value) => Number(value || 0);

const roundPercent = (bagian, total, decimals = 1) => {
  if (!total || total <= 0) {
    return 0;
  }

  const factor = 10 ** decimals;
  return Math.round((bagian / total) * 100 * factor) / factor;
};

const ensureAreas = (rows, mapper) => {
  const byArea = new Map(
    rows.map((row) => [row.area, mapper(row)])
  );

  return AREA_DASHBOARD.map((area) => {
    if (byArea.has(area)) {
      return byArea.get(area);
    }

    return mapper({ area, jumlah: 0, baik: 0, total: 0 });
  });
};

// Mengambil data pengguna yang sedang login.
const getPengguna = async (nip) => {
  const [rows] = await db.query(
    `
      SELECT nama, role
      FROM users
      WHERE nip = ?
        AND is_active = 1
      LIMIT 1
    `,
    [nip]
  );

  if (rows.length === 0) {
    return null;
  }

  return {
    nama: rows[0].nama,
    role: rows[0].role,
  };
};

// Mengubah waktu aktivitas menjadi WIB.
const formatWaktuDashboard = (nilai) => {
  if (!nilai) {
    return "-";
  }

  const tanggal = new Date(nilai);

  if (Number.isNaN(tanggal.getTime())) {
    return "-";
  }

  const waktu = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(tanggal);

  return `${waktu} WIB`;
};

// Mengambil lima aktivitas terbaru untuk Dashboard.
const getAktivitasTerbaru = async () => {
  const hasil =
    await riwayatAktivitasService.getRiwayatAktivitas({
      jenis: [
        "perubahan_data",
        "kelola_inventaris",
        "stok_opname",
        "perpindahan_aset",
        "peminjaman",
        "pengembalian",
      ],
      page: 1,
      limit: 5,
    });

  return (hasil.items || []).map((item) => {
    const label = LABEL_AKTIVITAS[item.jenis];
    const judul = item.aksi || label?.judul || "Aktivitas";
    const deskripsi = item.ringkasan
      ? `${item.nama || "Pengguna"} — ${item.ringkasan}`
      : item.nama
        ? `${item.nama} ${label?.deskripsi || "melakukan aktivitas"}`
        : `Pengguna ${label?.deskripsi || "melakukan aktivitas"}`;

    return {
      id: item.id,
      jenis: item.jenis,
      judul,
      deskripsi,
      waktu: formatWaktuDashboard(item.waktu),
    };
  });
};

// Mengambil ringkasan KPI inventaris.
const getRingkasanKpi = async () => {
  const [stokPromise, pinjamPromise] = await Promise.all([
    db.query(
      `
        SELECT
          COUNT(
            DISTINCT CASE
              WHEN sl.id_stok IS NOT NULL THEN b.id_barang
            END
          ) AS total_jenis_barang,

          COALESCE(SUM(sl.jumlah), 0) AS total_unit_fisik,

          COALESCE(
            SUM(
              CASE
                WHEN sl.kondisi = 'baik' THEN sl.jumlah
                ELSE 0
              END
            ),
            0
          ) AS total_baik,

          COALESCE(
            SUM(
              CASE
                WHEN sl.kondisi = 'rusak_ringan' THEN sl.jumlah
                ELSE 0
              END
            ),
            0
          ) AS total_rusak_ringan,

          COALESCE(
            SUM(
              CASE
                WHEN sl.kondisi = 'rusak_berat' THEN sl.jumlah
                ELSE 0
              END
            ),
            0
          ) AS total_rusak_berat

        FROM barang b
        LEFT JOIN pengadaan_barang pb
          ON pb.id_barang = b.id_barang
        LEFT JOIN stok_lokasi sl
          ON sl.id_pengadaan = pb.id_pengadaan
          AND sl.status_penggunaan = 'aktif'
      `
    ),
    db.query(
      `
        SELECT
          COALESCE(SUM(p.jumlah_pinjam), 0) AS jumlah_unit,
          COUNT(*) AS jumlah_transaksi,
          COUNT(DISTINCT p.id_lokasi_pakai) AS jumlah_ruangan
        FROM peminjaman p
        WHERE p.status = 'dipinjam'
      `
    ),
  ]);

  const stok = stokPromise[0][0];
  const pinjam = pinjamPromise[0][0];

  const totalUnitFisik = toNumber(stok.total_unit_fisik);
  const totalBaik = toNumber(stok.total_baik);
  const rusakRingan = toNumber(stok.total_rusak_ringan);
  const rusakBerat = toNumber(stok.total_rusak_berat);

  return {
    total_jenis_barang: toNumber(stok.total_jenis_barang),
    total_unit_fisik: totalUnitFisik,
    sedang_dipinjam: {
      jumlah: toNumber(pinjam.jumlah_unit),
      jumlah_transaksi: toNumber(pinjam.jumlah_transaksi),
      jumlah_ruangan: toNumber(pinjam.jumlah_ruangan),
    },
    perlu_perbaikan: {
      total: rusakRingan + rusakBerat,
      rusak_ringan: rusakRingan,
      rusak_berat: rusakBerat,
    },
    distribusi: {
      baik: totalBaik,
      rusak_ringan: rusakRingan,
      rusak_berat: rusakBerat,
      total: totalUnitFisik,
    },
  };
};

// Mengambil persentase kondisi aset per area.
const getKondisiPerArea = async () => {
  const [rows] = await db.query(
    `
      SELECT
        ${AREA_CASE} AS area,
        COALESCE(SUM(sl.jumlah), 0) AS total,
        COALESCE(
          SUM(
            CASE
              WHEN sl.kondisi = 'baik' THEN sl.jumlah
              ELSE 0
            END
          ),
          0
        ) AS baik
      FROM stok_lokasi sl
      INNER JOIN lokasi l
        ON l.id = sl.id_lokasi
      WHERE sl.status_penggunaan = 'aktif'
      GROUP BY ${AREA_CASE}
    `
  );

  return ensureAreas(rows, (row) => {
    const total = toNumber(row.total);
    const baik = toNumber(row.baik);

    return {
      area: row.area,
      persentase_baik: Math.round(
        roundPercent(baik, total, 1)
      ),
    };
  });
};

// Mengambil daftar peminjaman yang masih aktif.
const getPeminjamanAktif = async (limit = 5) => {
  const take = [3, 4, 5].includes(Number(limit))
    ? Number(limit)
    : 5;

  const [rows] = await db.query(
    `
      SELECT
        p.id_peminjaman,
        b.nama_barang,
        b.kode_barang,
        p.nama_peminjam,
        l.nama_lokasi AS lokasi,
        p.batas_pengembalian AS estimasi_kembali
      FROM peminjaman p
      INNER JOIN barang b
        ON b.id_barang = p.id_barang
      INNER JOIN lokasi l
        ON l.id = p.id_lokasi_pakai
      WHERE p.status = 'dipinjam'
      ORDER BY p.created_at DESC, p.id_peminjaman DESC
      LIMIT ?
    `,
    [take]
  );

  return rows.map((row) => ({
    id_peminjaman: row.id_peminjaman,
    nama_barang: row.nama_barang,
    kode_barang: row.kode_barang,
    nama_peminjam: row.nama_peminjam,
    lokasi: row.lokasi,
    estimasi_kembali: row.estimasi_kembali,
  }));
};

// Mengambil ketersediaan aset berdasarkan kategori.
const getKetersediaanPerKategori = async () => {
  const [[stokRows], [pinjamRows]] = await Promise.all([
    db.query(
      `
        SELECT
          b.kategori,
          COALESCE(SUM(sl.jumlah), 0) AS total_unit
        FROM barang b
        LEFT JOIN pengadaan_barang pb
          ON pb.id_barang = b.id_barang
        LEFT JOIN stok_lokasi sl
          ON sl.id_pengadaan = pb.id_pengadaan
          AND sl.status_penggunaan = 'aktif'
        GROUP BY b.kategori
      `
    ),
    db.query(
      `
        SELECT
          b.kategori,
          COALESCE(SUM(p.jumlah_pinjam), 0) AS dipinjam
        FROM peminjaman p
        INNER JOIN barang b
          ON b.id_barang = p.id_barang
        WHERE p.status = 'dipinjam'
        GROUP BY b.kategori
      `
    ),
  ]);

  const stokMap = new Map(
    stokRows.map((row) => [
      row.kategori,
      toNumber(row.total_unit),
    ])
  );

  const pinjamMap = new Map(
    pinjamRows.map((row) => [
      row.kategori,
      toNumber(row.dipinjam),
    ])
  );

  return KATEGORI_BARANG.map((kategori) => {
    const totalUnit = stokMap.get(kategori) || 0;
    const dipinjam = pinjamMap.get(kategori) || 0;
    const tersedia = Math.max(0, totalUnit - dipinjam);

    return {
      kategori,
      label: LABEL_KATEGORI_BARANG[kategori],
      total_unit: totalUnit,
      dipinjam,
      tersedia,
    };
  });
};

// Mengambil sebaran jumlah unit berdasarkan area.
const getSebaranUnit = async () => {
  const [rows] = await db.query(
    `
      SELECT
        ${AREA_CASE} AS area,
        COALESCE(SUM(sl.jumlah), 0) AS jumlah
      FROM stok_lokasi sl
      INNER JOIN lokasi l
        ON l.id = sl.id_lokasi
      WHERE sl.status_penggunaan = 'aktif'
      GROUP BY ${AREA_CASE}
    `
  );

  const mapped = ensureAreas(rows, (row) => ({
    kategori: row.area,
    jumlah: toNumber(row.jumlah),
  }));

  const total = mapped.reduce(
    (sum, item) => sum + item.jumlah,
    0
  );

  return mapped.map((item) => ({
    ...item,
    persentase: Math.round(
      roundPercent(item.jumlah, total, 1)
    ),
  }));
};

// Mengambil data stok opname terakhir.
const getStokOpnameTerakhir = async () => {
  const [sesiRows] = await db.query(
    `
      SELECT
        so.id_opname,
        so.tanggal_mulai,
        so.tanggal_selesai,
        so.status,
        l.nama_lokasi,
        u.nama AS nama_auditor,
        (
          SELECT COUNT(*)
          FROM stok_opname_detail d
          WHERE d.id_opname = so.id_opname
            AND d.status_pemeriksaan = 'ada_temuan'
        ) AS jumlah_selisih
      FROM stok_opname so
      INNER JOIN lokasi l
        ON l.id = so.id_lokasi
      LEFT JOIN users u
        ON u.id = so.id_user
      WHERE so.status = 'selesai'
        AND so.tanggal_selesai IS NOT NULL
      ORDER BY so.tanggal_selesai DESC, so.id_opname DESC
      LIMIT 1
    `
  );

  if (sesiRows.length === 0) {
    return {
      sesi_terakhir: null,
      jumlah_selisih: 0,
      jadwal_berikutnya: null,
    };
  }

  const sesi = sesiRows[0];

  const tanggalSelesai = sesi.tanggal_selesai
    ? new Date(sesi.tanggal_selesai)
    : null;

  let jadwalBerikutnya = null;

  if (
    tanggalSelesai &&
    !Number.isNaN(tanggalSelesai.getTime())
  ) {
    const next = new Date(tanggalSelesai);
    next.setMonth(next.getMonth() + 1);
    jadwalBerikutnya = next;
  }

  return {
    sesi_terakhir: {
      id_opname: sesi.id_opname,
      nama_lokasi: sesi.nama_lokasi,
      nama_auditor: sesi.nama_auditor || null,
      tanggal_mulai: sesi.tanggal_mulai,
      tanggal_selesai: sesi.tanggal_selesai,
      status: sesi.status,
    },
    jumlah_selisih: toNumber(sesi.jumlah_selisih),
    jadwal_berikutnya: jadwalBerikutnya,
  };
};

// Mengambil seluruh data Dashboard.
const getDashboard = async ({ nip, role }) => {
  const isWakasek = role === ROLE_WAKASEK;

  const tasks = [
    getPengguna(nip),
    getRingkasanKpi(),
    getKondisiPerArea(),
    getPeminjamanAktif(5),
    getKetersediaanPerKategori(),
    getSebaranUnit(),
    getAktivitasTerbaru(),
  ];

  // Stok opname terakhir hanya ditampilkan untuk Wakasek Sarpras.
  if (isWakasek) {
    tasks.push(getStokOpnameTerakhir());
  }

  const [
    pengguna,
    kpi,
    kondisiPerArea,
    daftarPinjam,
    ketersediaanPerKategori,
    sebaranUnit,
    aktivitasTerbaru,
    stokOpname,
  ] = await Promise.all(tasks);

  const totalDistribusi = kpi.distribusi.total;

  const data = {
    pengguna: pengguna || {
      nama: null,
      role,
    },

    kpi: {
      total_jenis_barang: kpi.total_jenis_barang,
      total_unit_fisik: kpi.total_unit_fisik,
      sedang_dipinjam: kpi.sedang_dipinjam,
      perlu_perbaikan: kpi.perlu_perbaikan,
    },

    distribusi_kondisi: {
      baik: {
        jumlah: kpi.distribusi.baik,
        persentase: roundPercent(
          kpi.distribusi.baik,
          totalDistribusi
        ),
      },

      rusak_ringan: {
        jumlah: kpi.distribusi.rusak_ringan,
        persentase: roundPercent(
          kpi.distribusi.rusak_ringan,
          totalDistribusi
        ),
      },

      rusak_berat: {
        jumlah: kpi.distribusi.rusak_berat,
        persentase: roundPercent(
          kpi.distribusi.rusak_berat,
          totalDistribusi
        ),
      },

      kondisi_per_area: kondisiPerArea,
    },

    sedang_dipinjam: {
      daftar: daftarPinjam,
      ketersediaan_per_kategori: ketersediaanPerKategori,
    },

    sebaran_unit: sebaranUnit,

    // Lima aktivitas terbaru dari service riwayat aktivitas.
    aktivitas_terbaru: aktivitasTerbaru,
  };

  if (isWakasek) {
    data.stok_opname = stokOpname;
  }

  return data;
};

module.exports = {
  getDashboard,
};