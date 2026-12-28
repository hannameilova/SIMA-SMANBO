"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  FileText,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import StokOpnamePageHeader from "@/components/stok-opname/StokOpnamePageHeader";
import {
  confirmSesiStokOpname,
  getRingkasanSesi,
} from "@/lib/stok-opname/api";
import { getUser } from "@/lib/auth";
import { formatAngka, formatTanggalWaktu } from "@/lib/stok-opname/utils";

export default function RingkasanSesiView({ idOpname }) {
  const router = useRouter();
  const idValid = Number.isSafeInteger(idOpname) && idOpname > 0;

  const [data, setData] = useState(null);
  const [pengguna, setPengguna] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [errorAksi, setErrorAksi] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [berhasil, setBerhasil] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    // Dibaca setelah mount agar hasil render server dan klien tetap sama.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPengguna(getUser());
  }, []);

  useEffect(() => {
    if (!idValid) return;

    const controller = new AbortController();

    async function muat() {
      setLoading(true);
      setError("");

      try {
        const hasil = await getRingkasanSesi(
          idOpname,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setData(hasil);
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Ringkasan stok opname gagal dimuat."
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    muat();

    return () => controller.abort();
  }, [idOpname, idValid, reloadKey]);

  const pesanError = idValid ? error : "ID sesi stok opname tidak valid.";

  // Menentukan mode halaman berdasarkan status sesi dari backend
  const statusSesi = data?.sesi?.status;
  const sesiSelesai = statusSesi === "selesai";
  const sesiBerlangsung = statusSesi === "berlangsung";

  const baris = useMemo(() => {
    if (!data) return [];

    const hasil = [];

    for (const barang of data.barang) {
      for (const pengadaan of barang.daftar_pengadaan) {
        hasil.push({
          key: `${barang.id_barang}-${pengadaan.id_detail}`,
          barang,
          pengadaan,
        });
      }
    }

    return hasil;
  }, [data]);

  // Konfirmasi hanya dapat dilakukan pada sesi yang sedang berlangsung
  const konfirmasi = useCallback(async () => {
    if (!data || data.sesi?.status !== "berlangsung" || confirming) return;

    setConfirming(true);
    setErrorAksi("");

    try {
      await confirmSesiStokOpname(idOpname);
      setBerhasil(true);
    } catch (err) {
      setErrorAksi(
        err instanceof Error
          ? err.message
          : "Stok opname gagal dikonfirmasi."
      );
    } finally {
      setConfirming(false);
    }
  }, [confirming, data, idOpname]);

  const tombolEkspor = idValid ? (
    <Link
      href={`/stok-opname/${idOpname}/kartu-inventaris`}
      className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-blue-600 bg-white px-4 text-xs font-semibold text-blue-600 shadow-sm transition-colors hover:bg-blue-50 sm:text-sm"
    >
      <FileText className="h-4 w-4 shrink-0" strokeWidth={1.9} />
      <span>Ekspor Hasil Stok Opname</span>
    </Link>
  ) : null;

  if (berhasil) {
    return (
      <div className="min-h-full bg-[#f7f9fc]">
        <div className="mx-auto w-full max-w-[1500px] px-3.5 py-5 sm:px-5 sm:py-6 md:px-6 lg:px-8 lg:py-7">
          <StokOpnamePageHeader
            tahapAktif={3}
            subjudul="Tinjau seluruh hasil pemeriksaan fisik sebelum mengonfirmasi dan menyelesaikan sesi stok opname."
            aksi={tombolEkspor}
          />

          <section className="mt-4 rounded-2xl border border-emerald-200 bg-white px-5 py-10 text-center shadow-sm sm:mt-5 sm:px-8 sm:py-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-8 w-8" strokeWidth={1.8} />
            </div>

            <h2 className="mt-4 text-lg font-bold text-slate-900 sm:text-xl">
              Stok opname berhasil dikonfirmasi
            </h2>

            <p className="mx-auto mt-2 max-w-lg text-xs leading-6 text-slate-500 sm:text-sm">
              Hasil pemeriksaan fisik sudah disahkan dan stok ruangan telah
              diperbarui sesuai data opname.
            </p>

            <div className="mt-5 flex flex-col items-stretch justify-center gap-2 sm:flex-row">
              {idValid && (
                <Link
                  href={`/stok-opname/${idOpname}/kartu-inventaris`}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-blue-600 bg-white px-4 text-xs font-bold text-blue-600 transition-colors hover:bg-blue-50 sm:text-sm"
                >
                  <FileText className="h-4 w-4 shrink-0" strokeWidth={1.9} />
                  Ekspor Hasil Stok Opname
                </Link>
              )}

              <Link
                href="/stok-opname"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white transition-colors hover:bg-blue-700 sm:text-sm"
              >
                Kembali ke Stok Opname
              </Link>

              <Link
                href="/dashboard"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 sm:text-sm"
              >
                Buka Dashboard
              </Link>
            </div>
          </section>
        </div>
      </div>
    );
  }

  const selisihTotal = data
    ? data.ringkasan.total_fisik - data.ringkasan.total_sistem
    : 0;

  const teksSelisihTotal =
    selisihTotal > 0
      ? `+${formatAngka(selisihTotal)}`
      : selisihTotal < 0
        ? `-${formatAngka(Math.abs(selisihTotal))}`
        : "0";

  const tampilAksiEkspor = idValid && !loading && !pesanError && Boolean(data);

  return (
    <div className="min-h-full bg-[#f7f9fc]">
      <div className="mx-auto w-full max-w-[1500px] px-3.5 py-5 sm:px-5 sm:py-6 md:px-6 lg:px-8 lg:py-7">
        <StokOpnamePageHeader
          tahapAktif={3}
          subjudul={
            sesiSelesai
              ? "Berikut adalah hasil akhir pemeriksaan fisik stok opname pada ruangan ini."
              : "Tinjau seluruh hasil pemeriksaan fisik sebelum mengonfirmasi dan menyelesaikan sesi stok opname."
          }
          aksi={tampilAksiEkspor ? tombolEkspor : null}
        />

        <div className="mt-4 space-y-4 sm:mt-5">
          {idValid && loading ? (
            <div className="space-y-4" aria-busy="true">
              <div className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white" />
              <div className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white" />
              <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            </div>
          ) : pesanError || !data ? (
            <section className="rounded-2xl border border-slate-200 bg-white px-5 py-10 text-center shadow-sm">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                <AlertTriangle className="h-7 w-7" />
              </div>

              <h2 className="mt-4 text-base font-bold text-slate-900">
                Ringkasan tidak dapat dimuat
              </h2>

              <p className="mx-auto mt-1.5 max-w-lg text-xs leading-6 text-slate-500 sm:text-sm">
                {pesanError || "Data ringkasan tidak tersedia."}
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

                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      idValid ? `/stok-opname/${idOpname}` : "/stok-opname"
                    )
                  }
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-bold text-slate-600 hover:bg-slate-100 sm:text-sm"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {idValid
                    ? "Kembali ke Pengecekan"
                    : "Kembali ke Stok Opname"}
                </button>
              </div>
            </section>
          ) : (
            <>
              {/* Informasi Ruangan */}
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:px-6 sm:py-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">
                      Ruangan
                    </p>
                    <h2 className="mt-0.5 text-base font-bold text-slate-900 sm:text-lg">
                      {data.sesi.nama_lokasi}
                    </h2>
                  </div>

                  {sesiSelesai && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Selesai
                    </span>
                  )}
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>
                      Mulai {formatTanggalWaktu(data.sesi.tanggal_mulai)}
                    </span>
                  </span>

                  <span aria-hidden="true" className="text-slate-300">
                    •
                  </span>

                  <span>
                    Auditor:{" "}
                    <strong className="font-semibold text-slate-700">
                      {data.sesi.nama_petugas || pengguna?.nama || "—"}
                    </strong>
                  </span>

                  {sesiSelesai && data.sesi.tanggal_selesai && (
                    <>
                      <span aria-hidden="true" className="text-slate-300">
                        •
                      </span>
                      <span>
                        Selesai {formatTanggalWaktu(data.sesi.tanggal_selesai)}
                      </span>
                    </>
                  )}
                </div>
              </section>

              {/* Ringkasan Hasil Pemeriksaan Fisik */}
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:px-6 sm:py-5">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Hasil Pemeriksaan Fisik
                  </p>
                  <h2 className="mt-0.5 text-lg font-extrabold text-slate-900 sm:text-xl">
                    {formatAngka(data.ringkasan.jumlah_sudah_diperiksa)} dari{" "}
                    {formatAngka(data.ringkasan.jumlah_data_stok)} Barang
                    Diperiksa
                  </h2>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
                  <RingkasanAngka
                    label="Sesuai"
                    nilai={data.ringkasan.jumlah_sesuai}
                    warna="text-emerald-600"
                  />

                  <RingkasanAngka
                    label="Terdapat Temuan"
                    nilai={data.ringkasan.jumlah_temuan}
                    warna="text-orange-600"
                  />

                  <RingkasanAngka
                    label="Belum Diperiksa"
                    nilai={data.ringkasan.jumlah_belum_diperiksa}
                    warna="text-slate-900"
                    className="col-span-2 sm:col-span-1"
                  />
                </div>

                <div className="mt-3.5 flex flex-wrap items-center gap-2">
                  <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
                    Total Sistem: {formatAngka(data.ringkasan.total_sistem)}{" "}
                    Unit
                  </span>

                  <span className="rounded-lg border border-blue-400 bg-blue-50/70 px-3 py-1.5 text-xs font-semibold text-blue-700">
                    Total Fisik: {formatAngka(data.ringkasan.total_fisik)} Unit
                  </span>

                  <span
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                      selisihTotal !== 0
                        ? "border-amber-400 bg-amber-50 text-amber-800"
                        : "border-slate-200 bg-slate-50 text-slate-700"
                    }`}
                  >
                    Selisih: {teksSelisihTotal} Unit
                  </span>
                </div>

                {!sesiSelesai &&
                  !data.ringkasan.semua_sudah_diperiksa && (
                    <p className="mt-3.5 flex items-start gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-5 text-amber-800">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      Masih ada barang yang belum diperiksa. Lengkapi
                      pemeriksaan terlebih dahulu sebelum konfirmasi.
                    </p>
                  )}
              </section>

              {/* Tabel & Kartu Rincian Barang */}
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:px-6 sm:py-5">
                <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                  Rincian Barang ({formatAngka(baris.length)})
                </h2>

                {/* Kartu Mobile */}
                <div className="mt-3.5 space-y-3 md:hidden">
                  {baris.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-xs text-slate-500">
                      Tidak ada data barang pada sesi stok opname ini.
                    </p>
                  ) : (
                    baris.map((item, index) => (
                      <RingkasanBarangMobileCard
                        key={item.key}
                        nomor={index + 1}
                        item={item}
                      />
                    ))
                  )}
                </div>

                {/* Tabel Desktop */}
                <div className="mt-3.5 hidden overflow-x-auto rounded-xl border border-slate-200 md:block">
                  <table className="w-full min-w-[820px] border-collapse text-left">
                    <thead>
                      <tr className="bg-[#f8fafc] text-xs font-semibold text-slate-500">
                        <th
                          rowSpan={2}
                          className="w-12 border-b border-r border-slate-200 px-3 py-3 text-center align-middle"
                        >
                          No
                        </th>
                        <th
                          rowSpan={2}
                          className="min-w-[220px] border-b border-r border-slate-200 px-4 py-3 align-middle"
                        >
                          Nama Barang
                        </th>
                        <th
                          colSpan={2}
                          className="border-b border-r border-slate-200 px-3 py-2 text-center"
                        >
                          Jumlah Unit
                        </th>
                        <th
                          colSpan={3}
                          className="border-b border-r border-slate-200 px-3 py-2 text-center"
                        >
                          Kondisi Aset
                        </th>
                        <th
                          rowSpan={2}
                          className="min-w-[210px] border-b border-slate-200 px-4 py-3 align-middle"
                        >
                          Catatan
                        </th>
                      </tr>

                      <tr className="text-xs font-semibold">
                        <th className="w-24 whitespace-nowrap border-b border-r border-slate-200 bg-[#f8fafc] px-3 py-2 text-center text-slate-500">
                          Total Unit
                        </th>
                        <th className="w-32 whitespace-nowrap border-b border-r border-slate-200 bg-[#f8fafc] px-3 py-2 text-center text-slate-500">
                          Perubahan
                        </th>
                        <th className="w-24 whitespace-nowrap border-b border-r border-slate-200 bg-emerald-50/90 px-3 py-2 text-center text-emerald-700">
                          Baik
                        </th>
                        <th className="w-28 whitespace-nowrap border-b border-r border-slate-200 bg-amber-50/90 px-3 py-2 text-center text-amber-700">
                          Rusak Ringan
                        </th>
                        <th className="w-28 whitespace-nowrap border-b border-r border-slate-200 bg-rose-50/90 px-3 py-2 text-center text-rose-700">
                          Rusak Berat
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-200 bg-white text-sm">
                      {baris.length === 0 ? (
                        <tr>
                          <td
                            colSpan={8}
                            className="px-4 py-8 text-center text-xs text-slate-500 sm:text-sm"
                          >
                            Tidak ada data barang pada sesi stok opname ini.
                          </td>
                        </tr>
                      ) : (
                        baris.map((item, index) => (
                          <RingkasanBarangRow
                            key={item.key}
                            nomor={index + 1}
                            item={item}
                          />
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Error hanya ditampilkan untuk sesi yang masih berlangsung */}
              {errorAksi && sesiBerlangsung && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p className="break-words">{errorAksi}</p>
                </div>
              )}

              {/* Mode lihat hasil untuk sesi yang sudah selesai */}
              {sesiSelesai && (
                <div className="sticky bottom-0 z-30 mt-2 pb-4 pt-2">
                  <section className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-white/95 p-4 shadow-[0_-8px_30px_rgba(15,23,42,0.08)] backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
                    <div className="flex min-w-0 items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />

                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-800">
                          Sesi Stok Opname Telah Selesai
                        </p>

                        <p className="mt-0.5 text-xs leading-5 text-slate-500">
                          Hasil pemeriksaan ditampilkan dalam mode lihat saja.
                          Data sesi ini tidak dapat diubah atau dikonfirmasi
                          ulang.
                        </p>
                      </div>
                    </div>

                    <Link
                      href="/stok-opname"
                      className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:text-sm"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Kembali ke Stok Opname
                    </Link>
                  </section>
                </div>
              )}

              {/* Footer Kembali dan Konfirmasi untuk sesi berlangsung */}
              {sesiBerlangsung && (
                <div className="sticky bottom-0 z-30 mt-2 pb-4 pt-2">
                  <div className="rounded-2xl border border-slate-200 bg-white/95 px-4 py-3.5 shadow-[0_-8px_30px_rgba(15,23,42,0.08)] backdrop-blur sm:px-6">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-slate-500 sm:text-sm">
                        Konfirmasi akan memperbarui stok ruangan secara
                        permanen.
                      </p>

                      <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            router.push(`/stok-opname/${idOpname}`)
                          }
                          disabled={confirming}
                          className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
                        >
                          <ArrowLeft className="h-4 w-4" />
                          Kembali
                        </button>

                        <button
                          type="button"
                          onClick={konfirmasi}
                          disabled={
                            confirming ||
                            !data.ringkasan.semua_sudah_diperiksa
                          }
                          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
                        >
                          {confirming ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}

                          {confirming ? "Mengonfirmasi..." : "Konfirmasi"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Status lain selain berlangsung dan selesai */}
              {!sesiBerlangsung && !sesiSelesai && (
                <section className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <p className="text-xs text-slate-600 sm:text-sm">
                    Sesi ini tidak sedang berlangsung sehingga tidak dapat
                    dikonfirmasi.
                  </p>

                  <Link
                    href="/stok-opname"
                    className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Kembali ke Stok Opname
                  </Link>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function RingkasanAngka({ label, nilai, warna, className = "" }) {
  return (
    <div
      className={`rounded-xl border border-slate-200/80 bg-[#f8fafc] px-3.5 py-3 sm:px-4 sm:py-3.5 ${className}`}
    >
      <p className={`text-xl font-extrabold leading-none sm:text-2xl ${warna}`}>
        {formatAngka(nilai)}
      </p>

      <p className="mt-1.5 text-[11px] font-medium text-slate-500 sm:text-xs">{label}</p>
    </div>
  );
}

