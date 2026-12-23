// Adapted from saleor-dashboard:
// src/extensions/views/EditCustomExtension/components/CustomExtensionInformation/CustomExtensionInformation.tsx
// (BSD-3-Clause, Copyright (c) 2020-2021, Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Saleor's "Extension Information" card: the editable name, with the API's name error below it.
import { Input } from "@saleor/macaw-ui";
import { useIntl } from "react-intl";

import { DashboardCard } from "../../../components/Card";
import type { AppErrorFragment } from "../../../graphql/types.generated";
import { getFormErrors } from "../../../utils/errors";
import { formLabels } from "../../messages";
import { getAppErrorMessage } from "../../utils";

interface AppInformationProps {
  name: string;
  disabled: boolean;
  errors: AppErrorFragment[];
  onChange: (name: string) => void;
}

export const AppInformation = ({ name, disabled, errors, onChange }: AppInformationProps) => {
  const intl = useIntl();
  const formErrors = getFormErrors(["name"], errors);
  const nameError = getAppErrorMessage(formErrors.name, intl);

  return (
    <DashboardCard>
      <DashboardCard.Header>
        <DashboardCard.Title>
          {intl.formatMessage({
            id: "YtCaCm",
            defaultMessage: "Extension Information",
            description: "header",
          })}
        </DashboardCard.Title>
      </DashboardCard.Header>
      <DashboardCard.Content>
        <Input
          data-test-id="app-name-input"
          disabled={disabled}
          error={!!formErrors.name}
          aria-invalid={!!formErrors.name}
          label={intl.formatMessage(formLabels.appName)}
          helperText={nameError}
          name="name"
          value={name}
          onChange={(event) => onChange(event.target.value)}
          spellCheck={false}
          width="100%"
        />
      </DashboardCard.Content>
    </DashboardCard>
  );
};
