// A product description (Saleor's EditorJS JSON, `Product.description`) as short plain text for
// the model: the text of paragraphs, headings, quotes and list items, tags removed, cut at a
// word boundary. Anything that isn't EditorJS JSON gives null.

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&nbsp;": " ",
};

function plain(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITIES[entity] ?? entity);
}

export function descriptionText(json: unknown, maxLength = 200): string | null {
  if (typeof json !== "string" || json === "") return null;
  let blocks: unknown;
  try {
    blocks = (JSON.parse(json) as { blocks?: unknown })?.blocks;
  } catch {
    return null;
  }
  if (!Array.isArray(blocks)) return null;
  const parts: string[] = [];
  for (const block of blocks) {
    const data = (block as { data?: { text?: unknown; items?: unknown } })?.data;
    if (typeof data?.text === "string") parts.push(data.text);
    if (Array.isArray(data?.items)) {
      for (const item of data.items) {
        if (typeof item === "string") parts.push(item);
        else if (typeof (item as { content?: unknown })?.content === "string") {
          parts.push((item as { content: string }).content);
        }
      }
    }
  }
  const text = plain(parts.join(" ")).replace(/\s+/g, " ").trim();
  if (text === "") return null;
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength);
  const space = cut.lastIndexOf(" ");
  return `${(space > maxLength / 2 ? cut.slice(0, space) : cut).trimEnd()}…`;
}
