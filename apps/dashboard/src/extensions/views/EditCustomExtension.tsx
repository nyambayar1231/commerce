// Adapted from saleor-dashboard: src/extensions/views/EditCustomExtension/EditCustomApp.tsx
// (BSD-3-Clause, Copyright (c) 2020-2021, Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Loads the app named by the URL and runs its actions: save (name and permissions), activate,
// deactivate, delete, and create/delete tokens. The open dialog lives in the URL as Saleor's
// (`action=create-token|remove-token|app-activate|app-deactivate|app-delete`, plus the token `id`
// for remove-token). The token of a newly created app arrives from the section and is shown once;
// a created token is kept only until its dialog closes. No webhooks dialogs (PLAN M20.3).
import { useApolloClient, useMutation, useQuery } from "@apollo/client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { useNavigate, useParams, useSearchParams } from "react-router";

import { useUser } from "../../auth/AuthProvider";
import { getMutationStatus } from "../../categories/mutationStatus";
import {
  AppActivateDocument,
  AppDeactivateDocument,
  AppDeleteDocument,
  AppDetailsDocument,
  type AppErrorFragment,
  AppTokenCreateDocument,
  AppTokenDeleteDocument,
  AppUpdateDocument,
  ExtensionsListDocument,
} from "../../graphql/types.generated";
import { useNotifier } from "../../hooks/useNotifier/useNotifier";
import { NotFound } from "../../NotFound";
import { AppActivateDialog } from "../components/AppActivateDialog/AppActivateDialog";
import { AppDeactivateDialog } from "../components/AppDeactivateDialog/AppDeactivateDialog";
import { AppDeleteDialog } from "../components/AppDeleteDialog/AppDeleteDialog";
import {
  AppDetailsPage,
  type AppDetailsSubmitData,
} from "../components/AppDetailsPage/AppDetailsPage";
import { TokenCreateDialog } from "../components/TokenCreateDialog/TokenCreateDialog";
import { TokenDeleteDialog } from "../components/TokenDeleteDialog/TokenDeleteDialog";
import { infoMessages, notifyMessages } from "../messages";
import { customExtensionUrl, extensionsListPath, parseCustomExtensionUrl } from "../urls";
import { getAppErrorMessage, getGrantablePermissions } from "../utils";

interface EditCustomExtensionProps {
  /** The token of the app just created, shown once; null otherwise. */
  token: string | null;
  onTokenClose: () => void;
}

