"use client";

import Link from "next/link";
import { AlertTriangle, Calendar, ArrowRight, ClipboardCheck } from "lucide-react";

function formatWaktuWIB(dateStr) {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "-";

  const tgl = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);

  const jam = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(date)
    .replace(":", ".");

  return `${tgl}, ${jam} WIB`;
}

function formatTanggalSingkat(dateStr) {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function StokOpnameTerakhirCard({ stokOpname, namaAuditor }) {
  const sesi = stokOpname?.sesi_terakhir ?? null;
  const jumlahSelisih = stokOpname?.jumlah_selisih ?? 0;
  const jadwalBerikutnya = stokOpname?.jadwal_berikutnya ?? null;

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-6">
      <div>
        {/* HEADER */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900 sm:text-base">
            Stok Opname Terakhir
          </h2>
          {sesi && (
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
              <AlertTriangle size={12} />
              <span>{jumlahSelisih} Barang Selisih</span>
            </span>
          )}
        </div>

        {!sesi ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-10 text-center">
            <ClipboardCheck size={22} className="mb-2 text-slate-400" />
            <p className="text-xs font-semibold text-slate-600">
              Belum ada riwayat stok opname
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200/90 bg-slate-50/60 p-4">
            <div className="flex items-start justify-between gap-2 border-b border-slate-200/70 pb-3">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {sesi.nama_lokasi}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  ID Sesi Opname #{sesi.id_opname}
                </p>
              </div>
              <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-600 capitalize">
                {sesi.status === "selesai" ? "Selesai Audit" : sesi.status}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2 sm:gap-3">
              <div>
                <p className="text-[11px] text-slate-400">Waktu Pemeriksaan</p>
                <p className="mt-0.5 font-semibold text-slate-800">
                  {formatWaktuWIB(sesi.tanggal_selesai || sesi.tanggal_mulai)}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-[11px] text-slate-400">Auditor Sarpras</p>
                <p className="mt-0.5 truncate font-semibold text-slate-800">
                  {sesi.nama_auditor || namaAuditor || "Wakasek Sarpras"}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* FOOTER */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Calendar size={14} className="text-slate-400" />
          <span>
            Jadwal berikutnya:{" "}
            <strong className="font-semibold text-slate-700">
              {formatTanggalSingkat(jadwalBerikutnya)}
            </strong>
          </span>
        </div>

        <Link
          href="/stok-opname"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
        >
          <span>Lihat hasil</span>
          <ArrowRight size={13} />
        </Link>
      </div>
    </div>
  );
}