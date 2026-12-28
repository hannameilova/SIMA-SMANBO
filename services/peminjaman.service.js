const crypto = require("crypto");
const db = require("../config/database");

const buatError = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// Mengambil daftar aset ringkas untuk dropdown form peminjaman (khusus stok aktif kondisi baik)
const getAsetUntukPeminjaman = async () => {
    const [rows] = await db.query(`
        SELECT
            b.id_barang,
            b.kode_barang,
            b.nama_barang,
            b.kategori,
            GREATEST(
                COALESCE(
                    (
                        SELECT SUM(s.jumlah)
                        FROM stok_lokasi s
                        JOIN pengadaan_barang pb
                            ON s.id_pengadaan = pb.id_pengadaan
                        WHERE pb.id_barang = b.id_barang
                          AND s.status_penggunaan = 'aktif'
                          AND s.kondisi = 'baik'
                    ),
                    0
                ) -
                COALESCE(
                    (
                        SELECT SUM(p.jumlah_pinjam)
                        FROM peminjaman p
                        WHERE p.id_barang = b.id_barang
                          AND p.status = 'dipinjam'
                    ),
                    0
                ),
                0
            ) AS stok_tersedia
        FROM barang b
        ORDER BY b.nama_barang ASC
    `);

    return rows;
};

// Mengambil daftar lokasi untuk dropdown form peminjaman
const getLokasiUntukPeminjaman = async () => {
    const [rows] = await db.query(`
        SELECT
            id,
            nama_lokasi,
            kategori,
            kategori_lainnya
        FROM lokasi
        ORDER BY nama_lokasi ASC
    `);

    return rows;
};

// Mengambil seluruh data peminjaman
const getAllPeminjaman = async () => {
    const [rows] = await db.query(`
        SELECT
            p.id_peminjaman,
            p.kode_transaksi,
            p.id_barang,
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
            pg.tanggal_pengembalian,
            b.nama_barang,
            b.kategori AS kategori_barang,
            l.nama_lokasi AS lokasi_pakai,
            u.nama AS nama_petugas,
            (
                SELECT COALESCE(SUM(s.jumlah), 0)
                FROM stok_lokasi s
                JOIN pengadaan_barang pb
                    ON s.id_pengadaan = pb.id_pengadaan
                WHERE pb.id_barang = p.id_barang
                  AND s.status_penggunaan = 'aktif'
                  AND s.kondisi = 'baik'
            ) AS total_stok,
            (
                SELECT COALESCE(SUM(p2.jumlah_pinjam), 0)
                FROM peminjaman p2
                WHERE p2.id_barang = p.id_barang
                  AND p2.status = 'dipinjam'
            ) AS total_dipinjam,
            GREATEST(
                (
                    SELECT COALESCE(SUM(s.jumlah), 0)
                    FROM stok_lokasi s
                    JOIN pengadaan_barang pb
                        ON s.id_pengadaan = pb.id_pengadaan
                    WHERE pb.id_barang = p.id_barang
                      AND s.status_penggunaan = 'aktif'
                      AND s.kondisi = 'baik'
                ) -
                (
                    SELECT COALESCE(SUM(p2.jumlah_pinjam), 0)
                    FROM peminjaman p2
                    WHERE p2.id_barang = p.id_barang
                      AND p2.status = 'dipinjam'
                ),
                0
            ) AS stok_tersedia,
            CASE
                WHEN p.status = 'dipinjam'
                AND p.batas_pengembalian < NOW()
                THEN 1
                ELSE 0
            END AS terlambat
        FROM peminjaman p
        JOIN barang b
            ON p.id_barang = b.id_barang
        JOIN lokasi l
            ON p.id_lokasi_pakai = l.id
        JOIN users u
            ON p.id_user = u.id
        LEFT JOIN pengembalian pg
            ON pg.id_peminjaman = p.id_peminjaman
        ORDER BY p.created_at DESC, p.id_peminjaman DESC
    `);

    return rows;
};


// Mengambil detail peminjaman berdasarkan ID
const getPeminjamanById = async (id) => {
    const [rows] = await db.query(`
        SELECT
            p.id_peminjaman,
            p.kode_transaksi,
            p.id_barang,
            p.id_user,
            p.id_lokasi_pakai,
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
            p.updated_at,
            b.nama_barang,
            b.kategori AS kategori_barang,
            l.nama_lokasi AS lokasi_pakai,
            u.nama AS nama_petugas,
            pg.id_pengembalian,
            pg.tanggal_pengembalian
        FROM peminjaman p
        JOIN barang b
            ON p.id_barang = b.id_barang
        JOIN lokasi l
            ON p.id_lokasi_pakai = l.id
        JOIN users u
            ON p.id_user = u.id
        LEFT JOIN pengembalian pg
            ON p.id_peminjaman = pg.id_peminjaman
        WHERE p.id_peminjaman = ?
    `, [id]);

    return rows[0] || null;
};


