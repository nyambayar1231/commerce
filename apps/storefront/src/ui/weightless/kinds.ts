/** The household objects the shop can draw (`models.ts`). */
export type ObjectKind =
  | "kettle"
  | "toaster"
  | "pan"
  | "washer"
  | "vacuum"
  | "lamp"
  | "mug"
  | "bowl"
  | "fan"
  | "microwave"
  | "fridge"
  | "cooker"
  | "clock"
  | "box";

// The first match wins, so the more exact word comes first ("будаа агшаагч" before "тогоо"). A word
// must name the object itself, not what it is for: "талхны сав" is a bread bin, not a toaster.
const WORDS: [RegExp, ObjectKind][] = [
  [/миксер|блендер/, "box"], // no drawing of one; "аяган миксер" is not a mug
  [/данх|буцалга/, "kettle"],
  [/талх шарагч|тостер|toaster/, "toaster"],
  [/агшаагч|даралтат|мультикукер/, "cooker"],
  [/(угаалгын|угаагч|хатаагч) машин/, "washer"],
  [/тоос сорог|сорогч/, "vacuum"],
  [/чийдэн|лаамп|гэрэл|дэнлүү/, "lamp"],
  [/сэнс|агааржуул|чийгшүүл/, "fan"],
  [/богино долгион|микро/, "microwave"],
  [/хөргөгч|(?<!мөс )хөлдөөгч/, "fridge"],
  [/цаг(?![а-яөү])/, "clock"],
  [/хайруул/, "pan"],
  [/таваг|шаазан/, "bowl"],
  [/аяга|стакан|термос/, "mug"],
  [/тогоо|сав суулга/, "pan"],
];

/**
 * The object that stands in for a product without a photo or a category, from the words in its
 * name; a parcel when nothing fits, so the drawing never shows the wrong thing.
 */
export function objectKind(name: string): ObjectKind {
  const text = name.toLowerCase();
  return WORDS.find(([pattern]) => pattern.test(text))?.[1] ?? "box";
}

/**
 * The object for a category: its own name first, then its descendants' names, breadth first
 * ("Гэр ахуй" has no word of its own, but its child "Гал тогоо" does). `null` when nothing fits.
 */
export function categoryObjectKind(node: CategoryNames): ObjectKind | null {
  const queue: CategoryNames[] = [node];
  for (let current = queue.shift(); current !== undefined; current = queue.shift()) {
    const kind = objectKind(current.name);
    if (kind !== "box") return kind;
    queue.push(...current.children);
  }
  const name = node.name.toLowerCase();
  if (/гэр ахуй/.test(name)) return "cooker";
  if (/цахилгаан/.test(name)) return "fan";
  return null;
}

interface CategoryNames {
  name: string;
  children: CategoryNames[];
}
