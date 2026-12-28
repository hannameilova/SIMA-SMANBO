"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MapPin, Search, X } from "lucide-react";

function LokasiMultiSelectModalContent({
  lokasiOptions = [],
  selectedIds = [],
  onClose,
  onApply,
}) {
  const normalizedOptions = useMemo(
    () =>
      lokasiOptions.map((item) => ({
        ...item,
        id: Number(item.id),
      })),
    [lokasiOptions]
  );

  const [search, setSearch] = useState("");
  const [draftIds, setDraftIds] = useState(() => {
    const validSet = new Set(lokasiOptions.map((item) => Number(item.id)));
    return Array.from(
      new Set(selectedIds.map((id) => Number(id)).filter((id) => validSet.has(id)))
    );
  });
  const selectAllRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [onClose]);

  const draftSet = useMemo(() => new Set(draftIds), [draftIds]);

  const totalLokasi = normalizedOptions.length;
  const allSelected = totalLokasi > 0 && draftIds.length === totalLokasi;
  const partiallySelected = draftIds.length > 0 && draftIds.length < totalLokasi;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = partiallySelected;
    }
  }, [partiallySelected]);

  const filteredLokasi = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return normalizedOptions;

    return normalizedOptions.filter((item) =>
      String(item.nama_lokasi || "")
        .toLowerCase()
        .includes(keyword)
    );
  }, [normalizedOptions, search]);

  function toggleSelectAll() {
    if (allSelected) {
      setDraftIds([]);
    } else {
      setDraftIds(normalizedOptions.map((item) => item.id));
    }
  }

  function toggleItem(id) {
    setDraftIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Tutup modal pemilihan lokasi"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/40"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="lokasi-multiselect-title"
        className="relative z-10 flex max-h-[85dvh] w-full max-w-md flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="flex items-center gap-2">
            <MapPin size={18} className="text-blue-600" />
            <h3
              id="lokasi-multiselect-title"
              className="text-sm font-bold text-slate-900"
            >
              Pilih Lokasi/Ruangan
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X size={16} />
          </button>
        </div>

        {/* Search & Select All */}
        <div className="shrink-0 space-y-2.5 border-b border-slate-100 px-4 py-3 sm:space-y-3 sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3">
            <Search size={15} className="shrink-0 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama lokasi/ruangan..."
              autoFocus
              className="w-full border-0 bg-transparent py-2.5 text-xs text-slate-800 outline-none focus:ring-0"
            />
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 hover:bg-slate-100/70">
            <span className="flex items-center gap-2.5">
              <input
                ref={selectAllRef}
                type="checkbox"
                checked={allSelected}
                onChange={toggleSelectAll}
                disabled={totalLokasi === 0}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 accent-blue-600"
              />
              <span className="text-xs font-semibold text-slate-800">
                Semua Lokasi
              </span>
            </span>
            <span className="text-[11px] text-slate-500">
              {totalLokasi} ruangan
            </span>
          </label>
        </div>

        {/* List */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-2 sm:px-5">
          {totalLokasi === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              Belum ada data lokasi tersedia.
            </p>
          ) : filteredLokasi.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              Tidak ada lokasi yang sesuai dengan pencarian &ldquo;{search}&rdquo;.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {filteredLokasi.map((item) => {
                const checked = draftSet.has(item.id);
                return (
                  <li key={item.id}>
                    <label className="flex cursor-pointer items-center justify-between gap-3 py-2.5 hover:bg-slate-50">
                      <span className="flex min-w-0 items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleItem(item.id)}
                          className="h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 accent-blue-600"
                        />
                        <span className="truncate text-xs font-medium text-slate-800">
                          {item.nama_lokasi}
                        </span>
                      </span>
                      {item.kategori && (
                        <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                          {item.kategori === "Lainnya" && item.kategori_lainnya
                            ? item.kategori_lainnya
                            : item.kategori}
                        </span>
                      )}
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4">
          <p className="text-xs font-medium text-slate-600">
            <span className="font-semibold text-blue-600">{draftIds.length}</span>{" "}
            dari {totalLokasi} lokasi dipilih
          </p>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => onApply(draftIds)}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Terapkan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Modal pemilihan multi-lokasi untuk form Tambah Aset Baru.
 */
export default function LokasiMultiSelectModal(props) {
  if (!props.open) return null;
  return <LokasiMultiSelectModalContent {...props} />;
}
