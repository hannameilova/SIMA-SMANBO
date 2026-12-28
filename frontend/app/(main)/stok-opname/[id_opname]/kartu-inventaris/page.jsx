import KartuInventarisReviewView from "@/components/stok-opname/KartuInventarisReviewView";

export const instant = false;

export default async function KartuInventarisPage({ params }) {
  const resolvedParams = await params;
  const nilai = resolvedParams?.id_opname;
  const idOpname = Number(Array.isArray(nilai) ? nilai[0] : nilai);
  const idValid = Number.isSafeInteger(idOpname) && idOpname > 0;

  return <KartuInventarisReviewView idOpname={idValid ? idOpname : 0} />;
}
