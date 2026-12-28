"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getLokasi,
  createLokasi,
  updateLokasi,
  deleteLokasi,
} from "@/lib/lokasi";
import { apiRequest } from "@/lib/api";
import LocationDrawer from "@/components/LocationDrawer";
import DataAsetPanel from "@/components/DataAsetPanel";
import { formatAngka } from "@/lib/aset";
import {
  Building2,
  ClipboardList,
  Plus,
  Search,
  Pencil,
  RefreshCw,
  Trash2,
  Eye,
  EyeOff,
} from "lucide-react";

const KATEGORI = [
  "Ruang Kelas",
  "Ruang Administrasi",
  "Ruang Penunjang",
  "Lainnya",
];

export default function MasterInventarisView() {
  const [lokasi, setLokasi] = useState([]);
  const [totalSemuaLokasi, setTotalSemuaLokasi] = useState(0);
  const [reloadLokasiKey, setReloadLokasiKey] = useState(0);
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState("create");
  const [selectedLokasi, setSelectedLokasi] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedDeleteLokasi, setSelectedDeleteLokasi] = useState(null);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteAlasan, setDeleteAlasan] = useState("kesalahan_input");
  const [deleteKeterangan, setDeleteKeterangan] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [showDeletePassword, setShowDeletePassword] = useState(false);

  const [tab, setTab] = useState("aset");
  const [openCreateAsetSignal, setOpenCreateAsetSignal] = useState(0);
  const [summaryAset, setSummaryAset] = useState(null);

  // Mengatur scroll ketika modal terbuka
  useEffect(() => {
    const isAnyModalOpen = drawerOpen || deleteModalOpen;

    if (!isAnyModalOpen) return;

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [drawerOpen, deleteModalOpen]);

  // Mengambil data lokasi
  useEffect(() => {
    let active = true;

    async function fetchLokasi() {
      setLoading(true);
      setError("");

      try {
        const data = await getLokasi({ search, kategori });
        if (!active) return;
        const daftar = Array.isArray(data) ? data : [];
        setLokasi(daftar);
        if (!search && !kategori) {
          setTotalSemuaLokasi(daftar.length);
        }
      } catch (err) {
        if (!active) return;
        setError(err.message || "Gagal mengambil data lokasi.");
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchLokasi();
    return () => {
      active = false;
    };
  }, [search, kategori, reloadLokasiKey]);

  // Mengambil total seluruh lokasi tanpa filter untuk badge tab
  useEffect(() => {
    let active = true;

    getLokasi({})
      .then((data) => {
        if (active && Array.isArray(data)) {
          setTotalSemuaLokasi(data.length);
        }
      })
      .catch(() => {
        // Abaikan; fallback memakai lokasi.length
      });

    return () => {
      active = false;
    };
  }, [reloadLokasiKey]);

  // Mengambil ringkasan aset
  useEffect(() => {
    const controller = new AbortController();

    apiRequest("/aset/summary", { signal: controller.signal })
      .then((response) => setSummaryAset(response.data || null))
      .catch(() => {
        if (!controller.signal.aborted) {
          setSummaryAset(null);
        }
      });

    return () => controller.abort();
  }, []);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(lokasi.length / pageSize)
  );
  const safePage = Math.min(page, totalPages);

  const dataHalaman = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return lokasi.slice(start, start + pageSize);
  }, [lokasi, safePage, pageSize]);

  // Membuka drawer tambah lokasi
  function bukaTambah() {
    setDrawerMode("create");
    setSelectedLokasi(null);
    setNotice("");
    setDrawerOpen(true);
  }

  // Membuka drawer edit lokasi
  function bukaEdit(item) {
    setDrawerMode("edit");
    setSelectedLokasi(item);
    setNotice("");
    setDrawerOpen(true);
  }

  // Membuka modal hapus lokasi
  function bukaHapus(item) {
    setSelectedDeleteLokasi(item);
    setDeletePassword("");
    setDeleteAlasan("kesalahan_input");
    setDeleteKeterangan("");
    setDeleteError("");
    setShowDeletePassword(false);
    setDeleteModalOpen(true);
  }

  // Menutup modal hapus lokasi
  function tutupHapus() {
    if (deleting) return;

    setDeleteModalOpen(false);
    setSelectedDeleteLokasi(null);
    setDeletePassword("");
    setDeleteKeterangan("");
    setDeleteError("");
  }

  // Menyimpan data lokasi (lempar ulang error agar ditampilkan di dalam LocationDrawer)
  async function simpanLokasi(payload) {
    setSaving(true);
    setNotice("");

    try {
      if (drawerMode === "edit") {
        await updateLokasi(selectedLokasi.id, payload);
        setNotice("Data lokasi berhasil diperbarui.");
      } else {
        await createLokasi(payload);
        setNotice("Lokasi berhasil ditambahkan.");
      }

      setDrawerOpen(false);
      setSelectedLokasi(null);
      setPage(1);
      setReloadLokasiKey((v) => v + 1);
    } catch (err) {
      throw err;
    } finally {
      setSaving(false);
    }
  }

  // Menghapus data lokasi
  async function konfirmasiHapusLokasi(event) {
    event.preventDefault();

    if (!selectedDeleteLokasi) return;

    setDeleting(true);
    setDeleteError("");
    setNotice("");
    setError("");

    try {
      await deleteLokasi(selectedDeleteLokasi.id, {
        password: deletePassword,
        alasan: deleteAlasan,
        keterangan: deleteKeterangan.trim(),
      });

      setDeleteModalOpen(false);
      setSelectedDeleteLokasi(null);
      setDeletePassword("");
      setDeleteKeterangan("");

      setNotice(
        `Lokasi "${selectedDeleteLokasi.nama_lokasi}" berhasil dihapus.`
      );

      setReloadLokasiKey((v) => v + 1);
    } catch (err) {
      setDeleteError(
        err.message || "Gagal menghapus lokasi."
      );
    } finally {
      setDeleting(false);
    }
  }

  // Menghitung rentang data
  const awal =
    lokasi.length === 0
      ? 0
      : (safePage - 1) * pageSize + 1;

  const akhir = Math.min(safePage * pageSize, lokasi.length);

  return (
    <div className="mx-auto w-full max-w-[1500px] px-3.5 py-4 sm:p-6 md:p-8">
      {/* JUDUL HALAMAN */}
      <div className="mb-5 flex flex-col items-stretch justify-between gap-3 sm:mb-7 sm:flex-row sm:items-start sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:mt-1 sm:text-2xl lg:text-[28px]">
            Master Inventaris
          </h1>

          <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500 sm:mt-1.5 sm:text-sm sm:leading-6">
            Pusat data tunggal (single source of truth) sarana dan prasarana
            SMAN 1 Bojonggede.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (tab === "aset") {
              setOpenCreateAsetSignal((value) => value + 1);
              return;
            }

            bukaTambah();
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 sm:w-auto sm:rounded-lg sm:py-3"
        >
          <Plus size={16} />
          {tab === "aset"
            ? "Tambah Aset Baru"
            : "Tambah Lokasi/Ruangan Baru"}
        </button>
      </div>

      {/* TAB */}
      <div className="mb-4 flex gap-4 overflow-x-auto border-b border-slate-200 [scrollbar-width:none] sm:mb-5 sm:gap-6 [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={() => setTab("aset")}
          className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 py-3 text-xs font-semibold ${
            tab === "aset"
              ? "border-blue-600 text-blue-700"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <ClipboardList size={15} />
          Data Aset

          <span
            className={`rounded px-2 py-0.5 text-xs ${
              tab === "aset"
                ? "bg-blue-50 text-blue-700"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {summaryAset
              ? formatAngka(summaryAset.total_jenis_barang)
              : "—"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setTab("lokasi")}
          className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 py-3 text-xs font-semibold ${
            tab === "lokasi"
              ? "border-blue-600 text-blue-700"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <Building2 size={15} />
          Data Lokasi/Ruangan

          <span
            className={`rounded px-2 py-0.5 text-xs ${
              tab === "lokasi"
                ? "bg-blue-50 text-blue-700"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {totalSemuaLokasi || lokasi.length}
          </span>
        </button>
      </div>

      {/* DATA ASET */}
      {tab === "aset" && (
        <DataAsetPanel
          setOpenCreateSignal={setOpenCreateAsetSignal}
          openCreateSignal={openCreateAsetSignal}
          summary={summaryAset}
          onAsetChanged={() => {
            apiRequest("/aset/summary")
              .then((response) => {
                setSummaryAset(response.data || null);
              })
              .catch(() => setSummaryAset(null));
          }}
        />
      )}

      {/* DATA LOKASI */}
      {tab === "lokasi" && (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {/* FILTER */}
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row">
            <div className="flex flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3">
              <Search
                size={16}
                className="shrink-0 text-slate-400"
              />

              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Cari nama ruangan..."
                aria-label="Cari nama ruangan"
                className="w-full bg-transparent py-3 text-xs outline-none"
              />
            </div>

            <select
              value={kategori}
              onChange={(event) => {
                setKategori(event.target.value);
                setPage(1);
              }}
              aria-label="Filter kategori"
              className="rounded-lg border border-slate-200 bg-white px-3 py-3 text-xs outline-none focus:border-blue-500"
            >
              <option value="">Semua Kategori</option>

              {KATEGORI.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* NOTIFIKASI */}
          {notice && (
            <div
              role="status"
              className="m-4 rounded-lg bg-green-50 p-3 text-xs text-green-800"
            >
              {notice}
            </div>
          )}

          {/* ERROR */}
          {error && (
            <div className="m-4 rounded-lg border border-red-200 bg-red-50 p-4">
              <p className="text-sm font-semibold text-red-700">
                Gagal memuat atau menyimpan data lokasi
              </p>

              <p className="mt-1 text-xs text-red-600">
                {error}
              </p>

              <button
                type="button"
                onClick={() => setReloadLokasiKey((v) => v + 1)}
                className="mt-3 inline-flex items-center gap-2 rounded border border-red-200 bg-white px-3 py-2 text-xs hover:bg-red-50"
              >
                <RefreshCw size={14} />
                Coba lagi
              </button>
            </div>
          )}

          {/* KARTU DATA LOKASI (MOBILE) */}
          <div className="divide-y divide-slate-100 md:hidden">
            {loading ? (
              <div className="space-y-3 p-3.5">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-24 animate-pulse rounded-xl border border-slate-100 bg-slate-50"
                  />
                ))}
              </div>
            ) : !error && dataHalaman.length === 0 ? (
              <div className="px-4 py-12 text-center">
                <p className="text-sm font-semibold text-slate-700">
                  Belum ada data lokasi
                </p>
                <p className="mt-1.5 text-xs text-slate-500">
                  Coba ubah pencarian atau tambahkan lokasi baru.
                </p>
              </div>
            ) : (
              dataHalaman.map((item) => (
                <div key={item.id} className="p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="min-w-0 break-words text-xs font-bold leading-5 text-slate-800">
                      {item.nama_lokasi}
                    </p>
                    <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700">
                      {item.kategori === "Lainnya"
                        ? item.kategori_lainnya || "Lainnya"
                        : item.kategori}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => bukaEdit(item)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:border-blue-300 hover:text-blue-700"
                    >
                      <Pencil size={13} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => bukaHapus(item)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={13} />
                      Hapus
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* TABEL DATA LOKASI (TABLET & DESKTOP) */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[600px] text-left">
              <thead className="bg-slate-50">
                <tr>
                  {[
                    "NAMA LOKASI/RUANGAN",
                    "KATEGORI",
                    "AKSI",
                  ].map((kolom) => (
                    <th
                      key={kolom}
                      className="border-b border-slate-200 px-5 py-4 text-center text-xs font-bold tracking-wider text-slate-500"
                    >
                      {kolom}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <tr key={index}>
                      {Array.from({ length: 3 }).map((_, col) => (
                        <td
                          key={col}
                          className="border-b border-slate-100 p-5"
                        >
                          <div className="h-4 animate-pulse rounded bg-slate-100" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : !error && dataHalaman.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-5 py-16 text-center"
                    >
                      <p className="text-sm font-semibold text-slate-700">
                        Belum ada data lokasi
                      </p>

                      <p className="mt-2 text-xs text-slate-500">
                        Coba ubah pencarian atau tambahkan lokasi baru.
                      </p>
                    </td>
                  </tr>
                ) : (
                  dataHalaman.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50"
                    >
                      <td className="border-b border-slate-100 px-5 py-4 text-center">
                        <p className="text-xs font-semibold text-slate-800">
                          {item.nama_lokasi}
                        </p>
                      </td>

                      <td className="border-b border-slate-100 px-5 py-4 text-center">
                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                          {item.kategori === "Lainnya"
                            ? item.kategori_lainnya || "Lainnya"
                            : item.kategori}
                        </span>
                      </td>

                      <td className="border-b border-slate-100 px-5 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => bukaEdit(item)}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:border-blue-300 hover:text-blue-700"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => bukaHapus(item)}
                            className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          {!loading && !error && lokasi.length > 0 && (
            <footer className="flex flex-col gap-4 border-t border-slate-100 px-5 py-4 text-xs text-slate-500 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="jumlah-baris">
                  Baris per halaman:
                </label>

                <select
                  id="jumlah-baris"
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value));
                    setPage(1);
                  }}
                  className="rounded border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-600 outline-none focus:border-blue-500"
                >
                  {[5, 10, 20].map((jumlah) => (
                    <option key={jumlah} value={jumlah}>
                      {jumlah}
                    </option>
                  ))}
                </select>

                <span>
                  Menampilkan {awal}–{akhir} dari{" "}
                  {formatAngka(lokasi.length)} ruangan
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() =>
                    setPage((p) => Math.max(1, p - 1))
                  }
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Sebelumnya
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((nomor) => (
                  <button
                    key={nomor}
                    type="button"
                    onClick={() => setPage(nomor)}
                    disabled={loading}
                    aria-current={
                      page === nomor ? "page" : undefined
                    }
                    className={`flex h-8 min-w-8 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                      page === nomor
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {nomor}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={page >= totalPages || loading}
                  onClick={() =>
                    setPage((p) => Math.min(totalPages, p + 1))
                  }
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Berikutnya
                </button>
              </div>
            </footer>
          )}
        </section>
      )}

      {/* DRAWER TAMBAH / EDIT */}
      <LocationDrawer
        open={drawerOpen}
        mode={drawerMode}
        initialData={selectedLokasi}
        saving={saving}
        onClose={() => {
          if (saving) return;

          setDrawerOpen(false);
          setSelectedLokasi(null);
        }}
        onSave={simpanLokasi}
      />

      {/* MODAL HAPUS LOKASI */}
      {deleteModalOpen && selectedDeleteLokasi && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-hidden bg-slate-950/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-location-title"
            className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
          >
            <form
              onSubmit={konfirmasiHapusLokasi}
              className="flex min-h-0 flex-1 flex-col"
            >
              {/* HEADER */}
              <div className="shrink-0 border-b border-slate-200 px-4 py-4 sm:px-6 sm:py-5">
                <div className="flex items-center justify-between">
                  <h2
                    id="delete-location-title"
                    className="text-base font-bold text-slate-900"
                  >
                    Hapus Lokasi/Ruangan
                  </h2>

                  <button
                    type="button"
                    onClick={tutupHapus}
                    disabled={deleting}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                    aria-label="Tutup modal"
                  >
                    ✕
                  </button>
                </div>

                {/* Peringatan */}
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                  <p className="text-xs leading-5 text-amber-800">
                    Lokasi yang masih memiliki stok aset tidak dapat
                    dihapus. Penghapusan lokasi bersifat permanen.
                  </p>
                </div>
              </div>

              {/* FORM */}
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
                {/* Informasi lokasi */}
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Lokasi yang akan dihapus
                  </p>

                  <p className="mt-2 text-sm font-semibold text-slate-800">
                    {selectedDeleteLokasi.nama_lokasi}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {selectedDeleteLokasi.kategori === "Lainnya"
                      ? selectedDeleteLokasi.kategori_lainnya || "Lainnya"
                      : selectedDeleteLokasi.kategori}
                  </p>
                </div>

                {/* Alasan */}
                <div>
                  <label
                    htmlFor="delete-alasan"
                    className="mb-2 block text-xs font-semibold text-slate-700"
                  >
                    Alasan Penghapusan
                  </label>

                  <select
                    id="delete-alasan"
                    value={deleteAlasan}
                    onChange={(event) => {
                      setDeleteAlasan(event.target.value);
                      setDeleteError("");
                    }}
                    disabled={deleting}
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="kesalahan_input">
                      Kesalahan input
                    </option>

                    <option value="data_duplikat">
                      Data duplikat
                    </option>

                    <option value="lainnya">
                      Lainnya
                    </option>
                  </select>
                </div>

                {/* Keterangan */}
                <div>
                  <label
                    htmlFor="delete-keterangan"
                    className="mb-2 block text-xs font-semibold text-slate-700"
                  >
                    Keterangan{" "}
                    {deleteAlasan === "lainnya" && (
                      <span className="text-red-500">*</span>
                    )}
                  </label>

                  <textarea
                    id="delete-keterangan"
                    value={deleteKeterangan}
                    onChange={(event) =>
                      setDeleteKeterangan(event.target.value)
                    }
                    disabled={deleting}
                    maxLength={500}
                    required={deleteAlasan === "lainnya"}
                    rows={3}
                    placeholder="Masukkan keterangan penghapusan..."
                    className="w-full resize-none rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                  />

                  <p className="mt-1 text-right text-xs text-slate-400">
                    {deleteKeterangan.length}/500 karakter
                  </p>
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="delete-password"
                    className="mb-2 block text-xs font-semibold text-slate-700"
                  >
                    Password Akun Wakasek Sarpras
                  </label>

                  <div className="relative">
                    <input
                      id="delete-password"
                      type={showDeletePassword ? "text" : "password"}
                      value={deletePassword}
                      onChange={(event) =>
                        setDeletePassword(event.target.value)
                      }
                      disabled={deleting}
                      required
                      autoComplete="current-password"
                      placeholder="Masukkan password"
                      className="w-full rounded-lg border border-slate-200 px-3 py-3 pr-11 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowDeletePassword((value) => !value)
                      }
                      disabled={deleting}
                      aria-label={
                        showDeletePassword
                          ? "Sembunyikan password"
                          : "Tampilkan password"
                      }
                      className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center justify-center text-slate-400 transition-colors hover:text-slate-700 disabled:opacity-50"
                    >
                      {showDeletePassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Error */}
                {deleteError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
                  >
                    {deleteError}
                  </div>
                )}
              </div>

              {/* FOOTER */}
              <div className="flex shrink-0 justify-end gap-3 border-t border-slate-200 p-5">
                <button
                  type="button"
                  onClick={tutupHapus}
                  disabled={deleting}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={deleting}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-700 disabled:cursor-wait disabled:opacity-60"
                >
                  <Trash2 size={14} />
                  {deleting ? "Menghapus..." : "Hapus Lokasi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}