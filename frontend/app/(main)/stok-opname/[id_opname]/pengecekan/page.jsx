import PengecekanBarangView from "@/components/stok-opname/PengecekanBarangView";

export const instant = false;

export default async function PengecekanBarangSubPage({ params }) {
  const resolvedParams = await params;
  const nilai = resolvedParams?.id_opname;
  const idOpname = Number(Array.isArray(nilai) ? nilai[0] : nilai);
  const idValid = Number.isSafeInteger(idOpname) && idOpname > 0;

  return <PengecekanBarangView idOpname={idValid ? idOpname : 0} />;
}
