"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ArrowLeftRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Trash2,
  X,
} from "lucide-react";
import {
  formatJam,
  formatTanggalPendek,
} from "@/lib/riwayat-aktivitas/utils";
import { getDetailAktivitas } from "@/lib/riwayat-aktivitas/service";

const TAMPILAN_IKON = {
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

function formatLabel(label) {
  return label
    .replace(/_/g, " ")
    .replace(/\b\w/g, (huruf) => huruf.toUpperCase());
}

function formatNilai(nilai) {
  if (nilai === null || nilai === undefined || nilai === "") {
    return "-";
  }

  if (typeof nilai === "boolean") {
    return nilai ? "Ya" : "Tidak";
  }

  if (typeof nilai === "object") {
    return JSON.stringify(nilai, null, 2);
  }

  return String(nilai);
}

export default function DetailAktivitasDrawer({ aktivitas, onTutup }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retry, setRetry] = useState(0);

  const ambilDetail = useCallback(
    async (signal) => {
      if (!aktivitas?.id) return;

      setLoading(true);
      setError(null);
      setDetail(null);

      try {
        const response = await getDetailAktivitas(
          aktivitas.id,
          signal
        );

        if (signal.aborted) return;

        setDetail(response.detail);
      } catch (err) {
        if (signal.aborted || err.name === "AbortError") return;

        setError(err.message || "Gagal memuat detail aktivitas.");
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [aktivitas?.id]
  );

  useEffect(() => {
    if (!aktivitas?.id) return;

    const controller = new AbortController();

    ambilDetail(controller.signal);

    return () => controller.abort();
  }, [aktivitas?.id, retry, ambilDetail]);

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
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onTutup]);

  const tampilan = TAMPILAN_IKON[aktivitas?.jenis] || {
    Ikon: Clock,
    kotak: "bg-slate-50 text-slate-600",
    label: "Aktivitas",
  };

  const Ikon = tampilan.Ikon;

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
        <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-5">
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
              {aktivitas?.judul || tampilan.label}
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              {formatTanggalPendek(aktivitas.waktu)} • Pukul{" "}
              {formatJam(aktivitas.waktu)} WIB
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

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {loading && (
            <div className="animate-pulse space-y-4">
              <div className="h-4 w-32 rounded bg-slate-100" />
              <div className="h-20 rounded-xl bg-slate-100" />
              <div className="h-20 rounded-xl bg-slate-100" />
            </div>
          )}

          {!loading && error && (
            <div className="rounded-xl border border-red-100 bg-red-50 p-4">
              <p className="text-sm text-red-600">{error}</p>

              <button
                type="button"
                onClick={() => setRetry((prev) => prev + 1)}
                className="mt-3 text-sm font-semibold text-blue-600"
              >
                Coba lagi
              </button>
            </div>
          )}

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
                      className="flex items-start justify-between gap-4 px-3 py-2.5"
                    >
                      <dt className="text-xs text-slate-400">
                        {formatLabel(label)}
                      </dt>

                      <dd className="max-w-[65%] whitespace-pre-wrap break-words text-right text-xs font-medium text-slate-800">
                        {formatNilai(nilai)}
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