// Membuat data peminjaman
const createPeminjaman = async (data, idUser) => {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw buatError("Data peminjaman tidak valid.", 400);
    }

    const {
        id_barang,
        id_lokasi_pakai,
        nama_peminjam,
        kategori_peminjam,
        kategori_peminjam_lainnya,
        nomor_surat,
        keperluan,
        jumlah_pinjam,
        tanggal_pinjam,
        jam_pinjam,
        batas_pengembalian,
        jam_batas_pengembalian,
        tanggal_kembali,
        jam_kembali,
    } = data;

    // 1. Validasi input numerik
    const idBarang = Number(id_barang);
    const idLokasiPakai = Number(id_lokasi_pakai);
    const jumlah = Number(jumlah_pinjam);
    const idPetugas = Number(idUser);

    if (
        !Number.isInteger(idBarang) || idBarang <= 0 ||
        !Number.isInteger(idLokasiPakai) || idLokasiPakai <= 0 ||
        !Number.isInteger(idPetugas) || idPetugas <= 0
    ) {
        throw buatError("Data barang, lokasi, atau petugas tidak valid.", 400);
    }

    // Validasi tipe string sebelum .trim()
    if (typeof nama_peminjam !== "string") {
        throw buatError("Nama peminjam wajib berupa teks.", 400);
    }

    if (typeof keperluan !== "string") {
        throw buatError("Keperluan peminjaman wajib berupa teks.", 400);
    }

    const namaPeminjamBersih = nama_peminjam.trim();
    const keperluanBersih = keperluan.trim();

    if (
        !namaPeminjamBersih ||
        !kategori_peminjam ||
        !keperluanBersih
    ) {
        throw buatError("Nama peminjam, kategori, dan keperluan wajib diisi.", 400);
    }

    if ([...namaPeminjamBersih].length > 150) {
        throw buatError("Nama peminjam maksimal 150 karakter.", 400);
    }

    if ([...keperluanBersih].length > 2000) {
        throw buatError("Keperluan peminjaman maksimal 2000 karakter.", 400);
    }

    if (!Number.isInteger(jumlah) || jumlah <= 0) {
        throw buatError("Jumlah barang harus berupa angka bulat lebih dari 0.", 400);
    }

    // 2. Validasi kategori peminjam
    const kategoriValid = ["Guru", "OSIS/MPK", "Lainnya"];

    if (!kategoriValid.includes(kategori_peminjam)) {
        throw buatError("Kategori peminjam tidak valid.", 400);
    }

    let kategoriLainnyaBersih = null;

    if (kategori_peminjam === "Lainnya") {
        if (
            typeof kategori_peminjam_lainnya !== "string" ||
            !kategori_peminjam_lainnya.trim()
        ) {
            throw buatError("Kategori peminjam lainnya wajib diisi.", 400);
        }

        kategoriLainnyaBersih = kategori_peminjam_lainnya.trim();

        if ([...kategoriLainnyaBersih].length > 100) {
            throw buatError("Kategori peminjam lainnya maksimal 100 karakter.", 400);
        }
    }

    let nomorSuratBersih = null;

    if (kategori_peminjam !== "Guru") {
        if (typeof nomor_surat !== "string" || !nomor_surat.trim()) {
            throw buatError("Nomor surat pengajuan wajib diisi.", 400);
        }

        nomorSuratBersih = nomor_surat.trim();

        if ([...nomorSuratBersih].length > 100) {
            throw buatError("Nomor surat maksimal 100 karakter.", 400);
        }
    } else if (nomor_surat !== undefined && nomor_surat !== null && nomor_surat !== "") {
        if (typeof nomor_surat !== "string") {
            throw buatError("Nomor surat harus berupa teks.", 400);
        }
        nomorSuratBersih = nomor_surat.trim() || null;
        if (nomorSuratBersih && [...nomorSuratBersih].length > 100) {
            throw buatError("Nomor surat maksimal 100 karakter.", 400);
        }
    }

    // 3. Validasi tanggal dan jam
    const formatTanggal = (value, namaField) => {
        if (typeof value !== "string") {
            throw buatError(
                `${namaField} harus menggunakan format YYYY-MM-DD.`,
                400
            );
        }

        const tanggal = value.trim();

        if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) {
            throw buatError(
                `${namaField} harus menggunakan format YYYY-MM-DD.`,
                400
            );
        }

        const [tahun, bulan, hari] = tanggal.split("-").map(Number);

        const tanggalValid = new Date(
            Date.UTC(tahun, bulan - 1, hari)
        );

        if (
            tanggalValid.getUTCFullYear() !== tahun ||
            tanggalValid.getUTCMonth() !== bulan - 1 ||
            tanggalValid.getUTCDate() !== hari
        ) {
            throw buatError(`${namaField} tidak valid.`, 400);
        }

        return tanggal;
    };

    const formatJam = (value, namaField, opsional = false) => {
        if (value === undefined || value === null || value === "") {
            if (opsional) {
                return "23:59:59";
            }
            throw buatError(
                `${namaField} harus menggunakan format HH:mm.`,
                400
            );
        }

        if (typeof value !== "string") {
            throw buatError(
                `${namaField} harus menggunakan format HH:mm.`,
                400
            );
        }

        const jam = value.trim();

        if (!jam && opsional) {
            return "23:59:59";
        }

        if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(jam)) {
            throw buatError(
                `${namaField} harus menggunakan format HH:mm.`,
                400
            );
        }

        return `${jam}:00`;
    };

    const tglBatasRaw =
        batas_pengembalian !== undefined ? batas_pengembalian : tanggal_kembali;
    const jamBatasRaw =
        jam_batas_pengembalian !== undefined ? jam_batas_pengembalian : jam_kembali;

    const tanggalPinjamFormatted = formatTanggal(tanggal_pinjam, "Tanggal pinjam");
    const tanggalPinjam =
        `${tanggalPinjamFormatted} ` +
        `${formatJam(jam_pinjam, "Jam pinjam")}`;

    const batasPengembalian =
        `${formatTanggal(tglBatasRaw, "Tanggal pengembalian")} ` +
        `${formatJam(jamBatasRaw, "Jam pengembalian", true)}`;

    if (batasPengembalian <= tanggalPinjam) {
        throw buatError(
            "Waktu pengembalian harus setelah waktu peminjaman.",
            400
        );
    }

    // 4. Memulai transaksi database
    const connection = await db.getConnection();

    let transactionStarted = false;

    try {
        await connection.beginTransaction();
        transactionStarted = true;

        // Pastikan barang terdaftar
        const [barangRows] = await connection.query(
            `SELECT id_barang
             FROM barang
             WHERE id_barang = ?
             LIMIT 1
             FOR UPDATE`,
            [idBarang]
        );

        if (barangRows.length === 0) {
            throw buatError("Data aset tidak ditemukan.", 404);
        }

        // Pastikan lokasi penggunaan terdaftar
        const [lokasiRows] = await connection.query(
            `SELECT id
             FROM lokasi
             WHERE id = ?
             LIMIT 1`,
            [idLokasiPakai]
        );

        if (lokasiRows.length === 0) {
            throw buatError("Lokasi pemakaian tidak ditemukan.", 404);
        }

        // Hanya hitung stok aktif berkondisi baik yang layak dipinjam
        const [stokRows] = await connection.query(`
            SELECT
                s.id_stok,
                s.jumlah
            FROM stok_lokasi s
            JOIN pengadaan_barang pb
                ON s.id_pengadaan = pb.id_pengadaan
            WHERE pb.id_barang = ?
              AND s.status_penggunaan = 'aktif'
              AND s.kondisi = 'baik'
            FOR UPDATE
        `, [idBarang]);

        const totalStok = stokRows.reduce(
            (total, stok) => total + Number(stok.jumlah),
            0
        );

        const [pinjamanRows] = await connection.query(`
            SELECT
                COALESCE(SUM(jumlah_pinjam), 0) AS total_dipinjam
            FROM peminjaman
            WHERE id_barang = ?
              AND status = 'dipinjam'
            FOR UPDATE
        `, [idBarang]);

        const totalDipinjam = Number(
            pinjamanRows[0].total_dipinjam
        );

        const stokTersedia = Math.max(0, totalStok - totalDipinjam);

        if (jumlah > stokTersedia) {
            throw buatError(
                `Stok layak pakai tidak mencukupi. Stok tersedia hanya ${stokTersedia} unit.`,
                400
            );
        }

        // 5. Membuat kode transaksi unik bebas bentrok milidetik
        const tahun = tanggalPinjamFormatted.substring(0, 4);
        const suffixAcak = crypto.randomInt(100, 1000);
        const kodeTransaksi = `PJM-${tahun}-${Date.now()}${suffixAcak}`;

        // 6. Menyimpan data peminjaman
        const [result] = await connection.query(`
            INSERT INTO peminjaman (
                kode_transaksi,
                id_barang,
                id_user,
                id_lokasi_pakai,
                nama_peminjam,
                kategori_peminjam,
                kategori_peminjam_lainnya,
                nomor_surat,
                keperluan,
                jumlah_pinjam,
                tanggal_pinjam,
                batas_pengembalian
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            kodeTransaksi,
            idBarang,
            idPetugas,
            idLokasiPakai,
            namaPeminjamBersih,
            kategori_peminjam,
            kategoriLainnyaBersih,
            nomorSuratBersih,
            keperluanBersih,
            jumlah,
            tanggalPinjam,
            batasPengembalian
        ]);

        await connection.commit();
        transactionStarted = false;

        return {
            id_peminjaman: result.insertId,
            kode_transaksi: kodeTransaksi,
            message: "Peminjaman berhasil dicatat."
        };

    } catch (error) {
        if (transactionStarted) {
            await connection.rollback();
        }

        throw error;

    } finally {
        connection.release();
    }
};

module.exports = {
    getAsetUntukPeminjaman,
    getLokasiUntukPeminjaman,
    getAllPeminjaman,
    getPeminjamanById,
    createPeminjaman,
};