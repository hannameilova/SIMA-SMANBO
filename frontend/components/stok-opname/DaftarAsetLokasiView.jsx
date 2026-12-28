"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  RefreshCw,
} from "lucide-react";

import StokOpnamePageHeader from "@/components/stok-opname/StokOpnamePageHeader";
import {
  createSesiStokOpname,
  getAsetLokasiStokOpname,
} from "@/lib/stok-opname/api";
import {
  formatAngka,
  formatTerakhirOpname,
  labelKategoriRuangan,
} from "@/lib/stok-opname/utils";

function formatKategoriBarang(kategori) {
  const normal = String(kategori || "")
    .trim()
    .toLowerCase();

  if (normal === "habis_pakai") return "Habis Pakai";
  if (normal === "tidak_habis_pakai") return "Tidak Habis Pakai";

  return normal
    .split("_")
    .filter(Boolean)
    .map((kata) => kata.charAt(0).toUpperCase() + kata.slice(1))
    .join(" ");
}

function getStatusBadgeInfo(statusOpname) {
  if (statusOpname === "berlangsung" || statusOpname === "sedang_berlangsung") {
    return {
      label: "Sedang Berlangsung",
      badgeClass: "border-blue-200/80 bg-blue-50 text-blue-600",
      Icon: Clock,
    };
  }

  if (statusOpname === "selesai_opname" || statusOpname === "selesai") {
    return {
      label: "Selesai Opname",
      badgeClass: "border-emerald-200/80 bg-emerald-50 text-emerald-700",
      Icon: CheckCircle2,
    };
  }

  return {
    label: "Belum Diperiksa",
    badgeClass: "border-amber-200/80 bg-amber-50 text-amber-700",
    Icon: Clock,
  };
}

