// Adapted from saleor-dashboard: src/extensions/views/AddCustomExtension/AddCustomExtension.tsx
// (BSD-3-Clause, Copyright (c) 2020-2021, Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Saleor's "Add extension manually" page: the name and the permission checkboxes, then the
// Savebar. No full-access checkbox, manifest fields or docs links (PLAN M20.3).
import type * as React from "react";
import { useEffect, useState } from "react";
import { useIntl } from "react-intl";
import { useNavigate } from "react-router";

import { TopNav } from "../../../components/AppLayout/TopNav";
import type { ConfirmButtonTransitionState } from "../../../components/ConfirmButton/ConfirmButton";
import { DetailPageContent } from "../../../components/DetailPageContent/DetailPageContent";
import { useExitFormDialog } from "../../../components/Form/useExitFormDialog";
import { DetailPageLayout } from "../../../components/Layouts/Detail";
import { Savebar } from "../../../components/Savebar";
import type { AppErrorFragment, PermissionEnum } from "../../../graphql/types.generated";
import { sectionNames } from "../../../intl";
import { getFormErrors } from "../../../utils/errors";
import { headerTitles } from "../../messages";
import type { AppPermissionOption } from "../../types";
import { extensionsListPath } from "../../urls";
import { getAppErrorMessage } from "../../utils";
import { AppInformation } from "../AppInformation/AppInformation";
import { AppPermissions } from "../AppPermissions/AppPermissions";
import { ExtensionsIcon } from "../ExtensionsIcon/ExtensionsIcon";

export interface AddCustomExtensionPageData {
  name: string;
  permissions: PermissionEnum[];
}

interface AddCustomExtensionPageProps {
  /** The permissions the signed-in staff member can grant. */
  permissions: AppPermissionOption[];
  disabled: boolean;
  errors: AppErrorFragment[];
  saveButtonBar: ConfirmButtonTransitionState;
  onSubmit: (data: AddCustomExtensionPageData) => Promise<AppErrorFragment[]>;
}

export const AddCustomExtensionPage = ({
  permissions,
  disabled,
  errors,
  saveButtonBar,
  onSubmit,
}: AddCustomExtensionPageProps) => {
  const intl = useIntl();
  const navigate = useNavigate();
  const [data, setData] = useState<AddCustomExtensionPageData>({
    name: "",
    permissions: [],
  });
  const { setIsDirty, setIsSubmitting } = useExitFormDialog();
  const isDirty = data.name !== "" || data.permissions.length > 0;

  useEffect(() => {
    setIsDirty(isDirty);
  });

  const permissionsError = getAppErrorMessage(
    getFormErrors(["permissions"], errors).permissions,
    intl,
  );

  const submit = async () => {
    if (disabled || !data.name.trim()) return;
    setIsSubmitting(true);
    try {
      await onSubmit({ name: data.name.trim(), permissions: data.permissions });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={(event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        void submit();
      }}
    >
      <DetailPageLayout gridTemplateColumns={1}>
        <TopNav
          href={extensionsListPath}
          hrefIcon={<ExtensionsIcon />}
          hrefTitle={intl.formatMessage(sectionNames.extensions)}
          title={intl.formatMessage(headerTitles.addCustomExtension)}
        />
        <DetailPageLayout.Content>
          <DetailPageContent>
            <AppInformation
              name={data.name}
              disabled={disabled}
              errors={errors}
              onChange={(name) => setData((current) => ({ ...current, name }))}
            />
            <AppPermissions
              options={permissions}
              value={data.permissions}
              disabled={disabled}
              error={permissionsError}
              onChange={(next) => setData((current) => ({ ...current, permissions: next }))}
            />
          </DetailPageContent>
        </DetailPageLayout.Content>
        <Savebar>
          <Savebar.Spacer />
          <Savebar.CancelButton onClick={() => navigate(extensionsListPath)} />
          <Savebar.ConfirmButton
            transitionState={saveButtonBar}
            onClick={() => void submit()}
            disabled={disabled || !data.name.trim()}
          />
        </Savebar>
      </DetailPageLayout>
    </form>
  );
};
