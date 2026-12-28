"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  LogIn,
  Package,
  Trash2,
  X,
} from "lucide-react";
import { getDetailAktivitas } from "@/lib/riwayat-aktivitas/service";

const TAMPILAN_IKON = {
  kelola_inventaris: {
    Ikon: Package,
    kotak: "bg-amber-50 text-amber-600",
    label: "Kelola Inventaris",
  },
  autentikasi: {
    Ikon: LogIn,
    kotak: "bg-indigo-50 text-indigo-600",
    label: "Autentikasi",
  },
  perpindahan_aset: {
    Ikon: ArrowLeftRight,
    kotak: "bg-blue-50 text-blue-600",
    label: "Perpindahan Aset",
  },
  stok_opname: {
    Ikon: ClipboardCheck,
    kotak: "bg-emerald-50 text-emerald-600",
    label: "Stok Opname",
  },
  peminjaman: {
    Ikon: Clock,
    kotak: "bg-sky-50 text-sky-600",
    label: "Peminjaman",
  },
  pengembalian: {
    Ikon: CheckCircle2,
    kotak: "bg-emerald-50 text-emerald-600",
    label: "Pengembalian",
  },
  perubahan_data: {
    Ikon: Trash2,
    kotak: "bg-violet-50 text-violet-600",
    label: "Penghapusan Data",
  },
};

// Terjemahan nama field database.
const TERJEMAHAN_LABEL = {
  created_at: "Dibuat Pada",
  updated_at: "Diperbarui Pada",

  nama_petugas: "Petugas",
  nama_penghapus: "Dihapus Oleh",

  nama_barang: "Nama Barang",
  kode_barang: "Kode Barang",

  nama_lokasi: "Nama Lokasi",
  lokasi_penggunaan: "Lokasi Penggunaan",
  lokasi_asal: "Lokasi Asal",
  lokasi_tujuan: "Lokasi Tujuan",

  kategori: "Kategori Barang",
  kategori_peminjam: "Kategori Peminjam",
  kategori_peminjam_lainnya: "Keterangan Kategori Peminjam",

  jenis_data: "Jenis Data",
  kode_data: "Kode Data",
  nama_data: "Nama Data",
  kode_target: "Kode Data",
  nama_target: "Nama Data",

  aksi: "Aksi",
  modul: "Modul",
  ringkasan: "Ringkasan",
  nip: "NIP",
  peran: "Peran",
  jumlah: "Jumlah Unit",
  daftar_barang: "Daftar Barang",
  kondisi_pengembalian: "Kondisi Pengembalian",

  alasan: "Alasan",
  keterangan: "Keterangan",

  waktu_penghapusan: "Waktu Penghapusan",
  nomor_mutasi: "Nomor Mutasi",
  kode_transaksi: "Kode Transaksi",
  nomor_surat: "Nomor Surat",
  keperluan: "Keperluan",

  jumlah_pinjam: "Jumlah Dipinjam",
  jumlah_dipindahkan: "Jumlah Dipindahkan",

  jumlah_asal_sebelum: "Stok Lokasi Asal Sebelum Dipindahkan",
  jumlah_asal_sesudah: "Stok Lokasi Asal Sesudah Dipindahkan",
  jumlah_tujuan_sebelum: "Stok Lokasi Tujuan Sebelum Dipindahkan",
  jumlah_tujuan_sesudah: "Stok Lokasi Tujuan Sesudah Dipindahkan",

  tandai_tidak_layak: "Tandai sebagai Tidak Layak Pakai",

  tanggal_mulai: "Tanggal Mulai",
  tanggal_selesai: "Tanggal Selesai",
  tanggal_perpindahan: "Waktu Perpindahan",
  tanggal_pinjam: "Waktu Peminjaman",
  batas_pengembalian: "Batas Pengembalian",
  tanggal_pengembalian: "Waktu Pengembalian",

  jumlah_sistem: "Jumlah Menurut Sistem",
  jumlah_stok_saat_ini: "Jumlah Stok Saat Ini",
  jumlah_fisik: "Jumlah Fisik",

  kondisi_sistem: "Kondisi Menurut Sistem",
  kondisi_stok: "Kondisi Stok Saat Ini",
  kondisi: "Kondisi Barang",

  status_pemeriksaan: "Hasil Pemeriksaan",
  status_penggunaan: "Status Penggunaan",
  status: "Status",

  catatan: "Catatan Pemeriksaan",
  diperiksa_pada: "Waktu Pemeriksaan",

  tahun_pengadaan: "Tahun Pengadaan",
  hasil_kondisi: "Rincian Kondisi Fisik",

  nama_peminjam: "Nama Peminjam",
};