export default function DaftarAsetLokasiView({ idLokasi }) {
  const router = useRouter();
  const idValid = Number.isSafeInteger(idLokasi) && idLokasi > 0;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(idValid);
  const [error, setError] = useState("");
  const [errorAksi, setErrorAksi] = useState("");
  const [startingSession, setStartingSession] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!idValid) return;

    const controller = new AbortController();

    async function muat() {
      setLoading(true);
      setError("");

      try {
        const hasil = await getAsetLokasiStokOpname(
          idLokasi,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setData(hasil);
        }
      } catch (err) {
        if (controller.signal.aborted || err?.name === "AbortError") return;

        setError(
          err instanceof Error
            ? err.message
            : "Daftar aset ruangan gagal dimuat."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    muat();

    return () => controller.abort();
  }, [idLokasi, idValid, reloadKey]);

  // Ambil ulang data terbaru jika halaman dipulihkan dari browser bfcache
  useEffect(() => {
    if (!idValid) return;

    const handlePageShow = (event) => {
      if (event.persisted) {
        setReloadKey((nilai) => nilai + 1);
      }
    };

    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, [idValid]);

  const handleMulaiOpname = useCallback(async () => {
    if (!data?.lokasi || startingSession) return;

    const statusOpname = data.lokasi.status_opname;
    const idOpnameAktif = Number(data.lokasi.id_opname);

    // Jika sudah ada sesi aktif, langsung lanjutkan tanpa membuat duplikat
    if (
      (statusOpname === "berlangsung" || statusOpname === "sedang_berlangsung") &&
      Number.isSafeInteger(idOpnameAktif) &&
      idOpnameAktif > 0
    ) {
      router.push(`/stok-opname/${idOpnameAktif}/pengecekan`);
      return;
    }

    setStartingSession(true);
    setErrorAksi("");

    try {
      const sesi = await createSesiStokOpname(data.lokasi.id);
      const idOpname = Number(sesi?.id_opname);

      if (!Number.isSafeInteger(idOpname) || idOpname <= 0) {
        throw new Error("Sesi stok opname berhasil dibuat tanpa ID sesi.");
      }

      router.push(`/stok-opname/${idOpname}/pengecekan`);
    } catch (err) {
      if (err?.status === 409) {
        const idAktif = Number(err?.data?.id_opname);
        if (Number.isSafeInteger(idAktif) && idAktif > 0) {
          router.push(`/stok-opname/${idAktif}/pengecekan`);
          return;
        }
      }

      setErrorAksi(
        err instanceof Error
          ? err.message
          : "Sesi stok opname gagal dimulai."
      );
    } finally {
      setStartingSession(false);
    }
  }, [data, router, startingSession]);

  const pesanError = idValid ? error : "ID lokasi ruangan tidak valid.";

  const lokasi = data?.lokasi;
  const ringkasan = data?.ringkasan;
  const daftarAset = data?.daftar_aset ?? [];

  const statusOpname = lokasi?.status_opname ?? "belum_diperiksa";
  const sedangBerlangsung =
    statusOpname === "berlangsung" || statusOpname === "sedang_berlangsung";
  const sudahSelesai =
    statusOpname === "selesai_opname" || statusOpname === "selesai";

  const statusBadge = getStatusBadgeInfo(statusOpname);
  const StatusIcon = statusBadge.Icon;

  const kategoriLabel = lokasi
    ? labelKategoriRuangan(lokasi.kategori, lokasi.kategori_lainnya)
    : "";

  const terakhirOpnameInfo = formatTerakhirOpname(lokasi?.terakhir_opname);
  const riwayatChipLabel = lokasi?.terakhir_opname
    ? terakhirOpnameInfo.teks
    : "Belum Pernah";

  const subjudulHeader = sedangBerlangsung
    ? "Berikut adalah daftar aset tercatat di ruangan ini. Sesi stok opname untuk lokasi ini sedang berlangsung."
    : sudahSelesai
      ? "Berikut adalah daftar aset tercatat di ruangan ini berdasarkan data inventaris sistem."
      : "Berikut adalah daftar aset tercatat di ruangan ini. Lokasi ini belum pernah dilakukan pemeriksaan stok opname.";

  return (
    <div className="min-h-full bg-[#f7f9fc]">
      <div className="mx-auto w-full max-w-[1500px] px-3.5 py-5 sm:px-5 sm:py-6 md:px-6 lg:px-8 lg:py-7">
        <StokOpnamePageHeader tahapAktif={1} subjudul={subjudulHeader} />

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
                Daftar aset tidak dapat dimuat
              </h2>

              <p className="mx-auto mt-1.5 max-w-lg text-xs leading-6 text-slate-500 sm:text-sm">
                {pesanError || "Data aset ruangan tidak tersedia."}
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
                  href="/stok-opname"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-bold text-slate-600 hover:bg-slate-100 sm:text-sm"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Kembali ke Stok Opname
                </Link>
              </div>
            </section>
          ) : (
            <>
              {/* Informasi Ruangan */}
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:px-6 sm:py-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">
                      Ruangan
                    </p>
                    <h2 className="mt-0.5 text-base font-bold text-slate-900 sm:text-lg">
                      {lokasi.nama_lokasi}
                    </h2>

                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span>{kategoriLabel}</span>
                      </span>

                      <span aria-hidden="true" className="text-slate-300">
                        •
                      </span>

                      <span>
                        Terakhir Opname:{" "}
                        <strong className="font-semibold text-slate-700">
                          {terakhirOpnameInfo.teks}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusBadge.badgeClass}`}
                  >
                    <StatusIcon className="h-3.5 w-3.5" />
                    <span>{statusBadge.label}</span>
                  </span>
                </div>
              </section>

              {/* Ringkasan Data Inventaris Sistem */}
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:px-6 sm:py-5">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Data Inventaris Sistem
                  </p>
                  <h2 className="mt-0.5 text-lg font-extrabold text-slate-900 sm:text-xl">
                    {formatAngka(ringkasan.jumlah_jenis_barang)} Jenis Barang
                    Terdaftar
                  </h2>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
                  <StatistikBox
                    label="Total Unit"
                    nilai={ringkasan.total_unit}
                    warna="text-slate-900"
                  />

                  <StatistikBox
                    label="Kondisi Baik"
                    nilai={ringkasan.kondisi_baik}
                    warna="text-emerald-600"
                  />

                  <StatistikBox
                    label="Rusak"
                    nilai={ringkasan.kondisi_rusak_total}
                    warna="text-amber-600"
                  />
                </div>

                <div className="mt-3.5 flex flex-wrap items-center gap-2">
                  <span className="rounded-lg border border-blue-400 bg-blue-50/70 px-3 py-1.5 text-xs font-semibold text-blue-700">
                    Total Sistem: {formatAngka(ringkasan.total_unit)} Unit
                  </span>
                </div>
              </section>

              {/* Tabel & Kartu Rincian Barang */}
              <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:px-6 sm:py-5">
                <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                  Rincian Barang ({formatAngka(daftarAset.length)})
                </h2>

                {/* Kartu Mobile */}
                <div className="mt-3.5 space-y-2.5 md:hidden">
                  {daftarAset.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-xs text-slate-500">
                      Belum ada aset tercatat pada ruangan ini.
                    </p>
                  ) : (
                    daftarAset.map((item, index) => (
                      <article
                        key={`${item.id_barang}-${item.id_pengadaan}`}
                        className="rounded-xl border border-slate-200 bg-white p-3.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold text-slate-400">
                              #{index + 1} • {formatKategoriBarang(item.kategori)} ({item.tahun_pengadaan})
                            </p>
                            <h3 className="mt-0.5 break-words text-xs font-bold leading-5 text-slate-900">
                              {item.nama_barang}
                            </h3>
                          </div>
                          <span className="shrink-0 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                            {formatAngka(item.total_unit)} Unit
                          </span>
                        </div>

                        <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center">
                          <div className="rounded-lg border border-emerald-100 bg-emerald-50/50 px-1.5 py-1.5">
                            <p className="text-[10px] font-semibold text-emerald-700">Baik</p>
                            <div className="mt-1">
                              <KondisiUnitBadge jumlah={item.kondisi?.baik ?? 0} jenis="baik" />
                            </div>
                          </div>
                          <div className="rounded-lg border border-amber-100 bg-amber-50/50 px-1.5 py-1.5">
                            <p className="text-[10px] font-semibold text-amber-700">R. Ringan</p>
                            <div className="mt-1">
                              <KondisiUnitBadge jumlah={item.kondisi?.rusak_ringan ?? 0} jenis="rusak_ringan" />
                            </div>
                          </div>
                          <div className="rounded-lg border border-rose-100 bg-rose-50/50 px-1.5 py-1.5">
                            <p className="text-[10px] font-semibold text-rose-700">R. Berat</p>
                            <div className="mt-1">
                              <KondisiUnitBadge jumlah={item.kondisi?.rusak_berat ?? 0} jenis="rusak_berat" />
                            </div>
                          </div>
                        </div>
                      </article>
                    ))
                  )}
                </div>

                {/* Tabel Desktop */}
                <div className="mt-3.5 hidden overflow-x-auto rounded-xl border border-slate-200 md:block">
                  <table className="w-full min-w-[680px] border-collapse text-left">
                    <thead>
                      <tr className="bg-[#f8fafc] text-xs font-semibold text-slate-500">
                        <th
                          rowSpan={2}
                          className="w-14 border-b border-r border-slate-200 px-3 py-3 text-center align-middle"
                        >
                          No
                        </th>
                        <th
                          rowSpan={2}
                          className="min-w-[240px] border-b border-r border-slate-200 px-4 py-3 align-middle"
                        >
                          Nama Barang
                        </th>
                        <th
                          rowSpan={2}
                          className="w-28 whitespace-nowrap border-b border-r border-slate-200 px-3 py-3 text-center align-middle"
                        >
                          Total Unit
                        </th>
                        <th
                          colSpan={3}
                          className="border-b border-slate-200 px-3 py-2 text-center"
                        >
                          Kondisi Aset
                        </th>
                      </tr>

                      <tr className="text-xs font-semibold">
                        <th className="w-28 whitespace-nowrap border-b border-r border-slate-200 bg-emerald-50/90 px-3 py-2 text-center text-emerald-700">
                          Baik
                        </th>
                        <th className="w-32 whitespace-nowrap border-b border-r border-slate-200 bg-amber-50/90 px-3 py-2 text-center text-amber-700">
                          Rusak Ringan
                        </th>
                        <th className="w-32 whitespace-nowrap border-b border-slate-200 bg-rose-50/90 px-3 py-2 text-center text-rose-700">
                          Rusak Berat
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-200 bg-white text-sm">
                      {daftarAset.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-4 py-8 text-center text-xs text-slate-500 sm:text-sm"
                          >
                            Belum ada aset tercatat pada ruangan ini.
                          </td>
                        </tr>
                      ) : (
                        daftarAset.map((item, index) => (
                          <tr
                            key={`${item.id_barang}-${item.id_pengadaan}`}
                            className="transition-colors hover:bg-slate-50/50"
                          >
                            <td className="border-r border-slate-200 px-3 py-3.5 text-center text-xs font-medium text-slate-500">
                              {index + 1}
                            </td>

                            <td className="border-r border-slate-200 px-4 py-3.5">
                              <span className="font-semibold text-slate-900">
                                {item.nama_barang}
                              </span>

                              <p className="mt-1 text-xs text-slate-500">
                                {formatKategoriBarang(item.kategori)} •
                                Pengadaan {item.tahun_pengadaan}
                              </p>
                            </td>

                            <td className="whitespace-nowrap border-r border-slate-200 px-3 py-3.5 text-center text-xs font-bold text-slate-900 sm:text-sm">
                              {formatAngka(item.total_unit)} Unit
                            </td>

                            <td className="whitespace-nowrap border-r border-slate-200 px-3 py-3.5 text-center">
                              <KondisiUnitBadge
                                jumlah={item.kondisi?.baik ?? 0}
                                jenis="baik"
                              />
                            </td>

                            <td className="whitespace-nowrap border-r border-slate-200 px-3 py-3.5 text-center">
                              <KondisiUnitBadge
                                jumlah={item.kondisi?.rusak_ringan ?? 0}
                                jenis="rusak_ringan"
                              />
                            </td>

                            <td className="whitespace-nowrap px-3 py-3.5 text-center">
                              <KondisiUnitBadge
                                jumlah={item.kondisi?.rusak_berat ?? 0}
                                jenis="rusak_berat"
                              />
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              {errorAksi && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p className="break-words">{errorAksi}</p>
                </div>
              )}

              {/* Footer & Tombol Aksi */}
              <div className="sticky bottom-0 z-30 mt-2 pb-4 pt-2">
                <section className="flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50/95 p-4 shadow-[0_-8px_30px_rgba(15,23,42,0.08)] backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />

                    <div className="min-w-0">
                      <p className="text-sm font-bold text-amber-950">
                        {sedangBerlangsung
                          ? "Sesi Stok Opname Sedang Berlangsung"
                          : sudahSelesai
                            ? "Daftar Aset Ditampilkan dalam Mode Lihat Saja"
                            : "Lokasi Ini Belum Pernah Dilakukan Stok Opname"}
                      </p>

                      <p className="mt-0.5 text-xs leading-5 text-amber-900/80">
                        {sedangBerlangsung
                          ? "Daftar aset ditampilkan dalam mode lihat saja. Anda dapat melanjutkan sesi pemeriksaan yang sedang berjalan."
                          : "Daftar aset ditampilkan dalam mode lihat saja berdasarkan data inventaris sistem saat ini."}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:shrink-0 sm:items-center">
                    <Link
                      href="/stok-opname"
                      className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:text-sm"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span>Kembali ke Stok Opname</span>
                    </Link>

                    <button
                      type="button"
                      onClick={handleMulaiOpname}
                      disabled={startingSession || daftarAset.length === 0}
                      className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
                    >
                      {startingSession ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Memproses...</span>
                        </>
                      ) : (
                        <>
                          <span>
                            {sedangBerlangsung
                              ? "Lanjutkan Stok Opname"
                              : "Mulai Stok Opname"}
                          </span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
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

function StatistikBox({ label, nilai, warna }) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-[#f8fafc] px-2.5 py-2.5 sm:px-4 sm:py-3.5">
      <p className={`text-lg font-extrabold leading-none sm:text-2xl ${warna}`}>
        {formatAngka(nilai)}
      </p>
      <p className="mt-1 text-[10px] font-medium leading-tight text-slate-500 sm:mt-1.5 sm:text-xs">{label}</p>
    </div>
  );
}

function KondisiUnitBadge({ jumlah, jenis }) {
  const nilai = Number(jumlah ?? 0);

  if (nilai === 0) {
    return (
      <span className="inline-flex min-w-[28px] items-center justify-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
        0
      </span>
    );
  }

  const kelasJenis = {
    baik: "border-emerald-200/80 bg-emerald-50 text-emerald-700",
    rusak_ringan: "border-amber-200/80 bg-amber-50 text-amber-700",
    rusak_berat: "border-rose-200/80 bg-rose-50 text-rose-700",
  };

  return (
    <span
      className={`inline-flex min-w-[28px] items-center justify-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        kelasJenis[jenis] ?? "border-slate-200 bg-slate-100 text-slate-600"
      }`}
    >
      {formatAngka(nilai)}
    </span>
  );
}
