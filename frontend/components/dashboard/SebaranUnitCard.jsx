"use client";

function formatAngka(num) {
  return new Intl.NumberFormat("id-ID").format(Number(num || 0));
}

export default function SebaranUnitCard({ sebaran = [] }) {
  const list = Array.isArray(sebaran) ? sebaran : [];
  const maxJumlah = Math.max(...list.map((i) => Number(i.jumlah || 0)), 1);

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-6">
      <h2 className="mb-4 text-sm font-bold text-slate-900 sm:mb-5 sm:text-base">
        Sebaran Unit per Kategori Ruangan
      </h2>

      {list.length === 0 ? (
        <p className="py-6 text-center text-xs text-slate-400">
          Belum ada data sebaran unit ruangan.
        </p>
      ) : (
        <div className="space-y-4">
          {list.map((item) => {
            const widthPercent = Math.round(
              (Number(item.jumlah || 0) / maxJumlah) * 100
            );

            return (
              <div key={item.kategori}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">
                    {item.kategori}
                  </span>
                  <span className="font-bold text-slate-900">
                    {formatAngka(item.jumlah)}
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-500"
                    style={{ width: `${widthPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}