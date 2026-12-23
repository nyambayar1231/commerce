// Adapted from saleor-dashboard: src/extensions/components/AppActivateDialog/AppActivateDialog.tsx
// (BSD-3-Clause, Copyright (c) 2020-2021, Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Confirms activating one app; it can't be dismissed while the mutation runs.
import { FormattedMessage } from "react-intl";

import BackButton from "../../../components/BackButton";
import {
  ConfirmButton,
  type ConfirmButtonTransitionState,
} from "../../../components/ConfirmButton/ConfirmButton";
import { DashboardModal } from "../../../components/Modal";
import { buttonLabels, dialogMessages } from "../../messages";

interface AppActivateDialogProps {
  confirmButtonState: ConfirmButtonTransitionState;
  name: string | null;
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const AppActivateDialog = ({
  confirmButtonState,
  name,
  open,
  onClose,
  onConfirm,
}: AppActivateDialogProps) => {
  const isSubmitting = confirmButtonState === "loading";

  const handleClose = (): void => {
    if (isSubmitting) {
      return;
    }

    onClose();
  };

  return (
    <DashboardModal onChange={handleClose} open={open}>
      <DashboardModal.Content size="xs">
        <DashboardModal.Header
          subtitle={
            <span data-test-id="dialog-content">
              <FormattedMessage
                id={dialogMessages.activateNamedApp.id}
                defaultMessage={dialogMessages.activateNamedApp.defaultMessage}
                description={dialogMessages.activateNamedApp.description}
                values={{ name: <strong>{name ?? ""}</strong> }}
              />
            </span>
          }
        >
          <FormattedMessage {...dialogMessages.activateAppTitle} />
        </DashboardModal.Header>

        <DashboardModal.Actions>
          <BackButton disabled={isSubmitting} onClick={handleClose} />
          <ConfirmButton
            data-test-id="submit"
            disabled={isSubmitting}
            onClick={onConfirm}
            transitionState={confirmButtonState}
          >
            <FormattedMessage {...buttonLabels.activate} />
          </ConfirmButton>
        </DashboardModal.Actions>
      </DashboardModal.Content>
    </DashboardModal>
  );
};
