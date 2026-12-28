"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Download,
  FileText,
  Loader2,
  Printer,
  RefreshCw,
  RotateCcw,
  UserCheck,
} from "lucide-react";
import { getRingkasanSesi } from "@/lib/stok-opname/api";
import { getUser } from "@/lib/auth";
import { formatAngka } from "@/lib/stok-opname/utils";
import {
  buatNamaFilePdf,
  downloadKartuInventarisPdf,
  formatTempatTanggalDefault,
  hitungTahunPelajaranDefault,
  petakanDataKartuInventaris,
  susunBarisTabelTampil,
} from "@/lib/stok-opname/kartuInventaris";

const FORM_AWAL = {
  tahunPelajaran: "",
  labelRuangan: "Ruang Kelas",
  namaRuangan: "",
  tempatTanggal: "",
  namaKepsek: "",
  nipKepsek: "",
  namaWakasek: "",
  nipWakasek: "",
  modePengelompokan: "barang",
  gunakanBarisMinimum: true,
  jumlahBarisMinimum: 21,
};

const emptySubscribe = () => () => {};

function ambilLabelRuanganDefault(sesi) {
  const kategori = String(sesi?.kategori_lokasi || "").trim();
  const lainnya = String(sesi?.kategori_lokasi_lainnya || "").trim();

  if (kategori === "Lainnya" && lainnya) {
    return lainnya;
  }

  if (kategori) {
    return kategori;
  }

  return "Ruang Kelas";
}

