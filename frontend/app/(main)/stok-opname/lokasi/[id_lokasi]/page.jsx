"use client";

import { useParams } from "next/navigation";
import DaftarAsetLokasiView from "@/components/stok-opname/DaftarAsetLokasiView";

export const instant = false;

export default function DaftarAsetLokasiPage() {
  const params = useParams();
  const nilai = params?.id_lokasi;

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