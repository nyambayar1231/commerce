// Adapted from saleor-dashboard: src/extensions/components/AppHeaderOptions.tsx (BSD-3-Clause,
// Copyright (c) 2020-2021, Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Saleor's custom-app action bar under the top navigation: activate or deactivate, and delete.
import { Box, Button } from "@saleor/macaw-ui";
import { Power, Trash2 } from "lucide-react";
import { FormattedMessage } from "react-intl";

import { iconSize, iconStrokeWidthBySize } from "../../../components/icons";
import { buttonMessages } from "../../../intl";
import { buttonLabels } from "../../messages";

interface AppHeaderOptionsProps {
  isActive: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
  onDelete: () => void;
}

export const AppHeaderOptions = ({
  isActive,
  onActivate,
  onDeactivate,
  onDelete,
}: AppHeaderOptionsProps) => (
  <Box paddingX={6} borderBottomStyle="solid" borderColor="default1" borderBottomWidth={1}>
    <Box display="flex" gap={1} paddingY={2}>
      <Button
        data-test-id="app-activate-button"
        type="button"
        variant="tertiary"
        onClick={isActive ? onDeactivate : onActivate}
        icon={<Power size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
      >
        {isActive ? (
          <FormattedMessage {...buttonLabels.deactivate} />
        ) : (
          <FormattedMessage {...buttonLabels.activate} />
        )}
      </Button>
      <Button
        data-test-id="app-delete-button"
        type="button"
        variant="tertiary"
        onClick={onDelete}
        icon={<Trash2 size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
      >
        <FormattedMessage {...buttonMessages.delete} />
      </Button>
    </Box>
  </Box>
);
