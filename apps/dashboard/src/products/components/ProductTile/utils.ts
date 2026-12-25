// Adapted from saleor-dashboard: src/products/components/ProductTile/utils.ts (BSD-3-Clause,
// Copyright (c) 2020-2021, Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Saleor's getTileStatus reads a channel listing per channel; our products are sold online and/or
// in the wholesale store, so the list's channel rule decides the dot.
import type { DotStatus } from "../../../components/StatusDot/StatusDot";
import type { ProductListRowFragment } from "../../../graphql/types.generated";
import { getProductChannels } from "../ProductListDatagrid/datagrid";

export const getTileStatus = (
  product: Pick<ProductListRowFragment, "isPublished" | "isWholesale" | "publishedAt">,
  dateNow: number,
): DotStatus => (getProductChannels(product, dateNow) === "not-sold" ? "error" : "success");
