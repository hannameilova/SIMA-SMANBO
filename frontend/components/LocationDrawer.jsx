"use client";

import { useEffect, useState } from "react";

const CATEGORIES = [
  "Ruang Kelas",
  "Ruang Administrasi",
  "Ruang Penunjang",
  "Lainnya",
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

          // Pertahankan singkatan kapital seperti IPA, IPS, TU, UKS, OSIS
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

function LocationDrawerContent({
  mode = "create",
  initialData = null,
  onClose,
  onSave,
  saving = false,
}) {
  const [nama, setNama] = useState(() => initialData?.nama_lokasi || "");
  const [kategori, setKategori] = useState(() => initialData?.kategori || "");
  const [kategoriLainnya, setKategoriLainnya] = useState(
    () => initialData?.kategori_lainnya || ""
  );
  const [error, setError] = useState("");

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape" && !saving) onClose();
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [saving, onClose]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const namaLokasi = formatNama(nama.trim());
    const lainnya = kategoriLainnya.trim();

    if (namaLokasi.length < 2) {
      setError("Nama ruangan minimal 2 karakter.");
      return;
    }

    if (namaLokasi.length > 150) {
      setError("Nama ruangan maksimal 150 karakter.");
      return;
    }

    if (!/^[\p{L}][\p{L}\p{M}\p{N}\s-]*$/u.test(namaLokasi)) {
      setError("Nama ruangan harus diawali huruf dan hanya boleh berisi huruf, angka, spasi, dan tanda strip (-).");
      return;
    }

    if (!CATEGORIES.includes(kategori)) {
      setError("Silakan pilih kategori.");
      return;
    }

    if (kategori === "Lainnya" && !lainnya) {
      setError("Nama kategori lainnya wajib diisi.");
      return;
    }

    try {
      await onSave({
        nama_lokasi: namaLokasi,
        kategori,
        kategori_lainnya: kategori === "Lainnya" ? lainnya : null,
      });
    } catch (err) {
      setError(err.message || "Gagal menyimpan lokasi.");
    }
  }

  const isEdit = mode === "edit";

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
        aria-labelledby="location-drawer-title"
        className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-slate-200 px-4 py-4 sm:px-6 sm:py-5">
          <h2
            id="location-drawer-title"
            className="text-base font-bold text-slate-900"
          >
            {isEdit ? "Ubah Data Lokasi Ruangan" : "Tambah Lokasi Ruangan"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Tutup"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:space-y-5 sm:p-6">
            <div>
              <label
                htmlFor="nama-lokasi"
                className="mb-2 block text-xs font-semibold text-slate-800"
              >
                Nama Ruangan
              </label>

              <input
                id="nama-lokasi"
                type="text"
                value={nama}
                onChange={(event) => {
                  const value = event.target.value
                    .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, "")
                    .replace(/\s+/g, " ")
                    .replace(/^\s+/, "");

                  setNama(value);
                }}
                placeholder="Contoh: XII Sains-2"
                minLength={2}
                maxLength={150}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="kategori-lokasi"
                className="mb-2 block text-xs font-semibold text-slate-800"
              >
                Kategori
              </label>

              <select
                id="kategori-lokasi"
                value={kategori}
                onChange={(event) => setKategori(event.target.value)}
                required
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Pilih Kategori</option>
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {kategori === "Lainnya" && (
              <div>
                <label
                  htmlFor="kategori-lainnya"
                  className="mb-2 block text-xs font-semibold text-slate-800"
                >
                  Nama Kategori Lainnya
                </label>
                <input
                  id="kategori-lainnya"
                  maxLength={100}
                  value={kategoriLainnya}
                  onChange={(event) =>
                    setKategoriLainnya(event.target.value)
                  }
                  required
                  placeholder="Masukkan nama kategori"
                  className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}
          </div>

          <footer className="flex justify-end gap-2.5 border-t border-slate-200 p-4 sm:gap-3 sm:p-5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 sm:flex-none sm:text-sm"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60 sm:flex-none sm:text-sm"
            >
              {saving
                ? "Menyimpan..."
                : isEdit
                  ? "Simpan Perubahan"
                  : "Simpan Lokasi/Ruangan"}
            </button>
          </footer>
        </form>
      </aside>
    </div>
  );
}

export default function LocationDrawer({ open, ...props }) {
  if (!open) return null;
  const drawerKey = `${props.mode || "create"}-${props.initialData?.id ?? "new"}`;
  return <LocationDrawerContent key={drawerKey} {...props} />;
}
