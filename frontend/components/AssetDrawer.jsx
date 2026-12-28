"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ChevronDown,
  RefreshCw,
  X,
} from "lucide-react";
import { formatAngka, labelKategori } from "@/lib/aset";
import LokasiMultiSelectModal from "@/components/LokasiMultiSelectModal";

const KATEGORI_OPTIONS = [
  { value: "tidak_habis_pakai", label: "Tidak Habis Pakai" },
  { value: "habis_pakai", label: "Habis Pakai" },
];

function formatNama(value) {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .map((word) => {
      if (!word) return "";

      return word
        .split("-")
        .map((part) => {
          if (!part) return "";

          // Pertahankan kata/kode produk yang sudah ditulis dengan huruf kapital oleh pengguna (mis. EB-X600, HDMI, IPA, IPS, TU)
          if (/[A-Z]/.test(part.slice(1)) || /^[A-Z0-9]+$/.test(part)) {
            return part;
          }

          if (/^(i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii|xiii|xiv|xv)$/i.test(part)) {
            return part.toUpperCase();
          }

          return part.charAt(0).toUpperCase() + part.slice(1);
        })
        .join("-");
    })
    .join(" ");
}

/**
 * Menghitung pembagian unit merata ke lokasi terpilih berdasarkan urutan lokasi.
 */
function computeEvenDistribution(totalUnit, orderedLocationIds) {
  const count = orderedLocationIds.length;
  if (count === 0 || !Number.isInteger(totalUnit) || totalUnit <= 0) {
    return {};
  }

  const base = Math.floor(totalUnit / count);
  const remainder = totalUnit % count;
  const next = {};

  orderedLocationIds.forEach((id, index) => {
    next[id] = String(base + (index < remainder ? 1 : 0));
  });

  return next;
}

