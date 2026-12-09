// Adapted from saleor-dashboard: src/extensions/components/AppDeleteDialog/AppDeleteDialog.tsx
// (BSD-3-Clause, Copyright (c) 2020-2021, Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Saleor's confirm-and-delete dialog for a custom app, in its "CUSTOM" variant (the manifest-app
// warnings are left out).
import { Box, Text } from "@saleor/macaw-ui";
import { FormattedMessage, useIntl } from "react-intl";

import BackButton from "../../../components/BackButton";
import {
  ConfirmButton,
  type ConfirmButtonTransitionState,
} from "../../../components/ConfirmButton/ConfirmButton";
import { DashboardModal } from "../../../components/Modal";
import { buttonMessages } from "../../../intl";
import { dialogMessages } from "../../messages";

interface AppDeleteDialogProps {
  confirmButtonState: ConfirmButtonTransitionState;
  name: string | null;
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const AppDeleteDialog = ({
  confirmButtonState,
  name,
  open,
  onClose,
  onConfirm,
}: AppDeleteDialogProps) => {
  const intl = useIntl();
  const isSubmitting = confirmButtonState === "loading";

  const handleClose = (): void => {
    if (isSubmitting) {
      return;
    }

    onClose();
  };

  return (
    <DashboardModal onChange={handleClose} open={open}>
      <DashboardModal.Content size="sm">
        <DashboardModal.ContextHeader>
          <FormattedMessage {...dialogMessages.deleteAppTitle} />
        </DashboardModal.ContextHeader>

        <DashboardModal.Body fill>
          <DashboardModal.Inset>
            <Box data-test-id="dialog-content">
              <Box
                backgroundColor="warning1"
                padding={2}
                borderRadius={2}
                marginBottom={4}
                borderWidth={1}
                borderColor="warning1"
                borderStyle="solid"
              >
                <Text size={2} color="warning1">
                  {intl.formatMessage(dialogMessages.deleteAppWarning)}
                </Text>
              </Box>
              {name ? (
                <FormattedMessage
                  id={dialogMessages.deleteLocalNamedApp.id}
                  defaultMessage={dialogMessages.deleteLocalNamedApp.defaultMessage}
                  description={dialogMessages.deleteLocalNamedApp.description}
                  values={{ name: <strong>{name}</strong> }}
                />
              ) : (
                <FormattedMessage {...dialogMessages.deleteLocalApp} />
              )}{" "}
              <FormattedMessage {...dialogMessages.deleteAppQuestion} />
            </Box>
          </DashboardModal.Inset>
        </DashboardModal.Body>

        <DashboardModal.Actions>
          <BackButton disabled={isSubmitting} onClick={handleClose} />
          <ConfirmButton
            data-test-id="submit"
            disabled={isSubmitting}
            onClick={onConfirm}
            transitionState={confirmButtonState}
            variant="error"
          >
            <FormattedMessage {...buttonMessages.delete} />
          </ConfirmButton>
        </DashboardModal.Actions>
      </DashboardModal.Content>
    </DashboardModal>
  );
};
