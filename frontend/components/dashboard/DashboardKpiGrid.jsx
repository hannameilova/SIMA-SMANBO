"use client";

import Link from "next/link";

function formatAngka(num) {
  return new Intl.NumberFormat("id-ID").format(Number(num || 0));
}

export default function DashboardKpiGrid({ kpi, isSarpras }) {
  const totalJenis = kpi?.total_jenis_barang ?? 0;
  const totalUnit = kpi?.total_unit_fisik ?? 0;
  const dipinjamJumlah = kpi?.sedang_dipinjam?.jumlah ?? 0;
  const dipinjamRuangan = kpi?.sedang_dipinjam?.jumlah_ruangan ?? 0;
  const perbaikanTotal = kpi?.perlu_perbaikan?.total ?? 0;
  const rusakRingan = kpi?.perlu_perbaikan?.rusak_ringan ?? 0;
  const rusakBerat = kpi?.perlu_perbaikan?.rusak_berat ?? 0;

  return (
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {/* KPI 1: TOTAL JENIS BARANG */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
          TOTAL JENIS BARANG
        </p>
        <div className="my-2.5 flex items-baseline gap-1.5">
          <span className="text-3xl font-extrabold text-slate-900">
            {formatAngka(totalJenis)}
          </span>
        </div>
        <p className="text-xs text-slate-500">
          Kategori Habis &amp; Tidak Habis Pakai
        </p>
      </div>

      {/* KPI 2: TOTAL UNIT FISIK */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
          TOTAL UNIT FISIK
        </p>
        <div className="my-2.5 flex items-baseline gap-1.5">
          <span className="text-3xl font-extrabold text-slate-900">
            {formatAngka(totalUnit)}
          </span>
          <span className="text-xs font-medium text-slate-400">Unit</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-xs text-slate-500">
            Tersebar di seluruh area sekolah
          </p>
          {isSarpras && (
            <Link
              href="/master-inventaris"
              className="shrink-0 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-600 hover:bg-blue-100"
            >
              Lihat Detail
            </Link>
          )}
        </div>
      </div>

      {/* KPI 3: SEDANG DIPINJAM */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
          SEDANG DIPINJAM
        </p>
        <div className="my-2.5 flex items-baseline gap-1.5">
          <span className="text-3xl font-extrabold text-blue-600">
            {formatAngka(dipinjamJumlah)}
          </span>
          <span className="text-xs font-medium text-slate-400">Unit</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-xs text-slate-500">
            Tersebar di area pemakaian
          </p>
          <span className="shrink-0 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-600">
            {formatAngka(dipinjamRuangan)} Ruangan
          </span>
        </div>
      </div>

      {/* KPI 4: PERLU PERBAIKAN */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
          PERLU PERBAIKAN
        </p>
        <div className="my-2.5 flex items-baseline gap-1.5">
          <span className="text-3xl font-extrabold text-amber-500">
            {formatAngka(perbaikanTotal)}
          </span>
          <span className="text-xs font-medium text-slate-400">Unit</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
            {formatAngka(rusakRingan)} Rusak Ringan
          </span>
          <span className="rounded-md bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-600">
            {formatAngka(rusakBerat)} Rusak Berat
          </span>
        </div>
      </div>
    </div>
  );
}