"use client";

import Link from "next/link";
import { Building2, ArrowRight } from "lucide-react";

function formatAngka(num) {
  return new Intl.NumberFormat("id-ID").format(Number(num || 0));
}

function formatLabelArea(area) {
  if (!area) return "-";
  // Merapikan "RuangAdministrasi" menjadi "Ruang Administrasi"
  return area.replace(/([a-z])([A-Z])/g, "$1 $2");
}

export default function KondisiDonutCard({ distribusi, dipinjamCount = 0, isSarpras }) {
  const baik = distribusi?.baik ?? { jumlah: 0, persentase: 0 };
  const ringan = distribusi?.rusak_ringan ?? { jumlah: 0, persentase: 0 };
  const berat = distribusi?.rusak_berat ?? { jumlah: 0, persentase: 0 };
  const kondisiPerArea = Array.isArray(distribusi?.kondisi_per_area)
    ? distribusi.kondisi_per_area
    : [];

  const total = baik.jumlah + ringan.jumlah + berat.jumlah;
  const radius = 58;
  const circumference = 2 * Math.PI * radius;

  const pBaik = total > 0 ? baik.jumlah / total : 0;
  const pRingan = total > 0 ? ringan.jumlah / total : 0;
  const pBerat = total > 0 ? berat.jumlah / total : 0;

  const dashBaik = pBaik * circumference;
  const dashRingan = pRingan * circumference;
  const dashBerat = pBerat * circumference;

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-6">
      {/* HEADER */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:mb-5">
        <h2 className="text-sm font-bold text-slate-900 sm:text-base">
          Distribusi Kondisi Barang
        </h2>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 sm:px-3 sm:text-[11px]">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {baik.persentase}% Layak Pakai
        </span>
      </div>

      {/* DONUT & LEGEND */}
      <div className="my-auto grid grid-cols-1 items-center gap-5 sm:grid-cols-2 sm:gap-6">
        {/* SVG DONUT */}
        <div className="relative mx-auto flex h-36 w-36 items-center justify-center sm:h-44 sm:w-44">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 150 150">
            <circle
              cx="75"
              cy="75"
              r={radius}
              fill="transparent"
              stroke="#f1f5f9"
              strokeWidth="18"
            />
            {total > 0 && (
              <>
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="transparent"
                  stroke="#15803d"
                  strokeWidth="18"
                  strokeDasharray={`${dashBaik} ${circumference}`}
                  strokeDashoffset={0}
                />
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="transparent"
                  stroke="#eab308"
                  strokeWidth="18"
                  strokeDasharray={`${dashRingan} ${circumference}`}
                  strokeDashoffset={-dashBaik}
                />
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="transparent"
                  stroke="#ef4444"
                  strokeWidth="18"
                  strokeDasharray={`${dashBerat} ${circumference}`}
                  strokeDashoffset={-(dashBaik + dashRingan)}
                />
              </>
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-extrabold text-slate-900">
              {formatAngka(dipinjamCount)}
            </span>
            <span className="text-[11px] font-medium text-slate-400">
              Dipinjam
            </span>
          </div>
        </div>

        {/* BREAKDOWN LIST */}
        <div className="space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="h-2.5 w-2.5 rounded-full bg-green-700" />
              <span>Baik</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between pl-4">
              <span className="text-base font-bold text-slate-900">
                {formatAngka(baik.jumlah)}
              </span>
              <span className="text-xs font-semibold text-green-700">
                {baik.persentase}%
              </span>
            </div>
          </div>

          <div className="border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-500" />
              <span>Rusak Ringan</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between pl-4">
              <span className="text-base font-bold text-slate-900">
                {formatAngka(ringan.jumlah)}
              </span>
              <span className="text-xs font-semibold text-amber-600">
                {ringan.persentase}%
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
              <span>Rusak Berat</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between pl-4">
              <span className="text-base font-bold text-slate-900">
                {formatAngka(berat.jumlah)}
              </span>
              <span className="text-xs font-semibold text-red-600">
                {berat.persentase}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER AREA */}
      <div className="mt-6 flex flex-col justify-between gap-2 rounded-lg bg-slate-50 p-3 text-xs sm:flex-row sm:items-center">
        <div className="flex items-start gap-2 text-slate-600">
          <Building2 size={16} className="mt-0.5 shrink-0 text-blue-600" />
          <span>
            <strong className="font-semibold text-slate-700">
              Kondisi per Area:
            </strong>{" "}
            {kondisiPerArea.length > 0
              ? kondisiPerArea
                  .map(
                    (item) =>
                      `${formatLabelArea(item.area)} (${item.persentase_baik}% Baik)`
                  )
                  .join(", ")
              : "Belum ada data area"}
          </span>
        </div>
      </div>
    </div>
  );
}