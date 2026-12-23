// Adapted from saleor-dashboard: src/components/Sidebar/menu/hooks/useMenuStructure.tsx (BSD-3-Clause, Copyright (c) 2020-2021, Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
import { useIntl } from "react-intl";

import { useUser } from "../../../../auth/AuthProvider";
import { ExtensionsIcon } from "../../../../extensions/components/ExtensionsIcon/ExtensionsIcon";
import type { PermissionEnum } from "../../../../graphql/types.generated";
import { ConfigurationIcon } from "../../../../icons/Configuration";
import { CustomersIcon } from "../../../../icons/Customers";
import { HomeIcon } from "../../../../icons/Home";
import { OrdersIcon } from "../../../../icons/Orders";
import { ProductsIcon } from "../../../../icons/Products";
import { sectionNames } from "../../../../intl";
import { ModelingIcon } from "../../../../modeling/components/ModelingIcon/ModelingIcon";
import { SidebarIconSlot } from "../../SidebarIconSlot";
import type { SidebarMenuItem } from "../types";
import { filterMenuItemsByPermissions } from "../utils";

// The codes of the configuration pages on our roadmap (staff members / permission groups, site
// settings, shipping). Saleor computes this from its configuration menu; we hardcode it until
// those pages exist. Used by both the sidebar item and the /configuration route (App.tsx).
export const CONFIGURATION_PERMISSIONS: PermissionEnum[] = [
  "MANAGE_STAFF",
  "MANAGE_SETTINGS",
  "MANAGE_SHIPPING",
];

// Saleor's menu, limited to the sections on our roadmap (owner decision, M0.3.5). Ids, urls, icons and
// labels are Saleor's. Orders and Customers are plain items: in Saleor they are groups whose
// children (draft orders, customer types) we don't build. Items are filtered by the user's
// permissions exactly as Saleor filters them (utils.ts).
export function useMenuStructure(): SidebarMenuItem[] {
  const intl = useIntl();
  const { user } = useUser();

  const menuItems: SidebarMenuItem[] = [
    {
      icon: renderIcon(<HomeIcon />),
      label: intl.formatMessage(sectionNames.home),
      id: "home",
      url: "/home",
      type: "item",
    },
    {
      children: [
        {
          label: intl.formatMessage(sectionNames.products),
          id: "products",
          url: "/products/",
          permissions: ["MANAGE_PRODUCTS"],
          type: "item",
        },
        {
          label: intl.formatMessage(sectionNames.categories),
          id: "categories",
          url: "/categories/",
          permissions: ["MANAGE_PRODUCTS"],
          type: "item",
        },
        {
          label: intl.formatMessage(sectionNames.collections),
          id: "collections",
          url: "/collections/",
          permissions: ["MANAGE_PRODUCTS"],
          type: "item",
        },
      ],
      icon: renderIcon(<ProductsIcon />),
      url: "/products/",
      label: intl.formatMessage(sectionNames.catalog),
      permissions: ["MANAGE_PRODUCTS"],
      id: "products",
      type: "itemGroup",
    },
    {
      // Saleor's Fulfillment group: Orders and Drafts.
      children: [
        {
          label: intl.formatMessage(sectionNames.orders),
          permissions: ["MANAGE_ORDERS"],
          id: "orders",
          url: "/orders/",
          type: "item",
        },
        {
          label: intl.formatMessage(sectionNames.draftOrders),
          permissions: ["MANAGE_ORDERS"],
          id: "order-drafts",
          url: "/orders/drafts",
          type: "item",
        },
      ],
      icon: renderIcon(<OrdersIcon />),
      label: intl.formatMessage(sectionNames.fulfillment),
      permissions: ["MANAGE_ORDERS"],
      id: "orders",
      url: "/orders/",
      type: "itemGroup",
    },
    {
      icon: renderIcon(<CustomersIcon />),
      label: intl.formatMessage(sectionNames.customers),
      id: "customers",
      url: "/customers/",
      // As Saleor: any-of, so users with only MANAGE_ORDERS or MANAGE_STAFF can still open
      // the customers section (edit affordances inside it stay gated by the server).
      permissions: ["MANAGE_USERS", "MANAGE_ORDERS", "MANAGE_STAFF"],
      type: "item",
    },
    {
      // Saleor's Modeling group: Models are the content pages and Structures its menus. Saleor also
      // gates it on MANAGE_PAGE_TYPES_AND_ATTRIBUTES; we have no model types, so either child's
      // permission opens the group.
      children: [
        {
          label: intl.formatMessage(sectionNames.models),
          id: "models",
          url: "/models/",
          permissions: ["MANAGE_PAGES"],
          type: "item",
        },
        {
          label: intl.formatMessage(sectionNames.structures),
          id: "structures",
          url: "/structures/",
          permissions: ["MANAGE_MENUS"],
          type: "item",
        },
      ],
      icon: renderIcon(<ModelingIcon />),
      label: intl.formatMessage(sectionNames.modeling),
      permissions: ["MANAGE_PAGES", "MANAGE_MENUS"],
      id: "modeling",
      url: "/models/",
      type: "itemGroup",
    },
    {
      // Saleor places its Extensions group between Modeling and Configuration; ours has the
      // installed list only (no Explore), so it is a plain item.
      icon: renderIcon(<ExtensionsIcon />),
      label: intl.formatMessage(sectionNames.extensions),
      id: "extensions",
      url: "/extensions",
      permissions: ["MANAGE_APPS"],
      type: "item",
    },
    {
      icon: renderIcon(<ConfigurationIcon />),
      label: intl.formatMessage(sectionNames.configuration),
      id: "configure",
      url: "/configuration/",
      permissions: CONFIGURATION_PERMISSIONS,
      type: "item",
    },
  ];

  return filterMenuItemsByPermissions(
    menuItems,
    (user?.userPermissions ?? []).map((permission) => permission.code),
  );
}

function renderIcon(icon: React.ReactNode) {
  return <SidebarIconSlot>{icon}</SidebarIconSlot>;
}
