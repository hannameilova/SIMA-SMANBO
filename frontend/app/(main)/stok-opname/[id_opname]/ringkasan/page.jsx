import RingkasanSesiView from "@/components/stok-opname/RingkasanSesiView";

export const instant = false;

export default async function RingkasanSesiPage({ params }) {
  const resolvedParams = await params;
  const nilai = resolvedParams?.id_opname;
  const idOpname = Number(Array.isArray(nilai) ? nilai[0] : nilai);
  const idValid = Number.isSafeInteger(idOpname) && idOpname > 0;

  return <RingkasanSesiView idOpname={idValid ? idOpname : 0} />;
}
