"use client";

import { useParams } from "next/navigation";
import KartuInventarisReviewView from "@/components/stok-opname/KartuInventarisReviewView";

export default function KartuInventarisPage() {
  const params = useParams();
  const nilai = params?.id_opname;
  const idOpname = Number(Array.isArray(nilai) ? nilai[0] : nilai);
  const idValid = Number.isSafeInteger(idOpname) && idOpname > 0;

  return <KartuInventarisReviewView idOpname={idValid ? idOpname : 0} />;
}
