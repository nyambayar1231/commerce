import { builder } from "./builder.ts";
import { DateTime } from "./scalars.ts";

// Saleor's DateTimeRangeInput (saleor/graphql/core/types/filters.py), shared by every where-filter
// that takes a date-time range (the product and order lists). Both bounds are inclusive and
// optional, as in Saleor.
export const DateTimeRangeInput = builder.inputType("DateTimeRangeInput", {
  fields: (t) => ({
    gte: t.field({ type: DateTime, description: "Start date." }),
    lte: t.field({ type: DateTime, description: "End date." }),
  }),
});