function formatKategoriBarang(kategori) {
  const kategoriNormal = String(kategori || "")
    .trim()
    .toLowerCase();

  const daftarKategori = {
    habis_pakai: "Habis Pakai",
    tidak_habis_pakai: "Tidak Habis Pakai",
  };

  if (daftarKategori[kategoriNormal]) {
    return daftarKategori[kategoriNormal];
  }

  return kategoriNormal
    .split("_")
    .map((kata) => kata.charAt(0).toUpperCase() + kata.slice(1))
    .join(" ");
}

function adaPerubahanKondisi(kondisi) {
  if (!kondisi) return false;

  return ["baik", "rusak_ringan", "rusak_berat"].some((key) => {
    const item = kondisi[key];
    if (!item || item.sesudah === null || item.sesudah === undefined) {
      return false;
    }
    return Number(item.sesudah ?? 0) !== Number(item.sebelum ?? 0);
  });
}

function RingkasanBarangMobileCard({ nomor, item }) {
  const { barang, pengadaan } = item;

  const belumDiperiksa = pengadaan.status_pemeriksaan === "belum_diperiksa";
  const adaPerubahan =
    pengadaan.status_pemeriksaan === "ada_temuan" ||
    adaPerubahanKondisi(pengadaan.kondisi) ||
    (pengadaan.selisih_jumlah !== null && pengadaan.selisih_jumlah !== 0);

  const statusLabel = belumDiperiksa
    ? "Belum Diperiksa"
    : adaPerubahan
      ? "Ada Perubahan"
      : "Sesuai";

  const statusBadgeClass = belumDiperiksa
    ? "border border-slate-200 bg-slate-100 text-slate-600"
    : adaPerubahan
      ? "border border-amber-200/80 bg-amber-50 text-amber-800"
      : "border border-emerald-200/80 bg-emerald-50 text-emerald-700";

  const kategoriLabel = formatKategoriBarang(barang.kategori);

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-slate-400">
            #{nomor} • {kategoriLabel} ({pengadaan.tahun_pengadaan})
          </p>
          <h3 className="mt-0.5 break-words text-xs font-bold leading-5 text-slate-900">
            {barang.nama_barang}
          </h3>
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusBadgeClass}`}
        >
          {statusLabel}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs">
        <span className="text-slate-500">
          Total Fisik:{" "}
          <strong className="font-bold text-slate-900">
            {pengadaan.jumlah_sesudah === null
              ? "—"
              : `${formatAngka(pengadaan.jumlah_sesudah)} Unit`}
          </strong>
        </span>
        <PerubahanUnitBadge
          belumDiperiksa={belumDiperiksa}
          selisih={pengadaan.selisih_jumlah}
        />
      </div>

      <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center">
        <div className="rounded-lg border border-emerald-100 bg-emerald-50/50 px-1.5 py-2">
          <p className="text-[10px] font-semibold text-emerald-700">Baik</p>
          <div className="mt-1">
            <KondisiBadge
              belumDiperiksa={belumDiperiksa}
              kondisi={pengadaan.kondisi?.baik}
              jenis="baik"
            />
          </div>
        </div>

        <div className="rounded-lg border border-amber-100 bg-amber-50/50 px-1.5 py-2">
          <p className="text-[10px] font-semibold text-amber-700">R. Ringan</p>
          <div className="mt-1">
            <KondisiBadge
              belumDiperiksa={belumDiperiksa}
              kondisi={pengadaan.kondisi?.rusak_ringan}
              jenis="rusak_ringan"
            />
          </div>
        </div>

        <div className="rounded-lg border border-rose-100 bg-rose-50/50 px-1.5 py-2">
          <p className="text-[10px] font-semibold text-rose-700">R. Berat</p>
          <div className="mt-1">
            <KondisiBadge
              belumDiperiksa={belumDiperiksa}
              kondisi={pengadaan.kondisi?.rusak_berat}
              jenis="rusak_berat"
            />
          </div>
        </div>
      </div>

      {pengadaan.catatan?.trim() && (
        <p className="mt-2.5 rounded-lg border border-slate-100 bg-slate-50/70 px-2.5 py-2 text-[11px] leading-4 text-slate-600">
          <span className="font-semibold text-slate-700">Catatan:</span>{" "}
          {pengadaan.catatan.trim()}
        </p>
      )}
    </article>
  );
}

function RingkasanBarangRow({ nomor, item }) {
  const { barang, pengadaan } = item;

  const belumDiperiksa = pengadaan.status_pemeriksaan === "belum_diperiksa";
  const adaPerubahan =
    pengadaan.status_pemeriksaan === "ada_temuan" ||
    adaPerubahanKondisi(pengadaan.kondisi) ||
    (pengadaan.selisih_jumlah !== null && pengadaan.selisih_jumlah !== 0);

  const statusLabel = belumDiperiksa
    ? "Belum Diperiksa"
    : adaPerubahan
      ? "Ada Perubahan"
      : "Sesuai";

  const statusBadgeClass = belumDiperiksa
    ? "border border-slate-200 bg-slate-100 text-slate-600"
    : adaPerubahan
      ? "border border-amber-200/80 bg-amber-50 text-amber-800"
      : "border border-emerald-200/80 bg-emerald-50 text-emerald-700";

  const kategoriLabel = formatKategoriBarang(barang.kategori);

  return (
    <tr className="transition-colors hover:bg-slate-50/50">
      <td className="border-r border-slate-200 px-3 py-3.5 text-center text-xs font-medium text-slate-500">
        {nomor}
      </td>

      <td className="border-r border-slate-200 px-4 py-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-slate-900">
            {barang.nama_barang}
          </span>
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusBadgeClass}`}
          >
            {statusLabel}
          </span>
        </div>

        <p className="mt-1 text-xs text-slate-500">
          {kategoriLabel} • Pengadaan {pengadaan.tahun_pengadaan}
        </p>
      </td>

      <td className="whitespace-nowrap border-r border-slate-200 px-3 py-3.5 text-center text-xs font-bold text-slate-900 sm:text-sm">
        {pengadaan.jumlah_sesudah === null
          ? "—"
          : `${formatAngka(pengadaan.jumlah_sesudah)} Unit`}
      </td>

      <td className="whitespace-nowrap border-r border-slate-200 px-3 py-3.5 text-center">
        <PerubahanUnitBadge
          belumDiperiksa={belumDiperiksa}
          selisih={pengadaan.selisih_jumlah}
        />
      </td>

      <td className="whitespace-nowrap border-r border-slate-200 px-3 py-3.5 text-center">
        <KondisiBadge
          belumDiperiksa={belumDiperiksa}
          kondisi={pengadaan.kondisi?.baik}
          jenis="baik"
        />
      </td>

      <td className="whitespace-nowrap border-r border-slate-200 px-3 py-3.5 text-center">
        <KondisiBadge
          belumDiperiksa={belumDiperiksa}
          kondisi={pengadaan.kondisi?.rusak_ringan}
          jenis="rusak_ringan"
        />
      </td>

      <td className="whitespace-nowrap border-r border-slate-200 px-3 py-3.5 text-center">
        <KondisiBadge
          belumDiperiksa={belumDiperiksa}
          kondisi={pengadaan.kondisi?.rusak_berat}
          jenis="rusak_berat"
        />
      </td>

      <td className="px-4 py-3.5 align-middle">
        {pengadaan.catatan?.trim() ? (
          <p className="whitespace-normal break-words text-xs leading-5 text-slate-600">
            {pengadaan.catatan.trim()}
          </p>
        ) : (
          <span className="text-xs text-slate-400">-</span>
        )}
      </td>
    </tr>
  );
}

