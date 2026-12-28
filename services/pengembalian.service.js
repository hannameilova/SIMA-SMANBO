
const db = require("../config/database");

const buatError = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// Mencatat pengembalian barang
const createPengembalian = async (data, idUser) => {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw buatError("Data pengembalian tidak valid.", 400);
    }

    const {
        id_peminjaman,
        tanggal_pengembalian,
        jam_pengembalian,
        kondisi_pengembalian,
    } = data;

    // 1. Validasi input
    const idPeminjaman = Number(id_peminjaman);
    const idPetugas = Number(idUser);

    if (
        !Number.isInteger(idPeminjaman) ||
        idPeminjaman <= 0 ||
        !Number.isInteger(idPetugas) ||
        idPetugas <= 0
    ) {
        throw buatError("Data peminjaman atau petugas tidak valid.", 400);
    }

    const kondisiValid = ["baik", "rusak_ringan", "rusak_berat"];
    const kondisiAkhir =
        kondisi_pengembalian === undefined || kondisi_pengembalian === null || kondisi_pengembalian === ""
            ? "baik"
            : kondisi_pengembalian;

    if (typeof kondisiAkhir !== "string" || !kondisiValid.includes(kondisiAkhir)) {
        throw buatError("Kondisi barang saat pengembalian tidak valid.", 400);
    }

    // 2. Validasi tanggal dan jam
    if (typeof tanggal_pengembalian !== "string" || typeof jam_pengembalian !== "string") {
        throw buatError(
            "Tanggal dan jam pengembalian wajib diisi dengan format teks yang valid.",
            400
        );
    }

    const tanggal = tanggal_pengembalian.trim();
    const jam = jam_pengembalian.trim();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) {
        throw buatError(
            "Tanggal pengembalian harus menggunakan format YYYY-MM-DD.",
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
        throw buatError("Tanggal pengembalian tidak valid.", 400);
    }

    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(jam)) {
        throw buatError(
            "Jam pengembalian harus menggunakan format HH:mm.",
            400
        );
    }

    const tanggalPengembalian = `${tanggal} ${jam}:00`;
    const waktuPengembalianMs = new Date(`${tanggal}T${jam}:00+07:00`).getTime();

    // Tolak waktu pengembalian di masa depan (toleransi 5 menit untuk selisih detik jam klien/server)
    if (
        Number.isNaN(waktuPengembalianMs) ||
        waktuPengembalianMs > Date.now() + 5 * 60 * 1000
    ) {
        throw buatError(
            "Waktu pengembalian tidak boleh melebihi waktu saat ini.",
            400
        );
    }

    // 3. Memulai transaksi database
    const connection = await db.getConnection();

    let transactionStarted = false;

    try {
        await connection.beginTransaction();
        transactionStarted = true;

        const [peminjamanRows] = await connection.query(`
            SELECT
                id_peminjaman,
                id_barang,
                jumlah_pinjam,
                status,
                DATE_FORMAT(
                    tanggal_pinjam,
                    '%Y-%m-%d %H:%i:%s'
                ) AS tanggal_pinjam
            FROM peminjaman
            WHERE id_peminjaman = ?
            FOR UPDATE
        `, [idPeminjaman]);

        if (peminjamanRows.length === 0) {
            throw buatError("Data peminjaman tidak ditemukan.", 404);
        }

        const peminjaman = peminjamanRows[0];

        if (peminjaman.status !== "dipinjam") {
            throw buatError(
                "Peminjaman ini sudah dikembalikan sebelumnya.",
                409
            );
        }

        if (tanggalPengembalian <= peminjaman.tanggal_pinjam) {
            throw buatError(
                "Waktu pengembalian harus setelah waktu peminjaman.",
                400
            );
        }

        // 4. Jika barang dikembalikan dalam kondisi rusak, sesuaikan kondisi pada stok_lokasi aktif
        if (kondisiAkhir !== "baik") {
            let sisaPenyesuaian = Number(peminjaman.jumlah_pinjam);

            const [stokBaikRows] = await connection.query(
                `SELECT
                    sl.id_stok,
                    sl.id_pengadaan,
                    sl.id_lokasi,
                    sl.jumlah
                 FROM stok_lokasi sl
                 INNER JOIN pengadaan_barang pb
                    ON pb.id_pengadaan = sl.id_pengadaan
                 WHERE pb.id_barang = ?
                   AND sl.status_penggunaan = 'aktif'
                   AND sl.kondisi = 'baik'
                   AND sl.jumlah > 0
                 ORDER BY sl.jumlah DESC, sl.id_stok ASC
                 FOR UPDATE`,
                [peminjaman.id_barang]
            );

            for (const baris of stokBaikRows) {
                if (sisaPenyesuaian <= 0) break;

                const potong = Math.min(sisaPenyesuaian, Number(baris.jumlah));

                await connection.query(
                    `UPDATE stok_lokasi
                     SET jumlah = jumlah - ?
                     WHERE id_stok = ?`,
                    [potong, baris.id_stok]
                );

                await connection.query(
                    `INSERT INTO stok_lokasi (
                        id_pengadaan,
                        id_lokasi,
                        jumlah,
                        kondisi,
                        status_penggunaan
                     ) VALUES (?, ?, ?, ?, 'aktif')
                     ON DUPLICATE KEY UPDATE
                        jumlah = stok_lokasi.jumlah + ?`,
                    [
                        baris.id_pengadaan,
                        baris.id_lokasi,
                        potong,
                        kondisiAkhir,
                        potong,
                    ]
                );

                sisaPenyesuaian -= potong;
            }
        }

        // 5. Menyimpan data pengembalian
        const [result] = await connection.query(`
            INSERT INTO pengembalian (
                id_peminjaman,
                id_user,
                tanggal_pengembalian
            )
            VALUES (?, ?, ?)
        `, [
            idPeminjaman,
            idPetugas,
            tanggalPengembalian
        ]);

        // 6. Memperbarui status peminjaman
        await connection.query(`
            UPDATE peminjaman
            SET status = 'dikembalikan'
            WHERE id_peminjaman = ?
              AND status = 'dipinjam'
        `, [idPeminjaman]);

        await connection.commit();
        transactionStarted = false;

        return {
            id_pengembalian: result.insertId,
            id_peminjaman: idPeminjaman,
            tanggal_pengembalian: tanggalPengembalian,
            kondisi_pengembalian: kondisiAkhir,
            message: "Pengembalian berhasil dicatat."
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
    createPengembalian,
};