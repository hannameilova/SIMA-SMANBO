"use client";

import Link from "next/link";
import { ClipboardCheck } from "lucide-react";

function formatTanggalSekarang(date) {
  if (!date) return "-";

  const hari = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);

  const jam = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(date)
    .replace(":", ".");

  return `${hari} • Diperbarui pukul ${jam} WIB`;
}

export default function DashboardHeader({
  namaUser,
  isSarpras,
  lastUpdated,
}) {
  return (
    <div className="mb-4 flex flex-col justify-between gap-3 sm:mb-6 sm:flex-row sm:items-end sm:gap-4">
      <div className="min-w-0">
        <h1 className="break-words text-lg font-extrabold tracking-tight text-slate-900 sm:text-2xl lg:text-[28px]">
          Selamat datang, {namaUser}
        </h1>

        <p className="mt-1 text-[11px] leading-5 text-slate-500 sm:mt-1.5 sm:text-sm sm:leading-6">
          {formatTanggalSekarang(lastUpdated)}
        </p>
      </div>

      {isSarpras && (
        <div className="flex w-full items-center sm:w-auto">
          <Link
            href="/stok-opname"
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 sm:w-auto"
          >
            <ClipboardCheck size={15} />
            <span>Mulai Stok Opname</span>
          </Link>
        </div>
      )}
    </div>
  );
}