// Terjemahan nilai dari database.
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
  tambah_aset: "Tambah aset baru",
  ubah_aset: "Perbarui data aset",
  tambah_pengadaan: "Tambah pengadaan stok",
  tambah_lokasi: "Tambah lokasi baru",
  ubah_lokasi: "Perbarui data lokasi",
  login: "Login pengguna",
};

/**
 * Mengubah nama field menjadi label yang mudah dipahami.
 */
function formatLabel(label) {
  const kunci = String(label)
    .replace(/([a-z])([A-Z])/g, "$1_$2")
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  if (TERJEMAHAN_LABEL[kunci]) {
    return TERJEMAHAN_LABEL[kunci];
  }

  // Jika belum ada terjemahannya, tampilkan tanpa underscore.
  return String(label)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (huruf) => huruf.toUpperCase());
}

const ZONA_WAKTU = "Asia/Jakarta";

/**
 * Mengubah nilai tanggal/waktu menjadi Date.
 * String datetime tanpa zona waktu dianggap sebagai waktu lokal WIB.
 */
function parseTanggal(nilai) {
  if (nilai instanceof Date) {
    return Number.isNaN(nilai.getTime())
      ? null
      : { date: nilai, hanyaTanggal: false };
  }

  if (typeof nilai !== "string") return null;

  const teks = nilai.trim();

  const polaTanggal = /^\d{4}-\d{2}-\d{2}$/;

  const polaTanggalWaktu =
    /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?$/i;

  const hanyaTanggal = polaTanggal.test(teks);

  if (!hanyaTanggal && !polaTanggalWaktu.test(teks)) {
    return null;
  }

  let nilaiISO;

  if (hanyaTanggal) {
    nilaiISO = `${teks}T00:00:00+07:00`;
  } else {
    const sudahAdaZona =
      /(?:Z|[+-]\d{2}:?\d{2})$/i.test(teks);

    const tanggalWaktu = teks.replace(" ", "T");

    nilaiISO = sudahAdaZona
      ? tanggalWaktu
      : `${tanggalWaktu}+07:00`;
  }

  const date = new Date(nilaiISO);

  if (Number.isNaN(date.getTime())) return null;

  return { date, hanyaTanggal };
}

/**
 * Menampilkan tanggal/waktu konsisten dalam zona WIB.
 */
function formatTanggalWaktuGMT7(nilai) {
  const hasilParse = parseTanggal(nilai);

  if (!hasilParse) return null;

  const { date, hanyaTanggal } = hasilParse;

  const tanggal = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: ZONA_WAKTU,
  }).format(date);

  if (hanyaTanggal) {
    return tanggal;
  }

  const waktu = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: ZONA_WAKTU,
  }).format(date);

  return `${tanggal} • Pukul ${waktu} WIB`;
}

/**
 * Mengubah nilai teknis menjadi bahasa manusia.
 */
function formatTeksManusia(nilai) {
  if (typeof nilai !== "string") return nilai;

  const kunci = nilai.trim().toLowerCase();

  if (TERJEMAHAN_NILAI[kunci]) {
    return TERJEMAHAN_NILAI[kunci];
  }

  // Menghilangkan underscore pada nilai yang belum diterjemahkan.
  if (nilai.includes("_")) {
    const kalimat = nilai.replace(/_+/g, " ").trim();

    return kalimat.charAt(0).toUpperCase() + kalimat.slice(1);
  }

  return nilai;
}

/**
 * Mengubah nilai menjadi tampilan yang mudah dibaca.
 * Mendukung string, angka, boolean, array, dan objek.
 */
function formatNilai(nilai, namaField = "") {
  if (
    nilai === null ||
    nilai === undefined ||
    nilai === ""
  ) {
    return "-";
  }

  // Khusus penanda tidak layak pakai.
  if (namaField === "tandai_tidak_layak") {
    return (
      nilai === true ||
      nilai === 1 ||
      nilai === "1" ||
      nilai === "true" ||
      nilai === "Ya"
    )
      ? "Ya"
      : "Tidak";
  }

  if (typeof nilai === "boolean") {
    return nilai ? "Ya" : "Tidak";
  }

  // Format tanggal/waktu.
  if (
    typeof nilai === "string" ||
    nilai instanceof Date
  ) {
    const tanggalTerformat = formatTanggalWaktuGMT7(nilai);

    if (tanggalTerformat) {
      return tanggalTerformat;
    }
  }

  // Format array menjadi beberapa rincian.
  if (Array.isArray(nilai)) {
    if (nilai.length === 0) {
      return "Tidak ada rincian";
    }

    return nilai
      .map((item, index) => {
        const isi = formatNilai(item);

        return `Rincian ${index + 1}\n${isi}`;
      })
      .join("\n\n");
  }

  // Format objek bertingkat.
  if (typeof nilai === "object") {
    return Object.entries(nilai)
      .filter(
        ([, value]) =>
          value !== null &&
          value !== undefined &&
          value !== ""
      )
      .map(([key, value]) => {
        return `${formatLabel(key)}: ${formatNilai(value, key)}`;
      })
      .join("\n");
  }

  // Terjemahkan nilai status dan enum.
  if (typeof nilai === "string") {
    return formatTeksManusia(nilai);
  }

  return String(nilai);
}

