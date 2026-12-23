// Adapted from saleor-dashboard: src/components/AccountPermissions/AccountPermissions.tsx
// (BSD-3-Clause, Copyright (c) 2020-2021, Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Saleor's permissions card, without the full-access checkbox and the channel grid: the
// permissions the signed-in staff member holds, each with its name and code, as checkboxes.
import { Box, Text } from "@saleor/macaw-ui";
import { FormattedMessage, useIntl } from "react-intl";

import { DashboardCard } from "../../../components/Card";
import { Checkbox } from "../../../components/Checkbox/Checkbox";
import type { PermissionEnum } from "../../../graphql/types.generated";
import { formLabels, infoMessages } from "../../messages";
import type { AppPermissionOption } from "../../types";

interface AppPermissionsProps {
  options: AppPermissionOption[];
  value: PermissionEnum[];
  disabled: boolean;
  error?: string;
  onChange: (permissions: PermissionEnum[]) => void;
}

export const AppPermissions = ({
  options,
  value,
  disabled,
  error,
  onChange,
}: AppPermissionsProps) => {
  const intl = useIntl();

  const toggle = (code: PermissionEnum, checked: boolean) =>
    onChange(checked ? [...value, code] : value.filter((permission) => permission !== code));

  return (
    <DashboardCard>
      <DashboardCard.Header>
        <DashboardCard.Title>{intl.formatMessage(formLabels.permissions)}</DashboardCard.Title>
      </DashboardCard.Header>
      <DashboardCard.Content>
        <Box display="flex" flexDirection="column" gap={4}>
          <Text size={2} color="default2">
            <FormattedMessage {...infoMessages.permissionsDescription} />
          </Text>
          <Box display="grid" __gridTemplateColumns="1fr 1fr" columnGap={4} rowGap={3}>
            {options.map((permission) => (
              <label
                key={permission.code}
                htmlFor={permission.code}
                style={{ display: "flex", alignItems: "flex-start", gap: 8 }}
              >
                <Checkbox
                  id={permission.code}
                  name={permission.code}
                  checked={value.includes(permission.code)}
                  disabled={disabled}
                  onChange={(event) => toggle(permission.code, event.target.checked)}
                  data-test-id={`permission-${permission.code}`}
                />
                <Box display="flex" flexDirection="column">
                  <Text size={3}>{permission.name}</Text>
                  <Text size={2} color="default2">
                    {permission.code}
                  </Text>
                </Box>
              </label>
            ))}
          </Box>
          {error ? (
            <Text size={2} color="critical1" as="p">
              {error}
            </Text>
          ) : null}
        </Box>
      </DashboardCard.Content>
    </DashboardCard>
  );
};
