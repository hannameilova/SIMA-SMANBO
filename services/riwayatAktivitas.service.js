const db = require("../config/database");

/**
 * Riwayat aktivitas dari tabel yang sudah ada. Tidak ada tabel baru.
 *
 * perubahan_data  : penghapusan_data
 * stok_opname     : stok_opname
 * perpindahan_aset: perpindahan_aset
 * peminjaman      : peminjaman
 * pengembalian    : pengembalian
 *
 * id aktivitas = `${jenis}:${id_sumber}`.
 * Amplop daftar: { items, pagination: { page, limit, total, total_pages } }.
 */

const JENIS = [
  "perubahan_data",
  "stok_opname",
  "perpindahan_aset",
  "peminjaman",
  "pengembalian",
];

const PAGE_BAWAAN = 1;
const LIMIT_BAWAAN = 6;
const LIMIT_MAKS = 100;
const PAGE_MAKS = 1000000;
const PANJANG_CARI_MAKS = 100;

const ZONA_WAKTU = "Asia/Jakarta";
const OFFSET_WIB = "+07:00";

const TEKS = "CAST(CONCAT_WS(' ',";

const TEKS_AKHIR =
  ") AS CHAR(4000) CHARACTER SET utf8mb4) COLLATE utf8mb4_unicode_ci";

const NAMA =
  "CAST(%s AS CHAR(150) CHARACTER SET utf8mb4) COLLATE utf8mb4_unicode_ci";

const PERAN =
  "CAST(%s AS CHAR(50) CHARACTER SET utf8mb4) COLLATE utf8mb4_unicode_ci";

// Terjemahan nilai enum dan status database.
const TERJEMAHAN_NILAI = {
  draft: "Draf",
  berlangsung: "Sedang berlangsung",
  selesai: "Selesai",
  aktif: "Aktif",
  nonaktif: "Tidak aktif",
  dipinjam: "Sedang dipinjam",
  dikembalikan: "Sudah dikembalikan",
  baik: "Baik",
  rusak_ringan: "Rusak ringan",
  rusak_berat: "Rusak berat",
  habis_pakai: "Habis pakai",
  tidak_habis_pakai: "Tidak habis pakai",
  guru: "Guru",
  "osis/mpk": "OSIS/MPK",
  lainnya: "Lainnya",
  sesuai: "Sesuai",
  tidak_sesuai: "Tidak sesuai",
  layak: "Layak pakai",
  tidak_layak: "Tidak layak pakai",
  dipindah_ke_gudang: "Dipindah ke gudang",
  penghapusan_data: "Penghapusan data",
};

/**
 * Query daftar aktivitas.
 */
