// Adapted from saleor-dashboard: src/products/components/ProductListDatagrid/messages.ts and
// src/categories/components/CategoryProducts/messages.ts (BSD-3-Clause, Copyright (c) 2020-2021,
// Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Saleor's column titles, limited to the columns we can fill. The availability labels keep the
// ids the category card already uses.
import { defineMessages } from "react-intl";

export const columnsMessages = defineMessages({
  name: {
    id: "x/ZVlU",
    defaultMessage: "Product",
  },
  availability: {
    id: "productList.salesChannels",
    defaultMessage: "Sales channels",
    description: "product list column",
  },
  price: {
    id: "b810WJ",
    defaultMessage: "Price",
    description: "product price",
  },
  category: {
    id: "9qKFTA",
    defaultMessage: "Category",
    description: "Product category",
  },
  updatedAt: {
    id: "kVTWtR",
    defaultMessage: "Last updated",
    description: "product updated at",
  },
  created: {
    id: "acgbDa",
    defaultMessage: "Created at",
    description: "product created at",
  },
});

export const messages = defineMessages({
  noData: {
    id: "Q1Uzbb",
    defaultMessage: "No products found",
  },
  onlineAndWholesale: {
    id: "productList.onlineAndWholesale",
    defaultMessage: "Online + wholesale",
    description: "Product availability status when sold online and in the wholesale store",
  },
  onlineOnly: {
    id: "productList.onlineOnly",
    defaultMessage: "Online only",
    description: "Product availability status when sold only online",
  },
  wholesaleOnly: {
    id: "productList.wholesaleOnly",
    defaultMessage: "Wholesale only",
    description: "Product availability status when sold only in the wholesale store",
  },
  notSold: {
    id: "productList.notSold",
    defaultMessage: "Not sold",
    description: "Product availability status when not sold in any channel",
  },
});
