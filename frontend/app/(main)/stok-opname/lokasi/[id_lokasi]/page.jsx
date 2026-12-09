import DaftarAsetLokasiView from "@/components/stok-opname/DaftarAsetLokasiView";

export const instant = false;

export default async function DaftarAsetLokasiPage({ params }) {
  const resolvedParams = await params;
  const nilai = resolvedParams?.id_lokasi;

  const idLokasi = Number(
    Array.isArray(nilai) ? nilai[0] : nilai
  );

  const idValid =
    Number.isSafeInteger(idLokasi) && idLokasi > 0;

  return (
    <DaftarAsetLokasiView
      idLokasi={idValid ? idLokasi : 0}
    />
  );
}