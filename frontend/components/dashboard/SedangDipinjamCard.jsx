"use client";

import Link from "next/link";
import { ArrowRight, Package, MapPin } from "lucide-react";

function formatTanggalIndo(dateStr) {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function SedangDipinjamCard({ data, totalUnitDipinjam = 0 }) {
  const daftar = Array.isArray(data?.daftar) ? data.daftar : [];
  const ketersediaan = Array.isArray(data?.ketersediaan_per_kategori)
    ? data.ketersediaan_per_kategori
    : [];

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-6">
      <div>
        {/* HEADER */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-900 sm:text-base">
              Sedang Dipinjam
            </h2>
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-600 sm:px-2.5 sm:text-xs">
              {totalUnitDipinjam} Unit
            </span>
          </div>

          <Link
            href="/peminjaman"
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            <span>Lihat semua</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {/* LIST MOBILE */}
        <div className="space-y-2.5 sm:hidden">
          {daftar.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">
              Tidak ada aset yang sedang dipinjam saat ini.
            </p>
          ) : (
            daftar.slice(0, 4).map((item) => (
              <div
                key={item.id_peminjaman}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-800">
                      {item.nama_barang}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {item.kode_barang} • {item.nama_peminjam}
                    </p>
                  </div>
                  <span className="shrink-0 text-[10px] font-medium text-slate-600">
                    {formatTanggalIndo(item.estimasi_kembali)}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-1 text-[11px] text-slate-500">
                  <MapPin size={12} className="shrink-0 text-slate-400" />
                  <span className="truncate">{item.lokasi}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* TABEL DESKTOP / TABLET */}
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[460px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                <th className="pb-2.5">BARANG</th>
                <th className="pb-2.5">PEMINJAM</th>
                <th className="pb-2.5">LOKASI</th>
                <th className="pb-2.5 text-right">ESTIMASI KEMBALI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {daftar.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-8 text-center text-xs text-slate-400"
                  >
                    Tidak ada aset yang sedang dipinjam saat ini.
                  </td>
                </tr>
              ) : (
                daftar.slice(0, 4).map((item) => (
                  <tr key={item.id_peminjaman} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                          <Package size={15} />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-800">
                            {item.nama_barang}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {item.kode_barang}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-slate-800">
                        {item.nama_peminjam}
                      </p>
                      <p className="text-[11px] text-slate-400">Peminjam</p>
                    </td>
                    <td className="py-3 pr-3">
                      <span className="inline-flex items-center gap-1 text-slate-600">
                        <MapPin size={13} className="shrink-0 text-slate-400" />
                        <span className="truncate">{item.lokasi}</span>
                      </span>
                    </td>
                    <td className="py-3 text-right font-medium text-slate-700">
                      {formatTanggalIndo(item.estimasi_kembali)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* KETERSEDIAAN CEPAT */}
      <div className="mt-5 border-t border-slate-100 pt-4">
        <p className="mb-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
          KETERSEDIAAN CEPAT:
        </p>
        <div className="flex flex-wrap gap-2">
          {ketersediaan.map((kat) => (
            <span
              key={kat.kategori}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600"
            >
              <Package size={13} className="text-slate-400" />
              <span>{kat.label}:</span>
              <strong className="font-bold text-slate-800">
                {kat.tersedia}/{kat.total_unit}
              </strong>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}