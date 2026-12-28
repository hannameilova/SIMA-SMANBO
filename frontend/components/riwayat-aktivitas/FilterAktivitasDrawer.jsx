"use client";

import { useEffect, useState } from "react";
import { Check, ChevronDown, X, LoaderCircle, RefreshCw } from "lucide-react";
import { JENIS_AKTIVITAS } from "@/lib/riwayat-aktivitas/data";
import { labelPeriode } from "@/lib/riwayat-aktivitas/utils";

export default function FilterAktivitasDrawer({
  draf,
  pengguna = [],
  loadingPengguna = false,
  galatPengguna = "",
  onMuatUlangPengguna,
  galat,
  onChange,
  onTutup,
  onReset,
  onTerapkan,
}) {
  const [periodeTerbuka, setPeriodeTerbuka] = useState(
    Boolean(draf.dari || draf.sampai)
  );

  useEffect(() => {
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    function handleKeyDown(event) {
      if (event.key === "Escape") onTutup();
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onTutup]);

  function ubahJenis(id) {
    const sudahAda = draf.jenis.includes(id);

    onChange({
      ...draf,
      jenis: sudahAda
        ? draf.jenis.filter((nilai) => nilai !== id)
        : [...draf.jenis, id],
    });
  }

  const labelTanggal = labelPeriode(draf.dari, draf.sampai) || "Pilih rentang tanggal";

  return (
    <div className="fixed inset-0 z-50" role="presentation">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/40"
        onClick={onTutup}
        aria-label="Tutup filter aktivitas"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-filter-aktivitas"
        className="absolute inset-y-0 right-0 flex w-full max-w-[400px] flex-col bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-5 sm:py-5">
          <h2 id="judul-filter-aktivitas" className="text-base font-bold text-slate-900 sm:text-lg">
            Filter Aktivitas
          </h2>

          <button
            type="button"
            onClick={onTutup}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Tutup"
          >
            <X size={18} />
          </button>
        </div>

        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={(event) => {
            event.preventDefault();
            onTerapkan();
          }}
        >
          <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:space-y-6 sm:px-5 sm:py-5">
            <fieldset>
              <legend className="text-sm font-semibold text-slate-900">
                Jenis Aktivitas
              </legend>
              <p className="mt-1 text-xs text-slate-400">
                Pilih satu atau beberapa jenis.
              </p>
              <div className="mt-3 space-y-1">
                {JENIS_AKTIVITAS.map((jenis) => {
                  const aktif = draf.jenis.includes(jenis.id);
                  return (
                    <button
                      key={jenis.id}
                      type="button"
                      onClick={() => ubahJenis(jenis.id)}
                      className="flex w-full items-center gap-3 rounded-lg px-1 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-50"
                      aria-pressed={aktif}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          aktif
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {aktif && <Check size={11} strokeWidth={3} />}
                      </span>
                      {jenis.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div>
              <label
                htmlFor="filter-pengguna"
                className="text-sm font-semibold text-slate-900"
              >
                Pengguna
              </label>

              <select
                id="filter-pengguna"
                value={draf.penggunaId}
                disabled={loadingPengguna || Boolean(galatPengguna)}
                onChange={(event) =>
                  onChange({ ...draf, penggunaId: event.target.value })
                }
                className="mt-3 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value="semua">Semua Pengguna</option>
                {pengguna.map((orang) => (
                  <option key={orang.id} value={String(orang.id)}>
                    {orang.nama || `Pengguna #${orang.id}`}
                    {orang.role ? ` (${orang.role})` : ""}
                  </option>
                ))}
              </select>

              {loadingPengguna && (
                <p className="mt-2 flex items-center gap-2 text-xs text-slate-500" role="status">
                  <LoaderCircle size={13} className="animate-spin" />
                  Memuat daftar pengguna...
                </p>
              )}

              {!loadingPengguna && galatPengguna && (
                <div className="mt-2 rounded-lg border border-rose-100 bg-rose-50 px-3 py-2">
                  <p className="text-xs text-rose-700">
                    {galatPengguna}
                  </p>
                  {onMuatUlangPengguna && (
                    <button
                      type="button"
                      onClick={onMuatUlangPengguna}
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:text-rose-900"
                    >
                      <RefreshCw size={12} />
                      Coba muat ulang
                    </button>
                  )}
                </div>
              )}
            </div>

             <div>
              <p className="text-sm font-semibold text-slate-900">
                Periode aktivitas
              </p>
              <button
                type="button"
                onClick={() => setPeriodeTerbuka((nilai) => !nilai)}
                className="mt-3 flex h-11 w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 text-left text-sm text-slate-600"
                aria-expanded={periodeTerbuka}
              >
                <span
                  className={
                    draf.dari || draf.sampai
                      ? "text-slate-800"
                      : "text-slate-400"
                  }
                >
                  {labelTanggal}
                </span>
                <ChevronDown
                  size={16}
                  className={`text-slate-400 transition ${
                    periodeTerbuka ? "rotate-180" : ""
                  }`}
                />
              </button>

              {periodeTerbuka && (
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
                  <label className="block text-xs text-slate-500">
                    Dari
                    <input
                      type="date"
                      value={draf.dari}
                      max={draf.sampai || undefined}
                      onChange={(event) =>
                        onChange({ ...draf, dari: event.target.value })
                      }
                      className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-700"
                    />
                  </label>
                  <label className="block text-xs text-slate-500">
                    Sampai
                    <input
                      type="date"
                      value={draf.sampai}
                      min={draf.dari || undefined}
                      onChange={(event) =>
                        onChange({ ...draf, sampai: event.target.value })
                      }
                      className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-700"
                    />
                  </label>
                </div>
              )}

              {galat && <p className="mt-2 text-xs text-rose-600">{galat}</p>}
            </div>
          </div>

          <div className="flex gap-2.5 border-t border-slate-100 px-4 py-3.5 sm:gap-3 sm:px-5 sm:py-4">
            <button
              type="button"
              onClick={onReset}
              className="h-10 flex-1 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:h-11 sm:text-sm"
            >
              Reset
            </button>
            <button
              type="submit"
              className="h-10 flex-1 rounded-xl bg-blue-600 text-xs font-semibold text-white transition hover:bg-blue-700 sm:h-11 sm:text-sm"
            >
              Terapkan Filter
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