export default function KartuInventarisReviewView({ idOpname }) {
  const idValid = Number.isSafeInteger(idOpname) && idOpname > 0;
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [data, setData] = useState(null);
  const pengguna = isClient ? getUser() : null;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [pengaturan, setPengaturan] = useState(FORM_AWAL);
  const [mengunduh, setMengunduh] = useState(false);
  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanGagalPdf, setPesanGagalPdf] = useState("");

  useEffect(() => {
    if (!idValid) return;

    const controller = new AbortController();

    async function muat() {
      setLoading(true);
      setError("");

      try {
        const hasil = await getRingkasanSesi(idOpname, controller.signal);

        if (!controller.signal.aborted) {
          setData(hasil);
          setPengaturan((prev) => ({
            ...prev,
            tahunPelajaran: hitungTahunPelajaranDefault(hasil.sesi),
            labelRuangan: ambilLabelRuanganDefault(hasil.sesi),
            namaRuangan: String(hasil.sesi?.nama_lokasi || "").trim(),
            tempatTanggal: formatTempatTanggalDefault(hasil.sesi, "Bojonggede"),
          }));
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Data ringkasan stok opname gagal dimuat."
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    muat();

    return () => controller.abort();
  }, [idOpname, idValid, reloadKey]);

  const hasilPemetaan = useMemo(() => {
    if (!data) {
      return {
        baris: [],
        jumlahBelumDiperiksa: 0,
        totalJumlah: 0,
        totalBaik: 0,
        totalRusakRingan: 0,
        totalRusakBerat: 0,
      };
    }

    return petakanDataKartuInventaris(data, {
      modePengelompokan: pengaturan.modePengelompokan,
    });
  }, [data, pengaturan.modePengelompokan]);

  const barisTampil = useMemo(
    () =>
      susunBarisTabelTampil(hasilPemetaan.baris, {
        gunakanBarisMinimum: pengaturan.gunakanBarisMinimum,
        jumlahBarisMinimum: pengaturan.jumlahBarisMinimum,
      }),
    [
      hasilPemetaan.baris,
      pengaturan.gunakanBarisMinimum,
      pengaturan.jumlahBarisMinimum,
    ]
  );

  function ubahField(field, value) {
    setPengaturan((prev) => ({ ...prev, [field]: value }));
    setPesanSukses("");
    setPesanGagalPdf("");
  }

  function isiWakasekDariAkun() {
    if (!pengguna) return;
    setPengaturan((prev) => ({
      ...prev,
      namaWakasek: String(pengguna.nama || "").trim(),
      nipWakasek: String(pengguna.nip || "").trim(),
    }));
  }

  function resetKeDefault() {
    if (!data) return;
    setPengaturan({
      ...FORM_AWAL,
      tahunPelajaran: hitungTahunPelajaranDefault(data.sesi),
      labelRuangan: ambilLabelRuanganDefault(data.sesi),
      namaRuangan: String(data.sesi?.nama_lokasi || "").trim(),
      tempatTanggal: formatTempatTanggalDefault(data.sesi, "Bojonggede"),
    });
    setPesanSukses("");
    setPesanGagalPdf("");
  }

  function handleDownloadPdf() {
    if (!data || mengunduh) return;

    setMengunduh(true);
    setPesanSukses("");
    setPesanGagalPdf("");

    try {
      const namaFile = downloadKartuInventarisPdf({
        baris: hasilPemetaan.baris,
        pengaturan,
        idOpname,
      });

      setPesanSukses(`File ${namaFile} berhasil dibuat dan diunduh.`);
    } catch (err) {
      setPesanGagalPdf(
        err instanceof Error
          ? err.message
          : "Gagal membuat file PDF Kartu Inventaris Ruang."
      );
    } finally {
      setMengunduh(false);
    }
  }

  function handleCetak() {
    if (typeof window !== "undefined") {
      window.print();
    }
  }

  const pesanError = idValid ? error : "ID sesi stok opname tidak valid.";
  const namaFilePratinjau = buatNamaFilePdf(
    pengaturan.namaRuangan || data?.sesi?.nama_lokasi,
    idOpname
  );

  return (
    <div className="min-h-full bg-[#f7f9fc] print:min-h-0 print:bg-white">
      <div className="mx-auto w-full max-w-[1500px] px-3.5 py-5 sm:px-5 sm:py-6 md:px-6 lg:px-8 lg:py-7 print:max-w-none print:p-0">
        {/* Toolbar atas (tidak ikut dicetak) */}
        <header className="print:hidden">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <Link
                href={
                  idValid
                    ? `/stok-opname/${idOpname}/ringkasan`
                    : "/stok-opname"
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition-colors hover:text-blue-700 sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4" />
                Kembali ke Ringkasan
              </Link>

              <h1 className="mt-2 flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-900 sm:gap-2.5 sm:text-2xl">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 sm:h-9 sm:w-9">
                  <FileText className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
                <span>Review Kartu Inventaris Ruang</span>
              </h1>

              <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                Periksa dan sesuaikan keterangan dokumen sebelum mengunduh file
                PDF atau mencetak.
              </p>
            </div>

            {data && !loading && !pesanError && (
              <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:shrink-0">
                <button
                  type="button"
                  onClick={handleCetak}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 sm:px-4 sm:text-sm"
                >
                  <Printer className="h-4 w-4 shrink-0" />
                  <span>Cetak</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={mengunduh}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4 sm:text-sm"
                >
                  {mengunduh ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4 shrink-0" />
                  )}
                  <span>{mengunduh ? "Membuat PDF..." : "Download PDF"}</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Konten utama */}
        <div className="mt-5 print:mt-0">
          {idValid && loading ? (
            <div className="grid gap-5 lg:grid-cols-[360px_minmax(0,1fr)] print:hidden">
              <div className="h-[520px] animate-pulse rounded-2xl border border-slate-200 bg-white" />
              <div className="h-[680px] animate-pulse rounded-2xl border border-slate-200 bg-white" />
            </div>
          ) : pesanError || !data ? (
            <section className="rounded-2xl border border-slate-200 bg-white px-5 py-10 text-center shadow-sm print:hidden">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                <AlertTriangle className="h-7 w-7" />
              </div>

              <h2 className="mt-4 text-base font-bold text-slate-900">
                Data Kartu Inventaris tidak dapat dimuat
              </h2>

              <p className="mx-auto mt-1.5 max-w-lg text-xs leading-6 text-slate-500 sm:text-sm">
                {pesanError || "Data ringkasan sesi tidak tersedia."}
              </p>

              <div className="mt-5 flex flex-col items-stretch justify-center gap-2 sm:flex-row">
                {idValid && (
                  <button
                    type="button"
                    onClick={() => setReloadKey((nilai) => nilai + 1)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-700 sm:text-sm"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Coba Lagi
                  </button>
                )}

                <Link
                  href={
                    idValid
                      ? `/stok-opname/${idOpname}/ringkasan`
                      : "/stok-opname"
                  }
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-bold text-slate-600 hover:bg-slate-100 sm:text-sm"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Kembali ke Ringkasan
                </Link>
              </div>
            </section>
          ) : (
            <>
              {/* Banner peringatan jika ada barang belum diperiksa */}
              {hasilPemetaan.jumlahBelumDiperiksa > 0 && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900 sm:text-sm print:hidden"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <p>
                    Terdapat{" "}
                    <strong>
                      {formatAngka(hasilPemetaan.jumlahBelumDiperiksa)} data
                      barang
                    </strong>{" "}
                    yang belum selesai diperiksa. Angka untuk barang tersebut
                    sementara menggunakan data stok sistem sebagai fallback.
                  </p>
                </div>
              )}

              {/* Feedback unduhan PDF */}
              {pesanSukses && (
                <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 sm:text-sm print:hidden">
                  {pesanSukses}
                </div>
              )}

              {pesanGagalPdf && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 sm:text-sm print:hidden"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{pesanGagalPdf}</p>
                </div>
              )}

              <div className="grid items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)] print:block">
                {/* Panel Penyesuaian (non-cetak) */}
                <aside className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 print:hidden">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <h2 className="text-sm font-bold text-slate-900">
                      Pengaturan Dokumen
                    </h2>

                    <button
                      type="button"
                      onClick={resetKeDefault}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </button>
                  </div>

                  {/* Ringkasan angka */}
                  <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-center">
                    <div>
                      <p className="text-base font-extrabold text-slate-900">
                        {formatAngka(hasilPemetaan.totalJumlah)}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">
                        Total Unit
                      </p>
                    </div>
                    <div>
                      <p className="text-base font-extrabold text-emerald-600">
                        {formatAngka(hasilPemetaan.totalBaik)}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">
                        Baik
                      </p>
                    </div>
                    <div>
                      <p className="text-base font-extrabold text-amber-600">
                        {formatAngka(hasilPemetaan.totalRusakRingan)}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">
                        Rusak Ringan
                      </p>
                    </div>
                    <div>
                      <p className="text-base font-extrabold text-rose-600">
                        {formatAngka(hasilPemetaan.totalRusakBerat)}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">
                        Rusak Berat
                      </p>
                    </div>
                  </div>

                  {/* Metadata dokumen */}
                  <div className="space-y-3">
                    <div>
                      <label
                        htmlFor="kir-tahun"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                      >
                        Tahun Pelajaran
                      </label>
                      <input
                        id="kir-tahun"
                        type="text"
                        value={pengaturan.tahunPelajaran}
                        onChange={(e) =>
                          ubahField("tahunPelajaran", e.target.value)
                        }
                        placeholder="Contoh: 2026/2027"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="kir-label-ruangan"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                      >
                        Label Ruangan
                      </label>
                      <input
                        id="kir-label-ruangan"
                        type="text"
                        value={pengaturan.labelRuangan}
                        onChange={(e) =>
                          ubahField("labelRuangan", e.target.value)
                        }
                        placeholder="Contoh: Ruang Kelas"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="kir-nama-ruangan"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                      >
                        Nama Ruangan
                      </label>
                      <input
                        id="kir-nama-ruangan"
                        type="text"
                        value={pengaturan.namaRuangan}
                        onChange={(e) =>
                          ubahField("namaRuangan", e.target.value)
                        }
                        placeholder="Nama ruangan"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 sm:text-sm"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="kir-tempat-tanggal"
                        className="mb-1 block text-xs font-semibold text-slate-700"
                      >
                        Tempat & Tanggal Pengesahan
                      </label>
                      <input
                        id="kir-tempat-tanggal"
                        type="text"
                        value={pengaturan.tempatTanggal}
                        onChange={(e) =>
                          ubahField("tempatTanggal", e.target.value)
                        }
                        placeholder="Contoh: Bojonggede, Juli 2026"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 sm:text-sm"
                      />
                    </div>
                  </div>

                  {/* Opsi tampilan tabel */}
                  <div className="space-y-3 border-t border-slate-100 pt-3">
                    <p className="text-xs font-bold text-slate-800">
                      Tampilan Tabel
                    </p>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => ubahField("modePengelompokan", "barang")}
                        className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                          pengaturan.modePengelompokan === "barang"
                            ? "border-blue-600 bg-blue-50 text-blue-700"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        Gabung per Barang
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          ubahField("modePengelompokan", "pengadaan")
                        }
                        className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                          pengaturan.modePengelompokan === "pengadaan"
                            ? "border-blue-600 bg-blue-50 text-blue-700"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        Per Pengadaan
                      </button>
                    </div>

                    <label className="flex cursor-pointer items-center justify-between gap-2 text-xs text-slate-700">
                      <span className="font-medium">
                        Tampilkan baris minimum
                      </span>
                      <input
                        type="checkbox"
                        checked={pengaturan.gunakanBarisMinimum}
                        onChange={(e) =>
                          ubahField("gunakanBarisMinimum", e.target.checked)
                        }
                        className="h-4 w-4 rounded border-slate-300 text-blue-600"
                      />
                    </label>

                    {pengaturan.gunakanBarisMinimum && (
                      <div className="flex items-center justify-between gap-3">
                        <label
                          htmlFor="kir-min-baris"
                          className="text-xs text-slate-600"
                        >
                          Jumlah baris minimum
                        </label>
                        <input
                          id="kir-min-baris"
                          type="number"
                          min={1}
                          max={100}
                          value={pengaturan.jumlahBarisMinimum}
                          onChange={(e) =>
                            ubahField(
                              "jumlahBarisMinimum",
                              Math.max(1, Number(e.target.value) || 1)
                            )
                          }
                          className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-center text-xs text-slate-900"
                        />
                      </div>
                    )}
                  </div>

                  {/* Opsi penanda tangan */}
                  <div className="space-y-3 border-t border-slate-100 pt-3">
                    <p className="text-xs font-bold text-slate-800">
                      Penanda Tangan (Opsional)
                    </p>

                    <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                      <p className="text-[11px] font-semibold text-slate-600">
                        Kepala SMAN 1 Bojonggede (Kiri)
                      </p>
                      <input
                        type="text"
                        value={pengaturan.namaKepsek}
                        onChange={(e) =>
                          ubahField("namaKepsek", e.target.value)
                        }
                        placeholder="Nama Kepala Sekolah"
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                      />
                      <input
                        type="text"
                        value={pengaturan.nipKepsek}
                        onChange={(e) => ubahField("nipKepsek", e.target.value)}
                        placeholder="NIP (kosongkan jika tidak perlu)"
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                      />
                    </div>

                    <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-semibold text-slate-600">
                          Wakasek Sarpras (Kanan)
                        </p>

                        {pengguna?.nama && (
                          <button
                            type="button"
                            onClick={isiWakasekDariAkun}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700"
                          >
                            <UserCheck className="h-3 w-3" />
                            Isi dari akun
                          </button>
                        )}
                      </div>

                      <input
                        type="text"
                        value={pengaturan.namaWakasek}
                        onChange={(e) =>
                          ubahField("namaWakasek", e.target.value)
                        }
                        placeholder="Nama Wakasek Bidang Sarpras"
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                      />
                      <input
                        type="text"
                        value={pengaturan.nipWakasek}
                        onChange={(e) =>
                          ubahField("nipWakasek", e.target.value)
                        }
                        placeholder="NIP (kosongkan jika tidak perlu)"
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                      />
                    </div>
                  </div>

                  {/* Info nama file PDF */}
                  <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-[11px] leading-4 text-slate-500">
                    <span className="font-semibold text-slate-700">
                      Nama file unduhan:
                    </span>
                    <p className="mt-0.5 break-all font-mono text-[10px] text-slate-600">
                      {namaFilePratinjau}
                    </p>
                  </div>
                </aside>

                {/* Pratinjau Dokumen A4 */}
                <section className="min-w-0">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-xs text-slate-500 print:hidden">
                    <span className="font-semibold text-slate-700">
                      Pratinjau Dokumen (A4 Portrait)
                    </span>
                    <span>
                      {formatAngka(hasilPemetaan.baris.length)} baris barang
                      {pengaturan.gunakanBarisMinimum &&
                      barisTampil.length > hasilPemetaan.baris.length
                        ? ` • ${formatAngka(barisTampil.length)} total baris`
                        : ""}
                    </span>
                  </div>

                  <p className="mb-2 text-[11px] text-slate-400 sm:hidden print:hidden">
                    Geser pratinjau ke samping untuk melihat seluruh lebar kertas A4.
                  </p>

                  <div className="overflow-x-auto pb-4 print:overflow-visible print:pb-0">
                    <div
                      className="kartu-inventaris-sheet w-full min-w-[560px] max-w-[210mm] rounded-lg border border-slate-200 bg-white px-[12mm] py-[10mm] text-black shadow-md xl:mx-auto xl:px-[15mm] xl:py-[12mm]"
                      style={{
                        fontFamily: '"Times New Roman", Times, Georgia, serif',
                      }}
                    >
                      {/* Garis horizontal ganda/tebal di bagian atas */}
                      <div className="border-t-[3px] border-black pt-[2px]">
                        <div className="border-t border-black" />
                      </div>

                      {/* Judul */}
                      <div className="mt-5 text-center leading-snug">
                        <h2 className="text-[16px] font-bold uppercase tracking-wide">
                          KARTU INVENTARIS RUANG
                        </h2>
                        <p className="mt-0.5 text-[15px] font-bold uppercase tracking-wide">
                          TAHUN PELAJARAN{" "}
                          {pengaturan.tahunPelajaran.trim() || "-"}
                        </p>
                      </div>

                      {/* Keterangan ruangan */}
                      <div className="mt-7 text-[14px] font-bold">
                        <span>
                          {pengaturan.labelRuangan.trim() || "Ruang Kelas"} :{" "}
                        </span>
                        <span>
                          {pengaturan.namaRuangan.trim() ||
                            ".............................."}
                        </span>
                      </div>

                      {/* Tabel Kartu Inventaris Ruang */}
                      <table className="kartu-inventaris-table mt-4 w-full border-collapse border border-black text-[13px] text-black">
                        <thead>
                          <tr>
                            <th
                              rowSpan={2}
                              className="w-[42px] border border-black px-2 py-1.5 text-center align-middle font-bold"
                            >
                              NO
                            </th>
                            <th
                              rowSpan={2}
                              className="border border-black px-3 py-1.5 text-center align-middle font-bold"
                            >
                              Nama Barang
                            </th>
                            <th
                              rowSpan={2}
                              className="w-[68px] border border-black px-2 py-1.5 text-center align-middle font-bold"
                            >
                              Jumlah
                            </th>
                            <th
                              colSpan={3}
                              className="border border-black px-2 py-1.5 text-center align-middle font-bold"
                            >
                              Keadaan
                            </th>
                          </tr>
                          <tr>
                            <th className="w-[74px] border border-black px-2 py-1 text-center align-middle font-bold">
                              Baik
                            </th>
                            <th className="w-[92px] border border-black px-2 py-1 text-center align-middle font-bold">
                              Rusak Ringan
                            </th>
                            <th className="w-[92px] border border-black px-2 py-1 text-center align-middle font-bold">
                              Rusak Berat
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          {barisTampil.length === 0 ? (
                            <tr>
                              <td
                                colSpan={6}
                                className="border border-black px-3 py-6 text-center text-[12px] italic text-slate-600"
                              >
                                Tidak ada data barang pada sesi stok opname ini.
                              </td>
                            </tr>
                          ) : (
                            barisTampil.map((item) => (
                              <tr key={item.key}>
                                <td className="h-[26px] border border-black px-2 py-1 text-center align-middle">
                                  {item.nomor}
                                </td>
                                <td className="h-[26px] border border-black px-2.5 py-1 text-left align-middle">
                                  {item.kosong ? "" : item.namaBarang}
                                </td>
                                <td className="h-[26px] border border-black px-2 py-1 text-center align-middle">
                                  {item.kosong ? "" : formatAngka(item.jumlah)}
                                </td>
                                <td className="h-[26px] border border-black px-2 py-1 text-center align-middle">
                                  {item.kosong ? "" : formatAngka(item.baik)}
                                </td>
                                <td className="h-[26px] border border-black px-2 py-1 text-center align-middle">
                                  {item.kosong
                                    ? ""
                                    : formatAngka(item.rusakRingan)}
                                </td>
                                <td className="h-[26px] border border-black px-2 py-1 text-center align-middle">
                                  {item.kosong
                                    ? ""
                                    : formatAngka(item.rusakBerat)}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>

                      {/* Blok tanda tangan */}
                      <div className="kartu-inventaris-ttd mt-8 grid grid-cols-2 gap-8 text-[13px] leading-snug text-black">
                        {/* Kiri */}
                        <div className="font-bold">
                          <p>Mengetahui,</p>
                          <p>Kepala SMAN 1 Bojonggede</p>

                          <div className="h-16" />

                          {pengaturan.namaKepsek.trim() && (
                            <p>{pengaturan.namaKepsek.trim()}</p>
                          )}
                          {pengaturan.nipKepsek.trim() && (
                            <p className="font-normal">
                              NIP. {pengaturan.nipKepsek.trim()}
                            </p>
                          )}
                        </div>

                        {/* Kanan */}
                        <div className="justify-self-end pr-2 font-bold">
                          <p>
                            {pengaturan.tempatTanggal.trim() || "Bojonggede,"}
                          </p>
                          <p>Wakil Kepala Sekolah</p>
                          <p>Bidang Sarana dan Prasarana</p>

                          <div className="h-12" />

                          {pengaturan.namaWakasek.trim() && (
                            <p>{pengaturan.namaWakasek.trim()}</p>
                          )}
                          {pengaturan.nipWakasek.trim() && (
                            <p className="font-normal">
                              NIP. {pengaturan.nipWakasek.trim()}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
