// Adapted from saleor-dashboard:
// src/extensions/views/EditCustomExtension/components/CustomExtensionTokens/CustomExtensionTokens.tsx
// (BSD-3-Clause, Copyright (c) 2020-2021, Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Saleor's tokens card: the token notes and the last four characters of each token, with a delete
// button per row and "Create Token" in the header. Tokens are created and shown by the dialogs.
import { Box, Button, Text } from "@saleor/macaw-ui";
import { Trash2 } from "lucide-react";
import { FormattedMessage, useIntl } from "react-intl";

import { DashboardCard } from "../../../components/Card";
import { iconSize, iconStrokeWidthBySize } from "../../../components/icons";
import { Table, TableBody, TableCell, TableRow } from "../../../components/Table/Table";
import { buttonLabels, tokenMessages } from "../../messages";

export interface AppTokenItem {
  id: string;
  name: string | null;
  authToken: string | null;
}

interface AppTokensProps {
  tokens: AppTokenItem[];
  disabled: boolean;
  onCreate: () => void;
  onDelete: (id: string) => void;
}

const headCellStyle = { textAlign: "left", padding: "12px 32px", fontWeight: 400 } as const;

export const AppTokens = ({ tokens, disabled, onCreate, onDelete }: AppTokensProps) => {
  const intl = useIntl();

  return (
    <DashboardCard>
      <DashboardCard.Header>
        <DashboardCard.Title>{intl.formatMessage(tokenMessages.tokensTitle)}</DashboardCard.Title>
        <DashboardCard.Toolbar>
          <Button
            data-test-id="create-token"
            type="button"
            variant="secondary"
            disabled={disabled}
            onClick={onCreate}
          >
            <FormattedMessage {...buttonLabels.createToken} />
          </Button>
        </DashboardCard.Toolbar>
      </DashboardCard.Header>
      <DashboardCard.Content>
        <Table>
          <thead>
            <tr>
              <th style={headCellStyle}>
                <Text size={2} color="default2">
                  <FormattedMessage {...tokenMessages.tokenNote} />
                </Text>
              </th>
              <th style={headCellStyle}>
                <Text size={2} color="default2">
                  <FormattedMessage {...tokenMessages.tokenKey} />
                </Text>
              </th>
              <th style={headCellStyle} />
            </tr>
          </thead>
          <TableBody>
            {tokens.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3}>
                  <FormattedMessage {...tokenMessages.noTokensFound} />
                </TableCell>
              </TableRow>
            ) : (
              tokens.map((token) => (
                <TableRow key={token.id} hover>
                  <TableCell>
                    {token.name || (
                      <Box as="span" fontStyle="italic">
                        <FormattedMessage {...tokenMessages.unknownName} />
                      </Box>
                    )}
                  </TableCell>
                  <TableCell>{`**** ${token.authToken ?? ""}`}</TableCell>
                  <TableCell align="right">
                    <Button
                      data-test-id={`delete-token-${token.id}`}
                      type="button"
                      variant="tertiary"
                      size="small"
                      disabled={disabled}
                      onClick={() => onDelete(token.id)}
                      icon={
                        <Trash2
                          size={iconSize.small}
                          strokeWidth={iconStrokeWidthBySize.small}
                          aria-hidden="true"
                        />
                      }
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </DashboardCard.Content>
    </DashboardCard>
  );
};
