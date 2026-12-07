"use client";

const PILIHAN_UKURAN = [5, 10, 20];

export default function PeminjamanPagination({
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  label = "Transaksi",
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const safePage = Math.min(Math.max(1, page), totalPages);

  const awal =
    total === 0 ? 0 : (safePage - 1) * pageSize + 1;

  const akhir = Math.min(safePage * pageSize, total);

  return (
    <footer className="mt-6 flex flex-col gap-4 border-t border-slate-100 px-1 py-4 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
      {/* Informasi jumlah data */}
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="jumlah-peminjaman">
          Baris per halaman:
        </label>

        <select
          id="jumlah-peminjaman"
          value={pageSize}
          onChange={(event) => {
            onPageSizeChange(Number(event.target.value));
            onPageChange(1);
          }}
          className="rounded border border-slate-200 bg-white px-2 py-1.5 text-[11px] text-slate-600 outline-none focus:border-blue-500"
        >
          {PILIHAN_UKURAN.map((jumlah) => (
            <option key={jumlah} value={jumlah}>
              {jumlah}
            </option>
          ))}
        </select>

        <span>
          Menampilkan {awal}–{akhir} dari {total} {label}
        </span>
      </div>

      {/* Tombol pagination */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() =>
            onPageChange(Math.max(1, safePage - 1))
          }
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
        >
          Sebelumnya
        </button>

        {Array.from(
          { length: totalPages },
          (_, index) => index + 1
        ).map((nomor) => (
          <button
            key={nomor}
            type="button"
            onClick={() => onPageChange(nomor)}
            disabled={safePage === nomor}
            aria-current={
              safePage === nomor ? "page" : undefined
            }
            className={`flex h-8 min-w-8 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
              safePage === nomor
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {nomor}
          </button>
        ))}

        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() =>
            onPageChange(Math.min(totalPages, safePage + 1))
          }
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
        >
          Berikutnya
        </button>
      </div>
    </footer>
  );
}