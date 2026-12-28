"use client";

import { formatAngka } from "@/lib/perpindahan-aset/utils";

function StatSkeletonCard() {
  return (
    <div className="animate-pulse rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="h-3 w-32 rounded bg-slate-200" />
      <div className="mt-3 h-8 w-24 rounded bg-slate-200" />
      <div className="mt-2.5 h-3 w-40 rounded bg-slate-100" />
    </div>
  );
}

/**
 * Menampilkan 3 card statistik ringkasan perpindahan aset dari data API sebenarnya.
 */
export default function RingkasanPerpindahan({ statistik, loading = false }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <StatSkeletonCard />
        <StatSkeletonCard />
        <StatSkeletonCard />
      </div>
    );
  }

  const cards = [
    {
      judul: "PERPINDAHAN BULAN INI",
      angka: formatAngka(statistik?.bulanIni ?? 0),
      satuan: "Mutasi",
      keterangan: statistik?.periodeLabel
        ? `Periode ${statistik.periodeLabel}`
        : "Bulan berjalan",
    },
    {
      judul: "TOTAL UNIT BERPINDAH",
      angka: formatAngka(statistik?.totalUnit ?? 0),
      satuan: "Unit Fisik",
      keterangan: "Akumulasi seluruh unit yang dipindahkan",
    },
    {
      judul: "RUANGAN TERLIBAT",
      angka: formatAngka(statistik?.ruanganTerlibat ?? 0),
      satuan: "Ruangan Aktif",
      keterangan: "Lokasi asal & tujuan unik tercatat",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
      {cards.map((card) => (
        <div
          key={card.judul}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
        >
          <p className="text-[10px] font-bold tracking-wider text-slate-400 sm:text-[11px]">
            {card.judul}
          </p>

          <div className="mt-1.5 flex items-baseline gap-1.5 sm:mt-2 sm:gap-2">
            <span className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {card.angka}
            </span>
            <span className="text-[11px] font-medium text-slate-500 sm:text-xs">
              {card.satuan}
            </span>
          </div>

          <p className="mt-1.5 text-[11px] text-slate-500 sm:mt-2 sm:text-xs">{card.keterangan}</p>
        </div>
      ))}
    </div>
  );
}
