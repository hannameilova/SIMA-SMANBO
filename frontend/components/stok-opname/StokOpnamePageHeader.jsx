import StokOpnameStepper from "@/components/stok-opname/StokOpnameStepper";

export default function StokOpnamePageHeader({
  tahapAktif,
  judul = "Stok Opname",
  subjudul = "Periksa jumlah dan kondisi fisik barang, catat selisih, lalu konfirmasi hasil pemeriksaan inventaris.",
  aksi = null,
}) {
  return (
    <div className="space-y-3.5 sm:space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:mt-1 sm:text-2xl lg:text-[30px]">
            {judul}
          </h1>

          <p className="mt-1 max-w-3xl text-xs leading-5 text-slate-500 sm:mt-1.5 sm:text-sm sm:leading-6">
            {subjudul}
          </p>
        </div>

        {aksi && (
          <div className="flex w-full shrink-0 items-center sm:mt-1 sm:w-auto [&>*]:w-full sm:[&>*]:w-auto">
            {aksi}
          </div>
        )}
      </div>

      <StokOpnameStepper tahapAktif={tahapAktif} />
    </div>
  );
}