export const EditCustomExtension = ({ token, onTokenClose }: EditCustomExtensionProps) => {
  const { id = "" } = useParams();
  const [searchParams] = useSearchParams();
  const params = useMemo(() => parseCustomExtensionUrl(searchParams), [searchParams]);
  const navigate = useNavigate();
  const intl = useIntl();
  const notify = useNotifier();
  const client = useApolloClient();
  const { user } = useUser();
  const permissions = getGrantablePermissions(user);

  const { data, loading, refetch } = useQuery(AppDetailsDocument, { variables: { id } });
  const app = data?.app;

  // A token shown once must not outlive the page.
  useEffect(() => () => onTokenClose(), [onTokenClose]);

  // A token created on this page lives only while its dialog is open.
  const [createdToken, setCreatedToken] = useState<string | null>(null);

  const closeDialog = useCallback(
    () => navigate(customExtensionUrl(id), { replace: true }),
    [id, navigate],
  );

  const notifyErrors = (errors: AppErrorFragment[]) => {
    for (const error of errors) {
      notify({ status: "error", text: getAppErrorMessage(error, intl) ?? "" });
    }
  };

  const [updateApp, updateAppOpts] = useMutation(AppUpdateDocument);
  const [activateApp, activateAppOpts] = useMutation(AppActivateDocument, {
    onCompleted: (result) => {
      if (result.appActivate.errors.length === 0) {
        notify({ status: "success", text: intl.formatMessage(notifyMessages.appActivated) });
        void refetch();
        closeDialog();
      } else {
        notifyErrors(result.appActivate.errors);
      }
    },
  });
  const [deactivateApp, deactivateAppOpts] = useMutation(AppDeactivateDocument, {
    onCompleted: (result) => {
      if (result.appDeactivate.errors.length === 0) {
        notify({ status: "success", text: intl.formatMessage(notifyMessages.appDeactivated) });
        void refetch();
        closeDialog();
      } else {
        notifyErrors(result.appDeactivate.errors);
      }
    },
  });
  const [deleteApp, deleteAppOpts] = useMutation(AppDeleteDocument, {
    onCompleted: (result) => {
      if (result.appDelete.errors.length === 0) {
        void client.refetchQueries({ include: [ExtensionsListDocument] });
        notify({ status: "success", text: intl.formatMessage(notifyMessages.extensionRemoved) });
        navigate(extensionsListPath);
      } else {
        notifyErrors(result.appDelete.errors);
      }
    },
  });
  const [createToken, createTokenOpts] = useMutation(AppTokenCreateDocument, {
    onCompleted: (result) => {
      if (result.appTokenCreate.errors.length === 0) {
        setCreatedToken(result.appTokenCreate.authToken ?? null);
        void refetch();
      } else {
        notifyErrors(result.appTokenCreate.errors);
      }
    },
  });
  const [deleteToken, deleteTokenOpts] = useMutation(AppTokenDeleteDocument, {
    onCompleted: (result) => {
      if (result.appTokenDelete.errors.length === 0) {
        notify({
          status: "success",
          text: intl.formatMessage(notifyMessages.appSettingsUpdated),
        });
        void refetch();
        closeDialog();
      } else {
        notifyErrors(result.appTokenDelete.errors);
      }
    },
  });

  const handleSubmit = async (formData: AppDetailsSubmitData) => {
    const result = await updateApp({
      variables: {
        id,
        input: { name: formData.name, permissions: formData.permissions },
      },
    });
    const errors = result.data?.appUpdate.errors ?? [];

    if (errors.length === 0) {
      notify({ status: "success", text: intl.formatMessage(notifyMessages.appSettingsUpdated) });
      void refetch();
    }

    return errors;
  };

  if (!loading && app === null) {
    return <NotFound />;
  }

  const currentToken = app?.tokens?.find((tokenItem) => tokenItem.id === params.id);
  const tokenToShow = createdToken ?? token;
  const tokenDialogOpen = params.action === "create-token" || token !== null;

  const closeTokenDialog = () => {
    setCreatedToken(null);
    // Drop the mutation result too: the token must not stay in client state once shown.
    createTokenOpts.reset();
    if (token) {
      onTokenClose();
    }
    if (params.action === "create-token") {
      closeDialog();
    }
  };

  return (
    <>
      <AppDetailsPage
        app={app}
        permissions={permissions}
        disabled={loading || updateAppOpts.loading}
        errors={updateAppOpts.data?.appUpdate.errors ?? []}
        saveButtonBar={getMutationStatus({
          ...updateAppOpts,
          errors: updateAppOpts.data?.appUpdate.errors,
        })}
        onSubmit={handleSubmit}
        onActivate={() => navigate(customExtensionUrl(id, { action: "app-activate" }))}
        onDeactivate={() => navigate(customExtensionUrl(id, { action: "app-deactivate" }))}
        onDelete={() => navigate(customExtensionUrl(id, { action: "app-delete" }))}
        onCreateToken={() => navigate(customExtensionUrl(id, { action: "create-token" }))}
        onDeleteToken={(tokenId) =>
          navigate(customExtensionUrl(id, { action: "remove-token", id: tokenId }))
        }
      />
      <TokenCreateDialog
        confirmButtonState={createTokenOpts.loading ? "loading" : "default"}
        open={tokenDialogOpen}
        token={tokenToShow}
        description={token ? intl.formatMessage(infoMessages.defaultTokenWarning) : undefined}
        onClose={closeTokenDialog}
        onCreate={(name) => void createToken({ variables: { input: { app: id, name } } })}
      />
      <TokenDeleteDialog
        confirmButtonState={getMutationStatus({
          ...deleteTokenOpts,
          errors: deleteTokenOpts.data?.appTokenDelete.errors,
        })}
        name={
          currentToken?.name || (currentToken?.authToken ? `**** ${currentToken.authToken}` : "")
        }
        open={params.action === "remove-token"}
        onClose={closeDialog}
        onConfirm={() => void deleteToken({ variables: { id: params.id ?? "" } })}
      />
      <AppActivateDialog
        confirmButtonState={getMutationStatus({
          ...activateAppOpts,
          errors: activateAppOpts.data?.appActivate.errors,
        })}
        name={app?.name ?? null}
        open={params.action === "app-activate"}
        onClose={closeDialog}
        onConfirm={() => void activateApp({ variables: { id } })}
      />
      <AppDeactivateDialog
        confirmButtonState={getMutationStatus({
          ...deactivateAppOpts,
          errors: deactivateAppOpts.data?.appDeactivate.errors,
        })}
        name={app?.name ?? null}
        open={params.action === "app-deactivate"}
        onClose={closeDialog}
        onConfirm={() => void deactivateApp({ variables: { id } })}
      />
      <AppDeleteDialog
        confirmButtonState={getMutationStatus({
          ...deleteAppOpts,
          errors: deleteAppOpts.data?.appDelete.errors,
        })}
        name={app?.name ?? null}
        open={params.action === "app-delete"}
        onClose={closeDialog}
        onConfirm={() => void deleteApp({ variables: { id } })}
      />
    </>
  );
};
