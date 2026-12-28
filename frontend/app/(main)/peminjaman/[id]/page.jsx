import DetailPeminjamanView from "@/components/peminjaman/DetailPeminjamanView";

export const instant = false;

export default async function DetailPeminjamanPage({ params }) {
  const { id } = await params;

  return <DetailPeminjamanView idPeminjaman={id} />;
}