const CABANG = {
  perubahan_data: `
    SELECT
      'perubahan_data' AS jenis,
      h.id_penghapusan AS id_sumber,
      h.waktu_penghapusan AS waktu,
      u.id AS id_user,
      ${NAMA.replace("%s", "h.nama_penghapus")} AS nama,
      ${PERAN.replace("%s", "u.role")} AS role,
      ${TEKS}
        'perubahan_data',
        h.jenis_data,
        h.kode_data,
        h.nama_data,
        h.alasan,
        h.keterangan,
        h.nama_penghapus,
        u.nama,
        u.role
      ${TEKS_AKHIR} AS teks_cari
    FROM penghapusan_data h
    LEFT JOIN users u
      ON u.nip = (h.nip_penghapus COLLATE utf8mb4_unicode_ci)
  `,

  stok_opname: `
    SELECT
      'stok_opname' AS jenis,
      so.id_opname AS id_sumber,
      COALESCE(so.tanggal_selesai, so.tanggal_mulai) AS waktu,
      so.id_user AS id_user,
      ${NAMA.replace("%s", "u.nama")} AS nama,
      ${PERAN.replace("%s", "u.role")} AS role,
      ${TEKS}
        'stok_opname',
        l.nama_lokasi,
        so.status,
        u.nama,
        u.role
      ${TEKS_AKHIR} AS teks_cari
    FROM stok_opname so
    LEFT JOIN users u
      ON u.id = so.id_user
    LEFT JOIN lokasi l
      ON l.id = so.id_lokasi
  `,

  perpindahan_aset: `
    SELECT
      'perpindahan_aset' AS jenis,
      p.id_perpindahan AS id_sumber,
      p.tanggal_perpindahan AS waktu,
      p.id_user AS id_user,
      ${NAMA.replace("%s", "u.nama")} AS nama,
      ${PERAN.replace("%s", "u.role")} AS role,
      ${TEKS}
        'perpindahan_aset',
        p.nomor_mutasi,
        p.alasan,
        p.keterangan,
        b.kode_barang,
        b.nama_barang,
        la.nama_lokasi,
        lt.nama_lokasi,
        u.nama,
        u.role
      ${TEKS_AKHIR} AS teks_cari
    FROM perpindahan_aset p
    LEFT JOIN users u
      ON u.id = p.id_user
    LEFT JOIN barang b
      ON b.id_barang = p.id_barang
    LEFT JOIN lokasi la
      ON la.id = p.id_lokasi_asal
    LEFT JOIN lokasi lt
      ON lt.id = p.id_lokasi_tujuan
  `,

  peminjaman: `
    SELECT
      'peminjaman' AS jenis,
      p.id_peminjaman AS id_sumber,
      p.tanggal_pinjam AS waktu,
      p.id_user AS id_user,
      ${NAMA.replace("%s", "u.nama")} AS nama,
      ${PERAN.replace("%s", "u.role")} AS role,
      ${TEKS}
        'peminjaman',
        p.kode_transaksi,
        p.nama_peminjam,
        p.kategori_peminjam,
        p.kategori_peminjam_lainnya,
        p.nomor_surat,
        p.keperluan,
        p.status,
        b.kode_barang,
        b.nama_barang,
        l.nama_lokasi,
        u.nama,
        u.role
      ${TEKS_AKHIR} AS teks_cari
    FROM peminjaman p
    LEFT JOIN users u
      ON u.id = p.id_user
    LEFT JOIN barang b
      ON b.id_barang = p.id_barang
    LEFT JOIN lokasi l
      ON l.id = p.id_lokasi_pakai
  `,

  pengembalian: `
    SELECT
      'pengembalian' AS jenis,
      pg.id_pengembalian AS id_sumber,
      pg.tanggal_pengembalian AS waktu,
      pg.id_user AS id_user,
      ${NAMA.replace("%s", "u.nama")} AS nama,
      ${PERAN.replace("%s", "u.role")} AS role,
      ${TEKS}
        'pengembalian',
        p.kode_transaksi,
        p.nama_peminjam,
        p.keperluan,
        b.kode_barang,
        b.nama_barang,
        l.nama_lokasi,
        u.nama,
        u.role
      ${TEKS_AKHIR} AS teks_cari
    FROM pengembalian pg
    LEFT JOIN users u
      ON u.id = pg.id_user
    LEFT JOIN peminjaman p
      ON p.id_peminjaman = pg.id_peminjaman
    LEFT JOIN barang b
      ON b.id_barang = p.id_barang
    LEFT JOIN lokasi l
      ON l.id = p.id_lokasi_pakai
  `,
};

/**
 * Query detail aktivitas.
 * ID relasi diganti dengan nama/keterangan yang lebih mudah dipahami.
 */
