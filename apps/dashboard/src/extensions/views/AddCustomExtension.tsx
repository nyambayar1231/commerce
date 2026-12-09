// Adapted from saleor-dashboard:
// src/extensions/views/AddCustomExtension/hooks/useHandleCreateAppSubmit.ts and AddCustomExtension.tsx
// (BSD-3-Clause, Copyright (c) 2020-2021, Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Creates the app with the chosen name and permissions. On success the created token is handed to
// the section, which shows it once on the app's page, and the page navigates there.
import { useMutation } from "@apollo/client";
import { useIntl } from "react-intl";
import { useNavigate } from "react-router";

import { useUser } from "../../auth/AuthProvider";
import { getMutationStatus } from "../../categories/mutationStatus";
import { AppCreateDocument } from "../../graphql/types.generated";
import { useNotifier } from "../../hooks/useNotifier/useNotifier";
import {
  AddCustomExtensionPage,
  type AddCustomExtensionPageData,
} from "../components/AddCustomExtensionPage/AddCustomExtensionPage";
import { notifyMessages } from "../messages";
import { customExtensionPath } from "../urls";
import { getGrantablePermissions } from "../utils";

interface AddCustomExtensionProps {
  /** Receives `appCreate`'s token so the app's page can show it once. */
  onCreated: (token: string) => void;
}

export const AddCustomExtension = ({ onCreated }: AddCustomExtensionProps) => {
  const navigate = useNavigate();
  const intl = useIntl();
  const notify = useNotifier();
  const { user } = useUser();
  const permissions = getGrantablePermissions(user);

  const [createApp, createAppOpts] = useMutation(AppCreateDocument, {
    onCompleted: (result) => {
      const payload = result.appCreate;

      if (payload.errors.length > 0 || !payload.app) {
        return;
      }

      notify({
        status: "success",
        text: intl.formatMessage(notifyMessages.appCreated),
      });
      if (payload.authToken) {
        onCreated(payload.authToken);
      }
      navigate(customExtensionPath(payload.app.id));
    },
  });

  const handleSubmit = async (data: AddCustomExtensionPageData) => {
    const result = await createApp({
      variables: { input: { name: data.name, permissions: data.permissions } },
    });

    return result.data?.appCreate.errors ?? [];
  };

  return (
    <AddCustomExtensionPage
      permissions={permissions}
      disabled={createAppOpts.loading}
      errors={createAppOpts.data?.appCreate.errors ?? []}
      saveButtonBar={getMutationStatus({
        ...createAppOpts,
        errors: createAppOpts.data?.appCreate.errors,
      })}
      onSubmit={handleSubmit}
    />
  );
};
