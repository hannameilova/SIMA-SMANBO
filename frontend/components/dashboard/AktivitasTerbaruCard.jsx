"use client";

import Link from "next/link";
import { ArrowRight, History, Package } from "lucide-react";

export default function AktivitasTerbaruCard({ aktivitas = [] }) {
  const list = Array.isArray(aktivitas) ? aktivitas : [];

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-6">
      <div>
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900 sm:text-base">
            Aktivitas Terbaru
          </h2>
          <Link
            href="/riwayat-aktivitas"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            <span>Lihat semua</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {list.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-10 text-center">
            <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <History size={18} />
            </div>
            <p className="text-xs font-semibold text-slate-600">
              Belum ada aktivitas terbaru
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Log penambahan aset, mutasi, dan peminjaman akan tampil di sini.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {list.slice(0, 5).map((item, idx) => (
              <div
                key={item.id || idx}
                className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Package size={15} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-800">
                      {item.judul}
                    </p>
                    <p className="truncate text-[11px] text-slate-400">
                      {item.deskripsi}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-[11px] text-slate-400">
                  {item.waktu}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}