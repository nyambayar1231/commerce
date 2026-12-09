// Adapted from saleor-dashboard:
// src/extensions/views/EditCustomExtension/components/CustomExtensionDetailsPage/CustomExtensionDetailsPage.tsx
// (BSD-3-Clause, Copyright (c) 2020-2021, Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Saleor's custom-extension page: the top navigation with the app's name, the activate/deactivate
// and delete bar, the name card, the tokens card in the main column, the permissions card in the
// right sidebar, and the Savebar. No webhooks card (our apps have none: PLAN M20.3).
import { useEffect, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { useNavigate } from "react-router";

import { TopNav } from "../../../components/AppLayout/TopNav";
import type { ConfirmButtonTransitionState } from "../../../components/ConfirmButton/ConfirmButton";
import { DetailPageContent } from "../../../components/DetailPageContent/DetailPageContent";
import { useExitFormDialog } from "../../../components/Form/useExitFormDialog";
import { DetailPageLayout } from "../../../components/Layouts/Detail";
import { Savebar } from "../../../components/Savebar";
import type {
  AppDetailsQuery,
  AppErrorFragment,
  PermissionEnum,
} from "../../../graphql/types.generated";
import { sectionNames } from "../../../intl";
import { getFormErrors } from "../../../utils/errors";
import type { AppPermissionOption } from "../../types";
import { extensionsListPath } from "../../urls";
import { getAppErrorMessage } from "../../utils";
import { AppHeaderOptions } from "../AppHeaderOptions/AppHeaderOptions";
import { AppInformation } from "../AppInformation/AppInformation";
import { AppPermissions } from "../AppPermissions/AppPermissions";
import { type AppTokenItem, AppTokens } from "../AppTokens/AppTokens";
import { ExtensionsIcon } from "../ExtensionsIcon/ExtensionsIcon";

export interface AppDetailsSubmitData {
  name: string;
  permissions: PermissionEnum[];
}

interface AppDetailsPageProps {
  app: AppDetailsQuery["app"] | undefined;
  /** The permissions the signed-in staff member can grant. */
  permissions: AppPermissionOption[];
  disabled: boolean;
  errors: AppErrorFragment[];
  saveButtonBar: ConfirmButtonTransitionState;
  onSubmit: (data: AppDetailsSubmitData) => Promise<AppErrorFragment[]>;
  onActivate: () => void;
  onDeactivate: () => void;
  onDelete: () => void;
  onCreateToken: () => void;
  onDeleteToken: (id: string) => void;
}

const initialData = (app: AppDetailsQuery["app"] | undefined): AppDetailsSubmitData => ({
  name: app?.name ?? "",
  permissions: app?.permissions?.map((permission) => permission.code) ?? [],
});

const samePermissions = (left: PermissionEnum[], right: PermissionEnum[]) =>
  [...left].sort().join() === [...right].sort().join();

export const hasAppChanges = (data: AppDetailsSubmitData, initial: AppDetailsSubmitData): boolean =>
  data.name !== initial.name || !samePermissions(data.permissions, initial.permissions);

export const AppDetailsPage = ({
  app,
  permissions,
  disabled,
  errors,
  saveButtonBar,
  onSubmit,
  onActivate,
  onDeactivate,
  onDelete,
  onCreateToken,
  onDeleteToken,
}: AppDetailsPageProps) => {
  const intl = useIntl();
  const navigate = useNavigate();
  const initial = useMemo(() => initialData(app), [app]);
  const [data, setData] = useState(initial);
  const { setIsDirty, setIsSubmitting } = useExitFormDialog();

  useEffect(() => {
    setData(initial);
  }, [initial]);

  const hasChanges = hasAppChanges(data, initial);
  const isSaveDisabled = disabled || !hasChanges;

  useEffect(() => {
    setIsDirty(hasChanges);
  });

  const permissionsError = getAppErrorMessage(
    getFormErrors(["permissions"], errors).permissions,
    intl,
  );

  const submit = async () => {
    if (isSaveDisabled) return;
    setIsSubmitting(true);
    try {
      await onSubmit(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const tokens: AppTokenItem[] = app?.tokens ?? [];

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <DetailPageLayout>
        <TopNav
          href={extensionsListPath}
          hrefIcon={<ExtensionsIcon />}
          hrefTitle={intl.formatMessage(sectionNames.extensions)}
          title={app?.name ?? "..."}
        />
        <DetailPageLayout.Content>
          <AppHeaderOptions
            isActive={!!app?.isActive}
            onActivate={onActivate}
            onDeactivate={onDeactivate}
            onDelete={onDelete}
          />
          <DetailPageContent>
            <AppInformation
              name={data.name}
              disabled={disabled}
              errors={errors}
              onChange={(name) => setData((current) => ({ ...current, name }))}
            />
            <AppTokens
              tokens={tokens}
              disabled={disabled}
              onCreate={onCreateToken}
              onDelete={onDeleteToken}
            />
          </DetailPageContent>
        </DetailPageLayout.Content>
        <DetailPageLayout.RightSidebar paddingTop={6} paddingX={6}>
          <AppPermissions
            options={permissions}
            value={data.permissions}
            disabled={disabled}
            error={permissionsError}
            onChange={(next) => setData((current) => ({ ...current, permissions: next }))}
          />
        </DetailPageLayout.RightSidebar>
        <Savebar>
          <Savebar.Spacer />
          <Savebar.CancelButton onClick={() => navigate(extensionsListPath)} />
          <Savebar.ConfirmButton
            transitionState={saveButtonBar}
            onClick={() => void submit()}
            disabled={isSaveDisabled}
          />
        </Savebar>
      </DetailPageLayout>
    </form>
  );
};
