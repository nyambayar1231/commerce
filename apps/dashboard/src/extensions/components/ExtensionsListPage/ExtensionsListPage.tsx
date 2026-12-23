// Adapted from saleor-dashboard: src/extensions/views/InstalledExtensions/InstalledExtensions.tsx
// and its components/InstalledExtensionsList (BSD-3-Clause, Copyright (c) 2020-2021, Saleor
// Commerce)
// See THIRD_PARTY_LICENSES.md
// Saleor's installed-extensions page, limited to our own apps: the "Extensions" header with the
// manual-create button, and one card listing every app by name with a disabled note for inactive
// ones. No "Explore", search, problems, plugins or installation states (PLAN M20.3).
import { Box, Button, Skeleton, Text } from "@saleor/macaw-ui";
import { Ban } from "lucide-react";
import { FormattedMessage, useIntl } from "react-intl";
import { Link } from "react-router";

import { TopNav } from "../../../components/AppLayout/TopNav";
import { DashboardCard } from "../../../components/Card";
import { iconSize, iconStrokeWidthBySize } from "../../../components/icons";
import { ListPageLayout } from "../../../components/Layouts/List/Root";
import { Table, TableBody, TableCell, TableRow } from "../../../components/Table/Table";
import { sectionNames } from "../../../intl";
import { buttonLabels, headerTitles, infoMessages, messages } from "../../messages";
import { customExtensionPath } from "../../urls";

export interface ExtensionListItem {
  id: string;
  name: string | null;
  isActive: boolean | null;
}

interface ExtensionsListPageProps {
  apps: ExtensionListItem[];
  loading: boolean;
  onAdd: () => void;
}

const DisabledInfo = () => (
  <Box display="flex" alignItems="center" gap={1} color="default2">
    <Ban size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} aria-hidden="true" />
    <Text size={2} color="default2">
      <FormattedMessage {...infoMessages.appDisabled} />
    </Text>
  </Box>
);

export const ExtensionsListPage = ({ apps, loading, onAdd }: ExtensionsListPageProps) => {
  const intl = useIntl();

  return (
    <ListPageLayout>
      <TopNav title={intl.formatMessage(sectionNames.extensions)} withoutBorder>
        <Button data-test-id="add-extension" onClick={onAdd} type="button">
          <FormattedMessage {...buttonLabels.installManually} />
        </Button>
      </TopNav>
      <DashboardCard>
        <DashboardCard.Header>
          <DashboardCard.Title>
            <FormattedMessage {...headerTitles.installedExtensions} />
          </DashboardCard.Title>
        </DashboardCard.Header>
        <DashboardCard.Content>
          {loading ? (
            <Box paddingY={4}>
              <Skeleton height={7} />
            </Box>
          ) : apps.length === 0 ? (
            <Box
              display="flex"
              justifyContent="center"
              paddingY={10}
              data-test-id="extensions-empty"
            >
              <Text size={3} fontWeight="medium">
                <FormattedMessage {...messages.noExtensionsInstalled} />
              </Text>
            </Box>
          ) : (
            <Table>
              <thead>
                <tr>
                  <th style={{ textAlign: "left", padding: "12px 32px", fontWeight: 400 }}>
                    <Text size={2} color="default2">
                      <FormattedMessage {...messages.extensionName} />
                    </Text>
                  </th>
                </tr>
              </thead>
              <TableBody>
                {apps.map((app) => (
                  <TableRow key={app.id} hover data-test-id="extension-row">
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
                        <Link
                          to={customExtensionPath(app.id)}
                          style={{ color: "inherit", textDecoration: "none" }}
                          data-test-id="extension-row-name"
                        >
                          <Text size={3} fontWeight="medium">
                            {app.name ?? ""}
                          </Text>
                        </Link>
                        {app.isActive === false && <DisabledInfo />}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DashboardCard.Content>
      </DashboardCard>
    </ListPageLayout>
  );
};
