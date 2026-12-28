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
    <div className="mb-4 grid grid-cols-2 gap-3 sm:mb-6 sm:gap-4 xl:grid-cols-4">
      {/* KPI 1: TOTAL JENIS BARANG */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-xs sm:p-5">
        <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase sm:text-[11px]">
          TOTAL JENIS BARANG
        </p>
        <div className="my-2 flex items-baseline gap-1 sm:my-2.5 sm:gap-1.5">
          <span className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {formatAngka(totalJenis)}
          </span>
        </div>
        <p className="text-[11px] leading-4 text-slate-500 sm:text-xs">
          Kategori Habis &amp; Tidak Habis Pakai
        </p>
      </div>

      {/* KPI 2: TOTAL UNIT FISIK */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-xs sm:p-5">
        <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase sm:text-[11px]">
          TOTAL UNIT FISIK
        </p>
        <div className="my-2 flex items-baseline gap-1 sm:my-2.5 sm:gap-1.5">
          <span className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {formatAngka(totalUnit)}
          </span>
          <span className="text-[11px] font-medium text-slate-400 sm:text-xs">Unit</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <p className="hidden truncate text-xs text-slate-500 sm:block">
            Tersebar di seluruh area sekolah
          </p>
          {isSarpras && (
            <Link
              href="/master-inventaris"
              className="shrink-0 rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-600 hover:bg-blue-100 sm:text-[11px]"
            >
              Lihat Detail
            </Link>
          )}
        </div>
      </div>

      {/* KPI 3: SEDANG DIPINJAM */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-xs sm:p-5">
        <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase sm:text-[11px]">
          SEDANG DIPINJAM
        </p>
        <div className="my-2 flex items-baseline gap-1 sm:my-2.5 sm:gap-1.5">
          <span className="text-2xl font-extrabold text-blue-600 sm:text-3xl">
            {formatAngka(dipinjamJumlah)}
          </span>
          <span className="text-[11px] font-medium text-slate-400 sm:text-xs">Unit</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <p className="hidden truncate text-xs text-slate-500 sm:block">
            Tersebar di area pemakaian
          </p>
          <span className="shrink-0 rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-600 sm:text-[11px]">
            {formatAngka(dipinjamRuangan)} Ruangan
          </span>
        </div>
      </div>

      {/* KPI 4: PERLU PERBAIKAN */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-xs sm:p-5">
        <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase sm:text-[11px]">
          PERLU PERBAIKAN
        </p>
        <div className="my-2 flex items-baseline gap-1 sm:my-2.5 sm:gap-1.5">
          <span className="text-2xl font-extrabold text-amber-500 sm:text-3xl">
            {formatAngka(perbaikanTotal)}
          </span>
          <span className="text-[11px] font-medium text-slate-400 sm:text-xs">Unit</span>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 sm:px-2 sm:text-[11px]">
            {formatAngka(rusakRingan)} Ringan
          </span>
          <span className="rounded-md bg-red-50 px-1.5 py-0.5 text-[10px] font-semibold text-red-600 sm:px-2 sm:text-[11px]">
            {formatAngka(rusakBerat)} Berat
          </span>
        </div>
      </div>
    </div>
  );
}