const DETAIL_SQL = {
  perubahan_data: `
    SELECT
      jenis_data,
      kode_data,
      nama_data,
      alasan,
      keterangan,
      nama_penghapus,
      waktu_penghapusan
    FROM penghapusan_data
    WHERE id_penghapusan = ?
    LIMIT 1
  `,

  stok_opname: `
    SELECT
      l.nama_lokasi,
      u.nama AS nama_petugas,
      so.tanggal_mulai,
      so.tanggal_selesai,
      so.status,
      so.created_at,
      so.updated_at
    FROM stok_opname so
    LEFT JOIN users u
      ON u.id = so.id_user
    LEFT JOIN lokasi l
      ON l.id = so.id_lokasi
    WHERE so.id_opname = ?
    LIMIT 1
  `,

  perpindahan_aset: `
    SELECT
      p.nomor_mutasi,
      b.kode_barang,
      b.nama_barang,
      p.tanggal_perpindahan,
      la.nama_lokasi AS lokasi_asal,
      lt.nama_lokasi AS lokasi_tujuan,
      p.jumlah_dipindahkan,
      p.jumlah_asal_sebelum,
      p.jumlah_asal_sesudah,
      p.jumlah_tujuan_sebelum,
      p.jumlah_tujuan_sesudah,
      p.alasan,
      p.keterangan,
      p.tandai_tidak_layak,
      u.nama AS nama_petugas,
      p.created_at
    FROM perpindahan_aset p
    LEFT JOIN barang b
      ON b.id_barang = p.id_barang
    LEFT JOIN lokasi la
      ON la.id = p.id_lokasi_asal
    LEFT JOIN lokasi lt
      ON lt.id = p.id_lokasi_tujuan
    LEFT JOIN users u
      ON u.id = p.id_user
    WHERE p.id_perpindahan = ?
    LIMIT 1
  `,

  peminjaman: `
    SELECT
      p.kode_transaksi,
      b.kode_barang,
      b.nama_barang,
      u.nama AS nama_petugas,
      l.nama_lokasi AS lokasi_penggunaan,
      p.nama_peminjam,
      p.kategori_peminjam,
      p.kategori_peminjam_lainnya,
      p.nomor_surat,
      p.keperluan,
      p.jumlah_pinjam,
      p.tanggal_pinjam,
      p.batas_pengembalian,
      p.status,
      p.created_at,
      p.updated_at
    FROM peminjaman p
    LEFT JOIN barang b
      ON b.id_barang = p.id_barang
    LEFT JOIN users u
      ON u.id = p.id_user
    LEFT JOIN lokasi l
      ON l.id = p.id_lokasi_pakai
    WHERE p.id_peminjaman = ?
    LIMIT 1
  `,

  pengembalian: `
    SELECT
      p.kode_transaksi,
      p.nama_peminjam,
      p.keperluan,
      b.kode_barang,
      b.nama_barang,
      l.nama_lokasi AS lokasi_penggunaan,
      u.nama AS nama_petugas,
      pg.tanggal_pengembalian,
      pg.created_at
    FROM pengembalian pg
    LEFT JOIN peminjaman p
      ON p.id_peminjaman = pg.id_peminjaman
    LEFT JOIN barang b
      ON b.id_barang = p.id_barang
    LEFT JOIN lokasi l
      ON l.id = p.id_lokasi_pakai
    LEFT JOIN users u
      ON u.id = pg.id_user
    WHERE pg.id_pengembalian = ?
    LIMIT 1
  `,
};

function buatError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function pad(angka) {
  return String(angka).padStart(2, "0");
}

