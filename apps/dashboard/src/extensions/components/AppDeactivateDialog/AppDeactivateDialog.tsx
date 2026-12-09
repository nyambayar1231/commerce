// Adapted from saleor-dashboard: src/extensions/components/AppDeactivateDialog/AppDeactivateDialog.tsx
// (BSD-3-Clause, Copyright (c) 2020-2021, Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Confirms deactivating one app. Custom extensions are ours, so Saleor's billing note for
// third-party apps is left out.
import { FormattedMessage } from "react-intl";

import BackButton from "../../../components/BackButton";
import {
  ConfirmButton,
  type ConfirmButtonTransitionState,
} from "../../../components/ConfirmButton/ConfirmButton";
import { DashboardModal } from "../../../components/Modal";
import { buttonLabels, dialogMessages } from "../../messages";

interface AppDeactivateDialogProps {
  confirmButtonState: ConfirmButtonTransitionState;
  name: string | null;
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const AppDeactivateDialog = ({
  confirmButtonState,
  name,
  open,
  onClose,
  onConfirm,
}: AppDeactivateDialogProps) => {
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
                id={dialogMessages.deactivateNamedApp.id}
                defaultMessage={dialogMessages.deactivateNamedApp.defaultMessage}
                description={dialogMessages.deactivateNamedApp.description}
                values={{ name: <strong>{name ?? ""}</strong> }}
              />
            </span>
          }
        >
          <FormattedMessage {...dialogMessages.deactivateAppTitle} />
        </DashboardModal.Header>

        <DashboardModal.Actions>
          <BackButton disabled={isSubmitting} onClick={handleClose} />
          <ConfirmButton
            data-test-id="submit"
            disabled={isSubmitting}
            onClick={onConfirm}
            transitionState={confirmButtonState}
            variant="error"
          >
            <FormattedMessage {...buttonLabels.deactivate} />
          </ConfirmButton>
        </DashboardModal.Actions>
      </DashboardModal.Content>
    </DashboardModal>
  );
};