export default function DetailAktivitasDrawer({
  aktivitas,
  onTutup,
}) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retry, setRetry] = useState(0);

  const aktivitasId = aktivitas?.id || "";

  useEffect(() => {
    if (!aktivitasId) return;

    const controller = new AbortController();

    async function muatDetail() {
      setLoading(true);
      setError(null);
      setDetail(null);

      try {
        const response = await getDetailAktivitas(
          aktivitasId,
          controller.signal
        );

        if (controller.signal.aborted) return;

        setDetail(response.detail);
      } catch (err) {
        if (
          controller.signal.aborted ||
          err?.name === "AbortError"
        ) {
          return;
        }

        setError(
          err?.message || "Gagal memuat detail aktivitas."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    muatDetail();

    return () => controller.abort();
  }, [aktivitasId, retry]);

  // Mengunci scroll ketika drawer dibuka.
  useEffect(() => {
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onTutup();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [onTutup]);

  const tampilan =
    TAMPILAN_IKON[aktivitas?.jenis] || {
      Ikon: Clock,
      kotak: "bg-slate-50 text-slate-600",
      label: "Aktivitas",
    };

  const Ikon = tampilan.Ikon;

  // Menyaring informasi yang kosong.
  const entriDetail = detail
    ? Object.entries(detail).filter(
        ([, nilai]) =>
          nilai !== null &&
          nilai !== undefined &&
          nilai !== ""
      )
    : [];

  return (
    <div className="fixed inset-0 z-50" role="presentation">
      {/* Background drawer */}
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/40"
        onClick={onTutup}
        aria-label="Tutup detail aktivitas"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-detail-aktivitas"
        className="absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start gap-3 border-b border-slate-100 px-4 py-4 sm:px-5 sm:py-5">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tampilan.kotak}`}
          >
            <Ikon size={18} />
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-blue-600">
              {tampilan.label}
            </p>

            <h2
              id="judul-detail-aktivitas"
              className="mt-1 text-sm font-medium leading-6 text-slate-800"
            >
              {aktivitas?.judul || aktivitas?.ringkasan || tampilan.label}
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              {formatTanggalWaktuGMT7(aktivitas?.waktu) || "-"}
            </p>
          </div>

          <button
            type="button"
            onClick={onTutup}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Tutup"
          >
            <X size={18} />
          </button>
        </div>

        {/* Konten detail */}
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5">
          {/* Loading */}
          {loading && (
            <div className="animate-pulse space-y-4">
              <div className="h-4 w-32 rounded bg-slate-100" />
              <div className="h-20 rounded-xl bg-slate-100" />
              <div className="h-20 rounded-xl bg-slate-100" />
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-xl border border-red-100 bg-red-50 p-4">
              <p className="text-sm text-red-600">
                {error}
              </p>

              <button
                type="button"
                onClick={() => setRetry((prev) => prev + 1)}
                className="mt-3 text-sm font-semibold text-blue-600"
              >
                Coba lagi
              </button>
            </div>
          )}

          {/* Data detail */}
          {!loading && !error && detail && (
            <section>
              <h3 className="text-xs font-bold tracking-wide text-slate-900">
                Informasi Detail
              </h3>

              {entriDetail.length > 0 ? (
                <dl className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-100">
                  {entriDetail.map(([label, nilai]) => (
                    <div
                      key={label}
                      className="flex flex-col gap-1 px-3 py-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                    >
                      <dt className="shrink-0 text-[11px] text-slate-400 sm:text-xs">
                        {formatLabel(label)}
                      </dt>

                      <dd className="whitespace-pre-wrap break-words text-xs font-medium text-slate-800 sm:max-w-[65%] sm:text-right">
                        {formatNilai(nilai, label)}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-2 rounded-xl bg-slate-50 px-3 py-4 text-xs text-slate-500">
                  Tidak ada informasi detail untuk aktivitas ini.
                </p>
              )}
            </section>
          )}
        </div>
      </aside>
    </div>
  );
}