import { CategoryPageHeaderSkeleton } from "@/ui/components/plp/category-page-header";
import { PlpListingSkeleton } from "@/ui/components/plp/plp-page-loading";

export default function Loading() {
  return (
    <>
      <CategoryPageHeaderSkeleton back={null} />
      <PlpListingSkeleton />
    </>
  );
}