function PerubahanUnitBadge({ belumDiperiksa, selisih }) {
  if (belumDiperiksa || selisih === null || selisih === undefined) {
    return <span className="text-xs text-slate-400">—</span>;
  }

  if (selisih === 0) {
    return (
      <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
        0 Unit (Tetap)
      </span>
    );
  }

  const label =
    selisih > 0
      ? `+${formatAngka(selisih)} Unit`
      : `-${formatAngka(Math.abs(selisih))} Unit`;

  return (
    <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
      {label}
    </span>
  );
}

function KondisiBadge({ belumDiperiksa, kondisi, jenis }) {
  if (
    belumDiperiksa ||
    !kondisi ||
    kondisi.sesudah === null ||
    kondisi.sesudah === undefined
  ) {
    return <span className="text-xs text-slate-400">—</span>;
  }

  const sebelum = Number(kondisi.sebelum ?? 0);
  const sesudah = Number(kondisi.sesudah ?? 0);
  const selisih =
    kondisi.selisih !== null && kondisi.selisih !== undefined
      ? Number(kondisi.selisih)
      : sesudah - sebelum;

  const teksSelisih =
    selisih > 0
      ? `+${formatAngka(selisih)}`
      : selisih < 0
        ? `-${formatAngka(Math.abs(selisih))}`
        : "0";

  const teks = `${formatAngka(sesudah)} (${teksSelisih})`;

  if (sesudah === 0 && selisih === 0) {
    return (
      <span className="text-xs font-medium text-slate-600">{teks}</span>
    );
  }

  const kelasJenis = {
    baik: "border-emerald-200/80 bg-emerald-50 text-emerald-700",
    rusak_ringan: "border-amber-200/80 bg-amber-50 text-amber-700",
    rusak_berat: "border-rose-200/80 bg-rose-50 text-rose-700",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${kelasJenis[jenis] ?? "border-slate-200 bg-slate-50 text-slate-700"}`}
    >
      {teks}
    </span>
  );
}
