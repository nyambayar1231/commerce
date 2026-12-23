// Adapted from saleor-dashboard:
// src/extensions/views/EditCustomExtension/components/TokenCreateDialog/useClipboardCopy.ts
// (BSD-3-Clause, Copyright (c) 2020-2021, Saleor Commerce)
// See THIRD_PARTY_LICENSES.md
// Copies text and turns the button into its success/error state for a moment; reports a failed
// copy. The clipboard API is missing outside a secure browser context, so it's checked first.
import { useEffect, useRef, useState } from "react";
import { useIntl } from "react-intl";

import type { ConfirmButtonTransitionState } from "../../../components/ConfirmButton/ConfirmButton";
import { useNotifier } from "../../../hooks/useNotifier/useNotifier";
import { tokenMessages } from "../../messages";

const BUTTON_INDICATOR_TIMEOUT = 2000;

export const useClipboardCopy = () => {
  const intl = useIntl();
  const notify = useNotifier();
  const [copyState, setCopyState] = useState<ConfirmButtonTransitionState>("default");
  const timeoutRef = useRef<number>();

  useEffect(
    () => () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    },
    [],
  );

  const copyToClipboard = (text: string) => {
    const clipboard = navigator.clipboard;

    if (!clipboard) {
      setCopyState("error");
      notify({ status: "error", text: intl.formatMessage(tokenMessages.copyFailed) });
      return;
    }

    clipboard.writeText(text).then(
      () => {
        setCopyState("success");
        timeoutRef.current = window.setTimeout(
          () => setCopyState("default"),
          BUTTON_INDICATOR_TIMEOUT,
        );
      },
      () => {
        setCopyState("error");
        notify({ status: "error", text: intl.formatMessage(tokenMessages.copyFailed) });
      },
    );
  };

  return { copyToClipboard, copyState };
};
