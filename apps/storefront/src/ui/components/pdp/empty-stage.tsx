import { useTranslations } from "next-intl";
import { FloorShadow } from "@/ui/weightless/floor-shadow";
import { objectKind } from "@/ui/weightless/kinds";
import { ObjectSprite } from "@/ui/weightless/object-sprite";
import { PDP_GALLERY_EMPTY_IMAGE_FRAME_CLASS } from "./gallery-image-frame";

/**
 * The stage of a product without a photo: a drawn object of the same kind, on lilac,
 * and the words "Зураг байхгүй", so nobody takes the drawing for the product itself.
 */
export function EmptyStage({ productName }: { productName: string }) {
  const t = useTranslations("pdp");
  const kind = objectKind(productName);
  return (
    <div className={PDP_GALLERY_EMPTY_IMAGE_FRAME_CLASS}>
      <FloorShadow className="absolute inset-x-[32%] bottom-[8%] h-3" />
      <ObjectSprite kind={kind} eager className="h-[72%] w-auto" />
      <span className="absolute top-4 left-4 rounded-full bg-white px-3 py-1 text-sm font-medium text-foreground">
        {t("noImage")}
      </span>
    </div>
  );
}
