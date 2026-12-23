// Adapted from saleor-dashboard:
// src/extensions/views/EditCustomExtension/components/TokenCreateDialog/TokenCreateDialog.tsx
// (BSD-3-Clause, Copyright (c) 2020-2021, Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Saleor's two-step token dialog: first the token's note, then the token itself with a copy button
// and the warning that it won't be shown again. The caller keeps the token only while the dialog
// is open (PLAN M20.3). The same dialog shows the token of a freshly created app.
import { Box, Button, Input, Text } from "@saleor/macaw-ui";
import { type ReactNode, useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";

import BackButton from "../../../components/BackButton";
import {
  ConfirmButton,
  type ConfirmButtonTransitionState,
} from "../../../components/ConfirmButton/ConfirmButton";
import { DashboardModal } from "../../../components/Modal";
import { buttonLabels, tokenMessages } from "../../messages";
import { useClipboardCopy } from "./useClipboardCopy";

interface TokenCreateDialogProps {
  confirmButtonState: ConfirmButtonTransitionState;
  open: boolean;
  /** The newly created token; while empty the dialog asks for the token's note instead. */
  token?: string | null;
  /** The summary's warning; defaults to Saleor's "Make sure to save token…". */
  description?: ReactNode;
  onClose: () => void;
  onCreate: (name: string) => void;
}

export const TokenCreateDialog = ({
  confirmButtonState,
  open,
  token,
  description,
  onClose,
  onCreate,
}: TokenCreateDialogProps) => {
  const intl = useIntl();
  const [name, setName] = useState("");
  const { copyToClipboard, copyState } = useClipboardCopy();
  const isSubmitting = confirmButtonState === "loading";

  const handleClose = (): void => {
    if (isSubmitting) {
      return;
    }

    setName("");
    onClose();
  };

  return (
    <DashboardModal onChange={handleClose} open={open}>
      {open ? (
        token ? (
          <DashboardModal.Content size="sm">
            <DashboardModal.ContextHeader
              description={description ?? <FormattedMessage {...tokenMessages.saveTokenWarning} />}
            >
              <FormattedMessage {...tokenMessages.createHeader} />
            </DashboardModal.ContextHeader>

            <DashboardModal.Body>
              <DashboardModal.Inset>
                <Box backgroundColor="default2" borderRadius={2} padding={4}>
                  <Text size={3} fontWeight="medium">
                    <FormattedMessage {...tokenMessages.tokenLabel} />
                  </Text>
                  <Text
                    display="block"
                    size={2}
                    style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}
                    data-test-id="generated-token"
                  >
                    {token}
                  </Text>
                  <ConfirmButton
                    marginTop={2}
                    noTransition
                    transitionState={copyState}
                    variant="secondary"
                    data-test-id="copy-token"
                    onClick={() => copyToClipboard(token)}
                  >
                    <FormattedMessage {...buttonLabels.copyToken} />
                  </ConfirmButton>
                </Box>
              </DashboardModal.Inset>
            </DashboardModal.Body>

            <DashboardModal.Actions>
              <Button data-test-id="done" type="button" variant="primary" onClick={handleClose}>
                <FormattedMessage {...buttonLabels.done} />
              </Button>
            </DashboardModal.Actions>
          </DashboardModal.Content>
        ) : (
          <DashboardModal.Content size="sm">
            <DashboardModal.ContextHeader
              description={<FormattedMessage {...tokenMessages.createDescription} />}
            >
              <FormattedMessage {...tokenMessages.createHeader} />
            </DashboardModal.ContextHeader>

            <DashboardModal.Body>
              <DashboardModal.Inset>
                <Input
                  autoFocus
                  data-test-id="token-name-input"
                  label={intl.formatMessage(tokenMessages.tokenNote)}
                  name="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  width="100%"
                />
              </DashboardModal.Inset>
            </DashboardModal.Body>

            <DashboardModal.Actions>
              <BackButton disabled={isSubmitting} onClick={handleClose} />
              <ConfirmButton
                data-test-id="submit"
                disabled={!name.trim() || isSubmitting}
                onClick={() => onCreate(name.trim())}
                transitionState={confirmButtonState}
              >
                <FormattedMessage {...buttonLabels.create} />
              </ConfirmButton>
            </DashboardModal.Actions>
          </DashboardModal.Content>
        )
      ) : null}
    </DashboardModal>
  );
};
