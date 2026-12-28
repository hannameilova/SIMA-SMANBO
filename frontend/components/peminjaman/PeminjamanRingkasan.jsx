"use client";

function StatSkeletonCard() {
  return (
    <div className="animate-pulse rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="h-3 w-32 rounded bg-slate-200" />
      <div className="mt-3 h-8 w-24 rounded bg-slate-200" />
      <div className="mt-2.5 h-3 w-40 rounded bg-slate-100" />
    </div>
  );
}

export default function PeminjamanRingkasan({
  ringkasan,
  loading = false,
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <StatSkeletonCard />
        <StatSkeletonCard />
        <StatSkeletonCard />
      </div>
    );
  }

  const {
    unitDipinjam = 0,
    transaksiAktif = 0,
    terlambat = 0,
  } = ringkasan || {};

  const cards = [
    {
      judul: "UNIT SEDANG DIPINJAM",
      angka: unitDipinjam,
      satuan: "Unit",
      keterangan: `Dari ${transaksiAktif} transaksi aktif`,
    },
    {
      judul: "TRANSAKSI AKTIF",
      angka: transaksiAktif,
      satuan: "Transaksi",
      keterangan: "Transaksi yang masih berstatus dipinjam",
    },
    {
      judul: "LEWAT ESTIMASI PENGEMBALIAN",
      angka: terlambat,
      satuan: "Transaksi",
      keterangan:
        terlambat > 0
          ? `${terlambat} transaksi perlu ditindaklanjuti`
          : "Semua transaksi tepat waktu",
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

          <p className="mt-1.5 text-[11px] text-slate-500 sm:mt-2 sm:text-xs">
            {card.keterangan}
          </p>
        </div>
      ))}
    </div>
  );
}