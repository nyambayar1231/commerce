import type { RichTextBlock } from "@/lib/content/types";
import { RichText } from "@/ui/components/rich-text";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/ui/components/ui/accordion";

export function ProductDescription({
  title,
  blocks,
  className,
}: {
  title: string;
  blocks: RichTextBlock[];
  className?: string;
}) {
  if (blocks.length === 0) return null;
  return (
    <div className={className}>
      <Accordion type="single" defaultValue={["description"]}>
        <AccordionItem value="description" className="border-t border-border">
          <AccordionTrigger className="text-h3">{title}</AccordionTrigger>
          <AccordionContent className="text-base text-foreground">
            <RichText blocks={blocks} />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