function AssetDrawerContent({
  mode = "create",
  initialData = null,
  lokasiOptions = [],
  saving = false,
  onClose,
  onSave,
}) {
  const [nama, setNama] = useState(() => initialData?.nama_barang || "");
  const [kategori, setKategori] = useState(() => initialData?.kategori || "");
  const [tahun, setTahun] = useState("");
  const [jumlah, setJumlah] = useState("");
  const [selectedLocationIds, setSelectedLocationIds] = useState([]);
  const [distributionMap, setDistributionMap] = useState({});
  const [showDetails, setShowDetails] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [error, setError] = useState("");

  const normalizedLokasiOptions = useMemo(
    () =>
      lokasiOptions.map((item) => ({
        ...item,
        id: Number(item.id),
      })),
    [lokasiOptions]
  );

  const orderedSelectedLocations = useMemo(() => {
    const selectedSet = new Set(selectedLocationIds.map(Number));
    return normalizedLokasiOptions.filter((item) => selectedSet.has(item.id));
  }, [normalizedLokasiOptions, selectedLocationIds]);

  const orderedSelectedIds = useMemo(
    () => orderedSelectedLocations.map((item) => item.id),
    [orderedSelectedLocations]
  );

  useEffect(() => {
    if (locationModalOpen) return;

    function handleEscape(event) {
      if (event.key === "Escape" && !saving) onClose();
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [locationModalOpen, saving, onClose]);

  const parsedTotal = Number(jumlah);
  const isTotalValid =
    jumlah !== "" && Number.isInteger(parsedTotal) && parsedTotal > 0;

  const distributionStats = useMemo(() => {
    const selectedCount = orderedSelectedLocations.length;

    const rows = orderedSelectedLocations.map((loc) => {
      const rawValue = distributionMap[loc.id] ?? "";
      const numValue = Number(rawValue);
      const isValidItem =
        rawValue !== "" && Number.isInteger(numValue) && numValue >= 1;

      const safeCount =
        rawValue !== "" && Number.isInteger(numValue) && numValue > 0
          ? numValue
          : 0;

      return {
        id: loc.id,
        nama_lokasi: loc.nama_lokasi,
        rawValue,
        numValue: safeCount,
        isValidItem,
      };
    });

    const totalDistributed = rows.reduce((sum, row) => sum + row.numValue, 0);
    const hasInvalidItem = rows.some((row) => !row.isValidItem);

    const sisa = isTotalValid ? parsedTotal - totalDistributed : 0;
    const isDistributionValid =
      selectedCount > 0 && isTotalValid && !hasInvalidItem && sisa === 0;

    let averageLabel = "—";
    if (selectedCount > 0 && isTotalValid) {
      const base = Math.floor(parsedTotal / selectedCount);
      const rem = parsedTotal % selectedCount;
      if (selectedCount === 1 || rem === 0) {
        averageLabel = `${formatAngka(base)} Unit`;
      } else {
        averageLabel = `${formatAngka(base)}–${formatAngka(base + 1)} Unit`;
      }
    }

    return {
      selectedCount,
      rows,
      totalDistributed,
      hasInvalidItem,
      sisa,
      isDistributionValid,
      averageLabel,
    };
  }, [orderedSelectedLocations, distributionMap, isTotalValid, parsedTotal]);

  const isEdit = mode === "edit";

  function handleTotalUnitChange(value) {
    setJumlah(value);
    const nextTotal = Number(value);
    if (
      value !== "" &&
      Number.isInteger(nextTotal) &&
      nextTotal > 0 &&
      orderedSelectedIds.length > 0
    ) {
      setDistributionMap(computeEvenDistribution(nextTotal, orderedSelectedIds));
    } else if (orderedSelectedIds.length > 0) {
      setDistributionMap({});
    }
  }

  function handleApplyLocations(newIds) {
    const newSet = new Set(newIds.map(Number));
    const orderedIds = normalizedLokasiOptions
      .filter((item) => newSet.has(item.id))
      .map((item) => item.id);

    setSelectedLocationIds(orderedIds);
    setLocationModalOpen(false);

    if (isTotalValid && orderedIds.length > 0) {
      setDistributionMap(computeEvenDistribution(parsedTotal, orderedIds));
    } else {
      setDistributionMap({});
    }
  }

  function handleManualDistributionChange(lokasiId, value) {
    if (value !== "" && !/^\d+$/.test(value)) {
      return;
    }

    setDistributionMap((prev) => ({
      ...prev,
      [lokasiId]: value,
    }));
  }

  function handleRedistribute() {
    if (!isTotalValid || orderedSelectedIds.length === 0) return;
    setDistributionMap(computeEvenDistribution(parsedTotal, orderedSelectedIds));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const namaBarang = formatNama(nama.trim());

    if (namaBarang.length < 2) {
      setError("Nama barang minimal 2 karakter.");
      return;
    }

    if (namaBarang.length > 150) {
      setError("Nama barang maksimal 150 karakter.");
      return;
    }

    if (!/\p{L}/u.test(namaBarang)) {
      setError("Nama barang harus mengandung setidaknya satu huruf.");
      return;
    }

    if (!/^[\p{L}\p{M}\p{N} .,/&()+-]+$/u.test(namaBarang)) {
      setError(
        "Nama barang hanya boleh berisi huruf, angka, spasi, serta tanda baca standar (. , / & ( ) + -)."
      );
      return;
    }

    if (!namaBarang) {
      setError("Nama barang wajib diisi.");
      return;
    }

    if (!KATEGORI_OPTIONS.some((item) => item.value === kategori)) {
      setError("Silakan pilih kategori.");
      return;
    }

    if (isEdit) {
      try {
        await onSave({
          nama_barang: namaBarang,
          kategori,
        });
      } catch (err) {
        setError(err.message || "Gagal menyimpan data barang.");
      }
      return;
    }

    const tahunPengadaan = Number(tahun);
    const tahunSekarang = new Date().getFullYear();

    if (
      !Number.isInteger(tahunPengadaan) ||
      tahunPengadaan < 1901 ||
      tahunPengadaan > tahunSekarang
    ) {
      setError(
        `Tahun pengadaan harus berupa tahun valid antara 1901 dan ${tahunSekarang}.`
      );
      return;
    }

    if (distributionStats.selectedCount === 0) {
      setError("Minimal satu lokasi harus dipilih.");
      return;
    }

    if (!isTotalValid) {
      setError("Total jumlah unit harus berupa bilangan bulat lebih dari 0.");
      return;
    }

    if (distributionStats.hasInvalidItem) {
      setError("Setiap lokasi harus mendapatkan minimal 1 unit.");
      return;
    }

    if (distributionStats.sisa !== 0) {
      setError(
        "Total seluruh distribusi harus sama dengan Total Jumlah Unit pengadaan."
      );
      return;
    }

    try {
      await onSave({
        nama_barang: namaBarang,
        kategori,
        tahun_pengadaan: tahunPengadaan,
        jumlah: parsedTotal,
        distribusi: distributionStats.rows.map((row) => ({
          id_lokasi: row.id,
          jumlah: row.numValue,
        })),
      });
    } catch (err) {
      setError(err.message || "Gagal menyimpan data barang.");
    }
  }

  const totalAvailableLokasi = normalizedLokasiOptions.length;
  const allLokasiSelected =
    totalAvailableLokasi > 0 &&
    distributionStats.selectedCount === totalAvailableLokasi;

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Tutup drawer"
        onClick={onClose}
        disabled={saving}
        className="absolute inset-0 bg-slate-950/40"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="asset-drawer-title"
        className="absolute inset-y-0 right-0 flex w-full max-w-lg flex-col bg-white shadow-2xl"
      >
        <header className="flex shrink-0 items-center justify-between border-b border-slate-200 px-4 py-3.5 sm:px-6 sm:py-4">
          <h2
            id="asset-drawer-title"
            className="text-base font-bold text-slate-900"
          >
            {isEdit ? "Ubah Data Barang" : "Tambah Aset Baru"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Tutup"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X size={16} />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 sm:p-6">
            <section>
              <h3 className="text-sm font-semibold text-slate-900">
                {isEdit ? "Informasi Dasar" : "Informasi Barang"}
              </h3>

              {isEdit && (
                <div className="mt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-sky-50 px-2.5 py-1 text-[10px] font-medium text-sky-700">
                      {labelKategori(initialData?.kategori)}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-medium text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Aktif
                    </span>
                  </div>
                  <p className="mt-3 text-base font-bold text-slate-900">
                    {initialData?.nama_barang}
                  </p>
                </div>
              )}

              {isEdit && (
                <div className="mt-5">
                  <label
                    htmlFor="kode-barang"
                    className="mb-2 block text-xs font-semibold text-slate-800"
                  >
                    Kode Barang
                  </label>
                  <input
                    id="kode-barang"
                    value={initialData?.kode_barang || ""}
                    disabled
                    className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2.5 text-sm text-slate-600"
                  />
                </div>
              )}

              <div className={isEdit ? "mt-5" : "mt-3.5"}>
                <label
                  htmlFor="nama-barang"
                  className="mb-1.5 block text-xs font-semibold text-slate-800"
                >
                  Nama Barang
                </label>
                <input
                  id="nama-barang"
                  autoFocus
                  type="text"
                  value={nama}
                  onChange={(event) => {
                    const value = event.target.value
                      .replace(/[^\p{L}\p{M}\p{N} .,/&()+-]/gu, "")
                      .replace(/\s+/g, " ")
                      .replace(/^\s+/, "");

                    setNama(value);
                  }}
                  placeholder="Contoh: Proyektor Epson EB-X600"
                  minLength={2}
                  maxLength={150}
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="mt-4">
                <label
                  htmlFor="kategori-barang"
                  className="mb-1.5 block text-xs font-semibold text-slate-800"
                >
                  Kategori
                </label>
                <select
                  id="kategori-barang"
                  value={kategori}
                  onChange={(event) => setKategori(event.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Pilih Kategori</option>
                  {KATEGORI_OPTIONS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            {!isEdit && (
              <section className="space-y-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  Rincian Pengadaan Awal
                </h3>

                <div>
                  <label
                    htmlFor="tahun-pengadaan"
                    className="mb-1.5 block text-xs font-semibold text-slate-800"
                  >
                    Tahun Pengadaan
                  </label>
                  <input
                    type="number"
                    id="tahun-pengadaan"
                    value={tahun}
                    onChange={(event) => setTahun(event.target.value)}
                    placeholder={`Contoh: ${new Date().getFullYear()}`}
                    min="1901"
                    max={new Date().getFullYear()}
                    step="1"
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Lokasi Penempatan Multi-Select Summary */}
                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-slate-800">
                    Lokasi Penempatan
                  </span>
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                        <Building2 size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {distributionStats.selectedCount > 0
                            ? `${distributionStats.selectedCount} lokasi dipilih`
                            : "Belum ada lokasi dipilih"}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {allLokasiSelected
                            ? `Semua lokasi terpilih (${distributionStats.selectedCount} dari ${totalAvailableLokasi} ruangan)`
                            : distributionStats.selectedCount > 0
                              ? `${distributionStats.selectedCount} dari ${totalAvailableLokasi} ruangan terpilih`
                              : "Pilih satu atau beberapa lokasi penempatan"}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setLocationModalOpen(true)}
                      className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Ubah pilihan
                    </button>
                  </div>
                </div>

                {/* Total Jumlah Unit */}
                <div>
                  <label
                    htmlFor="total-jumlah"
                    className="mb-1.5 block text-xs font-semibold text-slate-800"
                  >
                    Total Jumlah Unit
                  </label>
                  <div className="flex items-center rounded-lg border border-slate-200 bg-white focus-within:border-blue-600">
                    <input
                      id="total-jumlah"
                      type="number"
                      min="1"
                      step="1"
                      value={jumlah}
                      onChange={(event) =>
                        handleTotalUnitChange(event.target.value)
                      }
                      placeholder="Masukkan total unit pengadaan"
                      required
                      className="w-full rounded-lg border-0 bg-transparent px-3 py-2.5 text-sm outline-none focus:ring-0"
                    />
                    <span className="shrink-0 pr-3.5 text-xs font-medium text-slate-400">
                      Unit
                    </span>
                  </div>
                </div>

                {/* Pratinjau Distribusi Card */}
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-900">
                      Pratinjau Distribusi
                    </h4>

                    {distributionStats.selectedCount === 0 || !isTotalValid ? (
                      <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
                        Menunggu input
                      </span>
                    ) : distributionStats.isDistributionValid ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 size={12} />
                        Sesuai (0 sisa)
                      </span>
                    ) : distributionStats.hasInvalidItem ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
                        <AlertCircle size={12} />
                        Minimal 1 unit/lokasi
                      </span>
                    ) : distributionStats.sisa > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                        <AlertCircle size={12} />
                        Kurang ({formatAngka(distributionStats.sisa)} sisa)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
                        <AlertCircle size={12} />
                        Lebih ({formatAngka(Math.abs(distributionStats.sisa))} unit)
                      </span>
                    )}
                  </div>

                  {/* 3-Column Summary */}
                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                    <div>
                      <p className="text-[11px] text-slate-500">Total Unit</p>
                      <p className="mt-0.5 text-xs font-bold text-slate-900">
                        {isTotalValid ? `${formatAngka(parsedTotal)} Unit` : "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">
                        Jumlah Lokasi
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-slate-900">
                        {distributionStats.selectedCount} Lokasi
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500">Rata-rata</p>
                      <p className="mt-0.5 text-xs font-bold text-slate-900">
                        {distributionStats.averageLabel}
                      </p>
                    </div>
                  </div>

                  {/* Status Banner */}
                  {distributionStats.selectedCount === 0 || !isTotalValid ? (
                    <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
                      Pilih lokasi dan masukkan total jumlah unit untuk melihat
                      pratinjau distribusi.
                    </div>
                  ) : distributionStats.isDistributionValid ? (
                    <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                      <CheckCircle2 size={14} className="shrink-0" />
                      <span>Seluruh unit sudah terdistribusi.</span>
                    </div>
                  ) : (
                    <div
                      className={`mt-3 rounded-lg px-3 py-2 text-xs ${
                        distributionStats.sisa > 0 &&
                        !distributionStats.hasInvalidItem
                          ? "bg-amber-50 text-amber-800"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      <div className="flex items-center gap-2 font-medium">
                        <AlertCircle size={14} className="shrink-0" />
                        <span>
                          {distributionStats.hasInvalidItem
                            ? "Setiap lokasi harus mendapatkan minimal 1 unit."
                            : distributionStats.sisa > 0
                              ? `Masih terdapat ${formatAngka(distributionStats.sisa)} unit yang belum dialokasikan.`
                              : `Jumlah distribusi melebihi total pengadaan sebanyak ${formatAngka(Math.abs(distributionStats.sisa))} unit.`}
                        </span>
                      </div>
                      <p className="mt-1 pl-5 text-[11px] opacity-90">
                        Total pengadaan: {formatAngka(parsedTotal)} unit · Total
                        terdistribusi:{" "}
                        {formatAngka(distributionStats.totalDistributed)} unit
                      </p>
                    </div>
                  )}

                  {/* Editable Distribution Details */}
                  {showDetails && distributionStats.selectedCount > 0 && (
                    <div className="mt-3 overflow-hidden rounded-lg border border-slate-200">
                      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-semibold text-slate-500">
                        <span>Lokasi/Ruangan</span>
                        <span>Jumlah Unit</span>
                      </div>
                      <div className="max-h-48 divide-y divide-slate-100 overflow-y-auto overscroll-contain">
                        {distributionStats.rows.map((row) => (
                          <div
                            key={row.id}
                            className="flex items-center justify-between gap-3 px-3 py-2"
                          >
                            <span className="min-w-0 truncate text-xs font-medium text-slate-700">
                              {row.nama_lokasi}
                            </span>
                            <div className="flex shrink-0 items-center gap-1.5">
                              <input
                                type="number"
                                min="1"
                                step="1"
                                value={row.rawValue}
                                onChange={(event) =>
                                  handleManualDistributionChange(
                                    row.id,
                                    event.target.value
                                  )
                                }
                                aria-label={`Jumlah unit untuk ${row.nama_lokasi}`}
                                className={`w-16 rounded-md border px-2 py-1 text-right text-xs font-semibold outline-none ${
                                  row.isValidItem
                                    ? "border-slate-200 text-slate-800 focus:border-blue-500"
                                    : "border-rose-300 bg-rose-50 text-rose-700 focus:border-rose-500"
                                }`}
                              />
                              <span className="text-[11px] text-slate-500">
                                Unit
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Card Footer Controls */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowDetails((prev) => !prev)}
                      disabled={distributionStats.selectedCount === 0}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <span>Lihat rincian</span>
                      <ChevronDown
                        size={14}
                        className={`transition-transform ${
                          showDetails ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={handleRedistribute}
                      disabled={
                        !isTotalValid || distributionStats.selectedCount === 0
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <RefreshCw size={12} />
                      <span>Bagi Ulang Secara Otomatis</span>
                    </button>
                  </div>
                </div>
              </section>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
              >
                {error}
              </p>
            )}
          </div>

          <footer className="flex shrink-0 justify-end gap-2.5 border-t border-slate-200 bg-white px-4 py-3.5 sm:gap-3 sm:px-6 sm:py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 sm:flex-none sm:py-2"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={
                saving || (!isEdit && !distributionStats.isDistributionValid)
              }
              className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:py-2"
            >
              {saving
                ? "Menyimpan..."
                : isEdit
                  ? "Simpan Perubahan"
                  : "Simpan Data Barang"}
            </button>
          </footer>
        </form>
      </aside>

      <LokasiMultiSelectModal
        open={locationModalOpen}
        lokasiOptions={normalizedLokasiOptions}
        selectedIds={orderedSelectedIds}
        onClose={() => setLocationModalOpen(false)}
        onApply={handleApplyLocations}
      />
    </div>
  );
}

export default function AssetDrawer({ open, ...props }) {
  if (!open) return null;
  return <AssetDrawerContent {...props} />;
}
