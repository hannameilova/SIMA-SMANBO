"use client";

import Link from "next/link";
import {
  PlusSquare,
  ClipboardCheck,
  ArrowLeftRight,
  Handshake,
  ArrowRight,
} from "lucide-react";

const AKSI_SARPRAS = [
  {
    judul: "Tambah Barang",
    subjudul: "Entri master aset baru",
    url: "/master-inventaris",
    ikon: PlusSquare,
  },
  {
    judul: "Mulai Stok Opname",
    subjudul: "Verifikasi fisik ruangan",
    url: "/stok-opname",
    ikon: ClipboardCheck,
  },
  {
    judul: "Catat Perpindahan",
    subjudul: "Mutasi antar ruangan",
    url: "/perpindahan-aset",
    ikon: ArrowLeftRight,
  },
  {
    judul: "Catat Peminjaman",
    subjudul: "Sirkulasi operasional",
    url: "/peminjaman",
    ikon: Handshake,
  },
];

const AKSI_TU = [
  {
    judul: "Catat Perpindahan",
    subjudul: "Mutasi antar ruangan",
    url: "/perpindahan-aset",
    ikon: ArrowLeftRight,
  },
  {
    judul: "Catat Peminjaman",
    subjudul: "Sirkulasi operasional",
    url: "/peminjaman",
    ikon: Handshake,
  },
];

export default function AksiCepatCard({ isSarpras }) {
  const daftarAksi = isSarpras ? AKSI_SARPRAS : AKSI_TU;

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-6">
      <h2 className="mb-3.5 text-sm font-bold text-slate-900 sm:mb-4 sm:text-base">Aksi Cepat</h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {daftarAksi.map((aksi) => {
          const Ikon = aksi.ikon;
          return (
            <Link
              key={aksi.judul}
              href={aksi.url}
              className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white p-3.5 transition-all hover:border-blue-300 hover:bg-blue-50/40"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                  <Ikon size={18} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-800">
                    {aksi.judul}
                  </p>
                  <p className="truncate text-[11px] text-slate-400">
                    {aksi.subjudul}
                  </p>
                </div>
              </div>
              <ArrowRight
                size={15}
                className="shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600"
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}