// Adapted from saleor-dashboard: src/products/components/ProductDoctor/AvailabilityCard.tsx
// (BSD-3-Clause, Copyright (c) 2020-2021, Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// The product page's sales-channels card: two independent switches, the online store (the old
// publication flag) and the wholesale store (offline staff orders). Saleor's per-channel card is
// reduced to our two fixed channels; no channel list, Manage button, scheduling or diagnostics.
import { Box, Text, Toggle } from "@saleor/macaw-ui";
import { Eye, EyeOff, Info, Store } from "lucide-react";
import { defineMessage, defineMessages, type IntlShape, useIntl } from "react-intl";

import { DetailSettingsCard } from "../../../components/DetailSettingsCard/DetailSettingsCard";
import { iconSize, iconStrokeWidthBySize } from "../../../components/icons";
import { getFormErrors, getProductErrorMessage } from "../../../utils/errors";
import type { AvailabilityError } from "../ProductAvailabilityCard/ProductAvailabilityCard";

const sinceDateMessage = defineMessage<{ date: string }>({
  id: "qKiqXs",
  defaultMessage: "since {date}",
  description: "Date suffix for toggle controls",
});

const messages = defineMessages({
  title: {
    id: "channels.title",
    defaultMessage: "Sales channels",
    description: "Sales channels card title",
  },
  onlineStore: {
    id: "channels.onlineStore",
    defaultMessage: "Online store",
    description: "Label for online store toggle",
  },
  wholesaleStore: {
    id: "channels.wholesaleStore",
    defaultMessage: "Wholesale store",
    description: "Label for wholesale store toggle",
  },
  visibleNow: {
    id: "fxbjge",
    defaultMessage: "Visible now",
    description: "Status when product is currently visible on storefront",
  },
  hiddenOnlineNote: {
    id: "channels.hiddenOnlineNote",
    defaultMessage: "Customers can't see this product on the website.",
    description: "Info box note when the product is hidden from the online store",
  },
  notSoldAnywhere: {
    id: "channels.notSoldAnywhere",
    defaultMessage: "Not sold anywhere.",
    description: "Info box note when the product is in neither sales channel",
  },
});

interface ProductChannelsCardProps {
  isPublished: boolean;
  isWholesale: boolean;
  publishedAt: unknown;
  disabled: boolean;
  errors: AvailabilityError[];
  onChangeIsPublished: (isPublished: boolean) => void;
  onChangeIsWholesale: (isWholesale: boolean) => void;
}

const formatPublishedAt = (intl: IntlShape, publishedAt: unknown): string | null => {
  const date = typeof publishedAt === "string" ? new Date(publishedAt) : null;

  if (!date || Number.isNaN(date.getTime())) {
    return null;
  }

  return intl.formatDate(date, { dateStyle: "medium" });
};

const Note = ({ message }: { message: string }) => (
  <Box marginLeft={8} display="flex" alignItems="flex-start" gap={2}>
    <Box color="default2" display="flex" paddingTop={0.5} aria-hidden>
      <Info size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />
    </Box>
    <Text size={2} color="default2">
      {message}
    </Text>
  </Box>
);

export const ProductChannelsCard = ({
  isPublished,
  isWholesale,
  publishedAt,
  disabled,
  errors,
  onChangeIsPublished,
  onChangeIsWholesale,
}: ProductChannelsCardProps) => {
  const intl = useIntl();
  const formErrors = getFormErrors(["isPublished", "isWholesale"], errors);
  const publishedSince = isPublished ? formatPublishedAt(intl, publishedAt) : null;

  return (
    <DetailSettingsCard title={intl.formatMessage(messages.title)} data-test-id="availability-card">
      <Box display="flex" flexDirection="column" gap={3}>
        <Box display="flex" alignItems="center" gap={3}>
          <Box display="flex" alignItems="center" color={isPublished ? "success1" : "default2"}>
            {isPublished ? (
              <Eye size={18} strokeWidth={2} aria-hidden />
            ) : (
              <EyeOff size={18} strokeWidth={1.5} aria-hidden />
            )}
          </Box>
          <Text size={2} fontWeight="medium" __flex="1">
            {intl.formatMessage(messages.onlineStore)}
          </Text>
          <Toggle
            data-test-id="published-toggle"
            pressed={isPublished}
            onPressedChange={onChangeIsPublished}
            disabled={disabled}
            aria-label={intl.formatMessage(messages.onlineStore)}
          />
        </Box>

        {isPublished ? (
          <Box marginLeft={8}>
            <Text size={2} color="default2">
              {publishedSince
                ? intl.formatMessage(sinceDateMessage, { date: publishedSince })
                : intl.formatMessage(messages.visibleNow)}
            </Text>
          </Box>
        ) : isWholesale ? (
          <Note message={intl.formatMessage(messages.hiddenOnlineNote)} />
        ) : null}

        <Box display="flex" alignItems="center" gap={3}>
          <Box display="flex" alignItems="center" color={isWholesale ? "success1" : "default2"}>
            <Store size={18} strokeWidth={isWholesale ? 2 : 1.5} aria-hidden />
          </Box>
          <Text size={2} fontWeight="medium" __flex="1">
            {intl.formatMessage(messages.wholesaleStore)}
          </Text>
          <Toggle
            data-test-id="wholesale-toggle"
            pressed={isWholesale}
            onPressedChange={onChangeIsWholesale}
            disabled={disabled}
            aria-label={intl.formatMessage(messages.wholesaleStore)}
          />
        </Box>

        {!isPublished && !isWholesale ? (
          <Note message={intl.formatMessage(messages.notSoldAnywhere)} />
        ) : null}

        {formErrors.isPublished ? (
          <Box marginLeft={8}>
            <Text size={2} color="critical1" data-test-id="availability-error">
              {getProductErrorMessage(formErrors.isPublished, intl)}
            </Text>
          </Box>
        ) : null}
        {formErrors.isWholesale ? (
          <Box marginLeft={8}>
            <Text size={2} color="critical1" data-test-id="wholesale-error">
              {getProductErrorMessage(formErrors.isWholesale, intl)}
            </Text>
          </Box>
        ) : null}
      </Box>
    </DetailSettingsCard>
  );
};
