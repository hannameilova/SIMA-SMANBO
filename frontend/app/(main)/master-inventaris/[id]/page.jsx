import AsetDetailView from "@/components/AsetDetailView";
import MasterInventarisAccessGuard from "@/components/MasterInventarisAccessGuard";

export const instant = false;

export default async function AsetDetailPage({ params }) {
  const { id } = await params;

  return (
    <MasterInventarisAccessGuard>
      <AsetDetailView id={id} />
    </MasterInventarisAccessGuard>
  );
}