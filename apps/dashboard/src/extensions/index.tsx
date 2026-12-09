// Adapted from saleor-dashboard: src/extensions/index.tsx (BSD-3-Clause, Copyright (c) 2020-2021,
// Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// The extensions section's routes, mounted at /extensions/* (MANAGE_APPS, see App.tsx): the list,
// the create page and the app page. Saleor's explore, manifest-install, plugin and webhook routes
// are out of scope (PLAN M20.3). The created app's token lives here until its page has shown it
// once, like Saleor's useCustomAppToken, and is never put in the URL.
import { useCallback, useState } from "react";
import { Route, Routes } from "react-router";

import { NotFound } from "../NotFound";
import { AddCustomExtension } from "./views/AddCustomExtension";
import { EditCustomExtension } from "./views/EditCustomExtension";
import { ExtensionsList } from "./views/ExtensionsList";

export const ExtensionsSection = () => {
  const [createdToken, setCreatedToken] = useState<string | null>(null);
  const clearCreatedToken = useCallback(() => setCreatedToken(null), []);

  return (
    <Routes>
      <Route index element={<ExtensionsList />} />
      <Route path="custom/add" element={<AddCustomExtension onCreated={setCreatedToken} />} />
      <Route
        path="custom/:id"
        element={<EditCustomExtension token={createdToken} onTokenClose={clearCreatedToken} />}
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};
