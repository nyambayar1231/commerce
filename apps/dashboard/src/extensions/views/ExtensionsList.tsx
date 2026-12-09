// Adapted from saleor-dashboard: src/extensions/views/InstalledExtensions/InstalledExtensions.tsx
// (BSD-3-Clause, Copyright (c) 2020-2021, Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Loads the shop's apps for the extensions list; Saleor asks for the first 100 without paging.
import { useQuery } from "@apollo/client";
import { useNavigate } from "react-router";

import { ExtensionsListDocument } from "../../graphql/types.generated";
import { ExtensionsListPage } from "../components/ExtensionsListPage/ExtensionsListPage";
import { addCustomExtensionPath } from "../urls";

export const ExtensionsList = () => {
  const navigate = useNavigate();
  const { data, loading } = useQuery(ExtensionsListDocument);
  const apps = data?.apps?.edges.map((edge) => edge.node) ?? [];

  return (
    <ExtensionsListPage
      apps={apps}
      loading={loading && !data}
      onAdd={() => navigate(addCustomExtensionPath)}
    />
  );
};