// Mengambil komponen tanggal dan waktu berdasarkan WIB.
function ambilKomponenWIB(nilai) {
  let tanggal;

  if (nilai instanceof Date) {
    tanggal = nilai;
  } else if (typeof nilai === "string") {
    const mentah = nilai.trim();

    // DATETIME MySQL tanpa offset dianggap sudah tersimpan dalam WIB.
    const lokal =
      /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})(?:\.\d+)?$/.exec(
        mentah
      );

    if (lokal) {
      const hasil = {
        tahun: Number(lokal[1]),
        bulan: Number(lokal[2]),
        hari: Number(lokal[3]),
        jam: Number(lokal[4]),
        menit: Number(lokal[5]),
        detik: Number(lokal[6]),
        adaWaktu: true,
      };

      validasiKomponenTanggal(hasil);
      return hasil;
    }

    // DATE MySQL tanpa komponen waktu.
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(mentah);

    if (dateOnly) {
      const hasil = {
        tahun: Number(dateOnly[1]),
        bulan: Number(dateOnly[2]),
        hari: Number(dateOnly[3]),
        jam: 0,
        menit: 0,
        detik: 0,
        adaWaktu: false,
      };

      validasiKomponenTanggal(hasil);
      return hasil;
    }

    // Timestamp yang memiliki Z atau offset eksplisit.
    tanggal = new Date(mentah);
  } else {
    throw buatError("Waktu aktivitas tidak valid.", 500);
  }

  if (!(tanggal instanceof Date) || Number.isNaN(tanggal.getTime())) {
    throw buatError("Waktu aktivitas tidak valid.", 500);
  }

  // Konversi timestamp menjadi komponen waktu Jakarta.
  const bagian = new Intl.DateTimeFormat("en-GB", {
    timeZone: ZONA_WAKTU,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(tanggal);

  const hasil = {};

  bagian.forEach((item) => {
    if (item.type !== "literal") {
      hasil[item.type] = Number(item.value);
    }
  });

  return {
    tahun: hasil.year,
    bulan: hasil.month,
    hari: hasil.day,
    jam: hasil.hour,
    menit: hasil.minute,
    detik: hasil.second,
    adaWaktu: true,
  };
}

// Validasi komponen tanggal.
function validasiKomponenTanggal(waktu) {
  const { tahun, bulan, hari, jam, menit, detik } = waktu;

  const tanggal = new Date(Date.UTC(tahun, bulan - 1, hari));

  if (
    tanggal.getUTCFullYear() !== tahun ||
    tanggal.getUTCMonth() !== bulan - 1 ||
    tanggal.getUTCDate() !== hari ||
    bulan < 1 ||
    bulan > 12 ||
    jam < 0 ||
    jam > 23 ||
    menit < 0 ||
    menit > 59 ||
    detik < 0 ||
    detik > 59
  ) {
    throw buatError("Waktu aktivitas tidak valid.", 500);
  }
}

// Format timestamp ISO dengan offset WIB.
function formatWaktu(nilai) {
  const waktu = ambilKomponenWIB(nilai);

  if (!waktu.adaWaktu) {
    throw buatError("Waktu aktivitas tidak valid.", 500);
  }

  return `${waktu.tahun}-${pad(waktu.bulan)}-${pad(
    waktu.hari
  )}T${pad(waktu.jam)}:${pad(waktu.menit)}:${pad(
    waktu.detik
  )}${OFFSET_WIB}`;
}

// Format tanggal dan waktu agar mudah dibaca pengguna.
function formatTanggalWIB(nilai) {
  const waktu = ambilKomponenWIB(nilai);

  const tanggal = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(
    new Date(
      Date.UTC(
        waktu.tahun,
        waktu.bulan - 1,
        waktu.hari
      )
    )
  );

  if (!waktu.adaWaktu) {
    return tanggal;
  }

  return `${tanggal} • Pukul ${pad(
    waktu.jam
  )}.${pad(waktu.menit)} WIB`;
}

function keBilanganAman(nilai) {
  if (typeof nilai === "bigint") {
    if (
      nilai <= 0n ||
      nilai > BigInt(Number.MAX_SAFE_INTEGER)
    ) {
      return null;
    }

    return Number(nilai);
  }

  if (typeof nilai === "string" && /^\d+$/.test(nilai)) {
    if (nilai.length > 15) return null;
    nilai = Number(nilai);
  }

  if (
    typeof nilai === "number" &&
    Number.isSafeInteger(nilai) &&
    nilai > 0
  ) {
    return nilai;
  }

  return null;
}

function bacaBulat(nilai, nama, bawaan, maksimum) {
  if (nilai === undefined || nilai === null || nilai === "") {
    return bawaan;
  }

  if (
    typeof nilai !== "number" &&
    typeof nilai !== "string"
  ) {
    throw buatError(`${nama} tidak valid.`, 400);
  }

  if (typeof nilai === "string" && !/^\d+$/.test(nilai)) {
    throw buatError(`${nama} tidak valid.`, 400);
  }

  const angka = Number(nilai);

  if (
    !Number.isSafeInteger(angka) ||
    angka < 1 ||
    angka > maksimum
  ) {
    throw buatError(`${nama} tidak valid.`, 400);
  }

  return angka;
}

function bacaTanggal(nilai, nama) {
  if (nilai === undefined || nilai === null || nilai === "") {
    return null;
  }

  if (
    typeof nilai !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(nilai)
  ) {
    throw buatError(`${nama} tidak valid.`, 400);
  }

  const [tahun, bulan, hari] = nilai.split("-").map(Number);
  const tanggal = new Date(Date.UTC(tahun, bulan - 1, hari));

  if (
    tanggal.getUTCFullYear() !== tahun ||
    tanggal.getUTCMonth() !== bulan - 1 ||
    tanggal.getUTCDate() !== hari
  ) {
    throw buatError(`${nama} tidak valid.`, 400);
  }

  return nilai;
}

function bacaJenis(jenis) {
  if (
    jenis === undefined ||
    jenis === null ||
    jenis === "" ||
    jenis === "semua"
  ) {
    return [];
  }

  const mentah = Array.isArray(jenis) ? jenis : [jenis];
  const unik = [];

  mentah.forEach((item) => {
    const bagian =
      typeof item === "string" ? item.split(",") : [item];

    bagian.forEach((nilai) => {
      const id = typeof nilai === "string" ? nilai.trim() : "";

      if (!id) return;

      if (!JENIS.includes(id)) {
        throw buatError("Jenis aktivitas tidak valid.", 400);
      }

      if (!unik.includes(id)) {
        unik.push(id);
      }
    });
  });

  return unik;
}

function bacaPengguna(pengguna) {
  if (
    pengguna === undefined ||
    pengguna === null ||
    pengguna === "" ||
    pengguna === "semua"
  ) {
    return null;
  }

  if (
    typeof pengguna !== "number" &&
    typeof pengguna !== "string"
  ) {
    throw buatError("Filter pengguna tidak valid.", 400);
  }

  const id = keBilanganAman(pengguna);

  if (id === null) {
    throw buatError("Filter pengguna tidak valid.", 400);
  }

  return id;
}

function bacaFilter(params) {
  if (
    !params ||
    typeof params !== "object" ||
    Array.isArray(params)
  ) {
    throw buatError("Parameter riwayat aktivitas tidak valid.", 400);
  }

  const search =
    params.search === undefined || params.search === null
      ? ""
      : params.search;

  if (typeof search !== "string") {
    throw buatError("Kata pencarian tidak valid.", 400);
  }

  const kata = search.trim();

  if ([...kata].length > PANJANG_CARI_MAKS) {
    throw buatError("Kata pencarian tidak valid.", 400);
  }

  const dari = bacaTanggal(params.dari, "Tanggal awal");
  const sampai = bacaTanggal(params.sampai, "Tanggal akhir");

  if (dari && sampai && sampai < dari) {
    throw buatError(
      "Tanggal akhir tidak boleh lebih awal dari tanggal awal.",
      400
    );
  }

  const page = bacaBulat(
    params.page,
    "Halaman",
    PAGE_BAWAAN,
    PAGE_MAKS
  );

  const limit = bacaBulat(
    params.limit,
    "Limit",
    LIMIT_BAWAAN,
    LIMIT_MAKS
  );

  const offset = (page - 1) * limit;

  if (!Number.isSafeInteger(offset)) {
    throw buatError("Halaman tidak valid.", 400);
  }

  return {
    search: kata,
    jenis: bacaJenis(params.jenis),
    pengguna: bacaPengguna(params.pengguna),
    dari,
    sampai,
    page,
    limit,
    offset,
  };
}

function polaLike(kata) {
  return `%${kata.replace(/[\\%_]/g, "\\$&")}%`;
}

function sqlSumber(jenis) {
  const urutan = jenis.length
    ? JENIS.filter((id) => jenis.includes(id))
    : JENIS;

  return urutan
    .map((id) => CABANG[id])
    .join("\nUNION ALL\n");
}

function bangunDari(filter) {
  const kondisi = [];
  const nilai = [];

  if (filter.search) {
    kondisi.push(
      "(aktivitas.teks_cari LIKE ? ESCAPE '\\\\' OR CONCAT(aktivitas.jenis, ':', aktivitas.id_sumber) LIKE ? ESCAPE '\\\\')"
    );

    const pola = polaLike(filter.search);
    nilai.push(pola, pola);
  }

  if (filter.pengguna) {
    kondisi.push("aktivitas.id_user = ?");
    nilai.push(filter.pengguna);
  }

  if (filter.dari) {
    kondisi.push("aktivitas.waktu >= ?");
    nilai.push(`${filter.dari} 00:00:00`);
  }

  if (filter.sampai) {
    kondisi.push(
      "aktivitas.waktu < DATE_ADD(?, INTERVAL 1 DAY)"
    );

    nilai.push(`${filter.sampai} 00:00:00`);
  }

  const where =
    kondisi.length > 0
      ? `WHERE ${kondisi.join(" AND ")}`
      : "";

  return {
    sqlFrom: `FROM (${sqlSumber(filter.jenis)}) aktivitas ${where}`,
    nilai,
  };
}

function petakanItem(baris) {
  const idSumber = keBilanganAman(baris.id_sumber);

  if (!JENIS.includes(baris.jenis) || idSumber === null) {
    throw buatError(
      "Format data riwayat aktivitas tidak sesuai.",
      500
    );
  }

  let idUser = null;

  if (baris.id_user !== null && baris.id_user !== undefined) {
    idUser = keBilanganAman(baris.id_user);

    if (idUser === null) {
      throw buatError(
        "Format data riwayat aktivitas tidak sesuai.",
        500
      );
    }
  }

  if (
    baris.nama !== null &&
    baris.nama !== undefined &&
    typeof baris.nama !== "string"
  ) {
    throw buatError(
      "Format data riwayat aktivitas tidak sesuai.",
      500
    );
  }

  if (
    baris.role !== null &&
    baris.role !== undefined &&
    typeof baris.role !== "string"
  ) {
    throw buatError(
      "Format data riwayat aktivitas tidak sesuai.",
      500
    );
  }

  // ID sumber hanya diperlukan aplikasi untuk membuka detail.
  return {
    id: `${baris.jenis}:${idSumber}`,
    jenis: baris.jenis,
    id_sumber: idSumber,
    waktu: formatWaktu(baris.waktu),
    nama: baris.nama ?? null,
    role: baris.role ?? null,
  };
}

// Mengubah field tanggal dan waktu pada detail menjadi format WIB.
function normalisasiDetail(baris) {
  const hasil = {};

  const kolomTanggal =
    /^(tanggal_|waktu_|created_at$|updated_at$|diperiksa_pada$)/i;

  Object.entries(baris).forEach(([kunci, nilai]) => {
    if (nilai === undefined || nilai === null) {
      hasil[kunci] = null;
      return;
    }

    // Field tanggal dan waktu ditampilkan dalam format WIB.
    if (
      kolomTanggal.test(kunci) &&
      (nilai instanceof Date || typeof nilai === "string")
    ) {
      hasil[kunci] = formatTanggalWIB(nilai);
      return;
    }

    if (nilai instanceof Date) {
      hasil[kunci] = formatWaktu(nilai);
      return;
    }

    if (typeof nilai === "bigint") {
      const angka = keBilanganAman(nilai);

      hasil[kunci] =
        angka === null ? nilai.toString() : angka;

      return;
    }

    hasil[kunci] = nilai;
  });

  return hasil;
}

function parseIdAktivitas(id) {
  if (typeof id !== "string") {
    throw buatError("ID aktivitas tidak valid.", 400);
  }

  const cocok =
    /^(perubahan_data|stok_opname|perpindahan_aset|peminjaman|pengembalian):([1-9]\d*)$/.exec(
      id.trim()
    );

  if (!cocok || cocok[2].length > 15) {
    throw buatError("ID aktivitas tidak valid.", 400);
  }

  const idSumber = keBilanganAman(cocok[2]);

  if (idSumber === null) {
    throw buatError("ID aktivitas tidak valid.", 400);
  }

  return {
    jenis: cocok[1],
    idSumber,
  };
}

async function ambilBarisSumber(jenis, idSumber) {
  const [rows] = await db.query(
    DETAIL_SQL[jenis],
    [idSumber]
  );

  const baris = rows[0] || null;

  if (!baris) return null;

  // Detail stok opname beserta nama barang dan hasil pemeriksaan.
  if (jenis === "stok_opname") {
    const [items] = await db.query(
      `
        SELECT
          b.kode_barang,
          b.nama_barang,
          b.kategori,
          pb.tahun_pengadaan,
          l.nama_lokasi,
          sod.jumlah_sistem,
          sod.kondisi_sistem,
          sod.status_pemeriksaan,
          sod.catatan,
          sod.diperiksa_pada,
          sl.jumlah AS jumlah_stok_saat_ini,
          sl.kondisi AS kondisi_stok,
          sl.status_penggunaan,

          (
            SELECT JSON_ARRAYAGG(
              JSON_OBJECT(
                'kondisi', sok.kondisi,
                'jumlah_fisik', sok.jumlah_fisik
              )
            )
            FROM stok_opname_detail_kondisi sok
            WHERE sok.id_detail = sod.id_detail
          ) AS hasil_kondisi

        FROM stok_opname_detail sod

        LEFT JOIN stok_lokasi sl
          ON sl.id_stok = sod.id_stok

        LEFT JOIN pengadaan_barang pb
          ON pb.id_pengadaan = sl.id_pengadaan

        LEFT JOIN barang b
          ON b.id_barang = pb.id_barang

        LEFT JOIN lokasi l
          ON l.id = sl.id_lokasi

        WHERE sod.id_opname = ?
        ORDER BY sod.id_detail ASC
      `,
      [idSumber]
    );

    baris.items = items.map((item) => {
      let hasilKondisi = item.hasil_kondisi;

      if (typeof hasilKondisi === "string") {
        try {
          hasilKondisi = JSON.parse(hasilKondisi);
        } catch {
          hasilKondisi = [];
        }
      }

      return {
        ...item,
        hasil_kondisi: hasilKondisi || [],
      };
    });
  }

  return baris;
}

/**
 * Mengambil daftar aktivitas, terbaru lebih dulu.
 * Filter daftar dan COUNT memakai sqlFrom yang sama.
 */
async function getRiwayatAktivitas(params = {}) {
  const filter = bacaFilter(params);
  const { sqlFrom, nilai } = bangunDari(filter);

  const [countRows] = await db.query(
    `SELECT COUNT(*) AS total ${sqlFrom}`,
    nilai
  );

  const total = Number(countRows[0]?.total);

  if (!Number.isSafeInteger(total) || total < 0) {
    throw buatError(
      "Total riwayat aktivitas tidak valid.",
      500
    );
  }

  const [rows] = await db.query(
    `
      SELECT
        jenis,
        id_sumber,
        waktu,
        id_user,
        nama,
        role
      ${sqlFrom}
      ORDER BY waktu DESC, jenis ASC, id_sumber DESC
      LIMIT ? OFFSET ?
    `,
    [...nilai, filter.limit, filter.offset]
  );

  return {
    items: rows.map(petakanItem),
    pagination: {
      page: filter.page,
      limit: filter.limit,
      total,
      total_pages:
        total === 0 ? 0 : Math.ceil(total / filter.limit),
    },
  };
}

/**
 * Detail satu aktivitas.
 * Jenis hanya dipilih dari whitelist, id sumber sebagai parameter.
 */
async function getDetailAktivitas(id) {
  const { jenis, idSumber } = parseIdAktivitas(id);

  const [rows] = await db.query(
    `
      SELECT
        jenis,
        id_sumber,
        waktu,
        id_user,
        nama,
        role
      FROM (${CABANG[jenis]}) aktivitas
      WHERE aktivitas.id_sumber = ?
      LIMIT 1
    `,
    [idSumber]
  );

  if (rows.length === 0) {
    throw buatError("Aktivitas tidak ditemukan.", 404);
  }

  const baris = await ambilBarisSumber(jenis, idSumber);

  if (!baris) {
    throw buatError("Aktivitas tidak ditemukan.", 404);
  }

  return {
    ...petakanItem(rows[0]),
    detail: normalisasiDetail(baris),
  };
}

/**
 * Daftar pengguna untuk filter.
 * Kolom mengikuti tabel users.
 */
async function getPenggunaFilter() {
  const [rows] = await db.query(
    `
      SELECT id, nip, nama, role
      FROM users
      ORDER BY nama ASC, id ASC
    `
  );

  return rows.map((baris) => {
    const id = keBilanganAman(baris.id);

    if (
      id === null ||
      typeof baris.nama !== "string" ||
      typeof baris.role !== "string"
    ) {
      throw buatError(
        "Format data pengguna tidak sesuai.",
        500
      );
    }

    const pengguna = {
      id,
      nama: baris.nama,
      role: baris.role,
    };

    if (
      typeof baris.nip === "string" &&
      baris.nip.trim() !== ""
    ) {
      pengguna.nip = baris.nip;
    }

    return pengguna;
  });
}

module.exports = {
  getRiwayatAktivitas,
  getDetailAktivitas,
  getPenggunaFilter,
};