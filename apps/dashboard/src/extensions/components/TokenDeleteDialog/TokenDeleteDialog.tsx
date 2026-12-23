// Adapted from saleor-dashboard:
// src/extensions/views/EditCustomExtension/components/TokenDeleteDialog/TokenDeleteDialog.tsx
// (BSD-3-Clause, Copyright (c) 2020-2021, Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Confirms deleting one token; it can't be dismissed while the mutation runs.
import { FormattedMessage } from "react-intl";

import BackButton from "../../../components/BackButton";
import {
  ConfirmButton,
  type ConfirmButtonTransitionState,
} from "../../../components/ConfirmButton/ConfirmButton";
import { DashboardModal } from "../../../components/Modal";
import { buttonMessages } from "../../../intl";
import { dialogMessages } from "../../messages";

interface TokenDeleteDialogProps {
  confirmButtonState: ConfirmButtonTransitionState;
  name: string;
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const TokenDeleteDialog = ({
  confirmButtonState,
  name,
  open,
  onClose,
  onConfirm,
}: TokenDeleteDialogProps) => {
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
            <FormattedMessage
              id={dialogMessages.deleteTokenQuestion.id}
              defaultMessage={dialogMessages.deleteTokenQuestion.defaultMessage}
              description={dialogMessages.deleteTokenQuestion.description}
              values={{ token: <strong>{name}</strong> }}
            />
          }
        >
          <FormattedMessage {...dialogMessages.deleteTokenTitle} />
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
            <FormattedMessage {...buttonMessages.delete} />
          </ConfirmButton>
        </DashboardModal.Actions>
      </DashboardModal.Content>
    </DashboardModal>
  );
};
