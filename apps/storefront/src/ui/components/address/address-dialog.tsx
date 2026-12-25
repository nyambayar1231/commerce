"use client";

import { Pencil, Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useCallback, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type {
  AddressAction,
  AddressView,
  CountryOption,
  SimpleAction,
  SimpleActionState,
} from "@/lib/account/types";
import { AddressForm } from "./address-form";
import { FormMessage } from "./form-field";

const idleDelete: SimpleActionState = { status: "idle" };

function DeleteSection({
  addressId,
  deleteAction,
  onDone,
}: {
  addressId: string;
  deleteAction: SimpleAction;
  onDone: () => void;
}) {
  const t = useTranslations("address.book");
  const [state, formAction, pending] = useActionState(deleteAction, idleDelete);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (state.status === "success") onDone();
  }, [state, onDone]);

  return (
    <div className="mt-6 border-t border-border pt-4">
      <FormMessage message={state.status === "error" ? state.message : undefined} />
      {confirming ? (
        <form action={formAction} className="flex flex-wrap items-center gap-3">
          <input type="hidden" name="id" value={addressId} />
          <p className="text-sm font-medium">{t("deleteConfirm")}</p>
          <Button type="submit" variant="destructive" disabled={pending}>
            {pending ? t("deleting") : t("deleteYes")}
          </Button>
          <Button type="button" variant="ghost" onClick={() => setConfirming(false)}>
            {t("cancel")}
          </Button>
        </form>
      ) : (
        <Button type="button" variant="ghost" onClick={() => setConfirming(true)}>
          {t("delete")}
        </Button>
      )}
    </div>
  );
}

/** Add or edit an address in a native modal dialog; edit mode can also delete it. */
export function AddressDialog({
  address,
  countries,
  saveAction,
  deleteAction,
}: {
  address?: AddressView;
  countries: CountryOption[];
  saveAction: AddressAction;
  deleteAction?: SimpleAction;
}) {
  const t = useTranslations("address.book");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [open, setOpen] = useState(false);

  const show = () => {
    setOpen(true);
    dialogRef.current?.showModal();
  };
  const close = useCallback(() => {
    dialogRef.current?.close();
  }, []);

  const name = address ? `${address.firstName} ${address.lastName}`.trim() : "";

  return (
    <>
      {address ? (
        <Button type="button" variant="ghost" onClick={show} aria-label={t("editAria", { name })}>
          <Pencil className="size-3.5" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">{t("edit")}</span>
        </Button>
      ) : (
        <Button type="button" variant="outline" onClick={show}>
          <Plus aria-hidden="true" />
          {t("add")}
        </Button>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        className="m-auto w-[calc(100%_-_2rem)] max-w-lg rounded-lg border border-border bg-background p-0 backdrop:bg-foreground/50"
      >
        <div className="max-h-[85dvh] overflow-y-auto p-6">
          {open ? (
            <>
              <div className="mb-6 flex items-center justify-between gap-4">
                <h2 id={titleId} className="text-lg font-semibold">
                  {address ? t("editTitle") : t("addTitle")}
                </h2>
                <button
                  type="button"
                  onClick={close}
                  aria-label={t("close")}
                  className="flex size-11 shrink-0 items-center justify-center rounded-button text-foreground transition-colors hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>

              <AddressForm
                action={saveAction}
                countries={countries}
                address={address}
                onDone={close}
                onCancel={close}
              />

              {address && deleteAction ? (
                <DeleteSection addressId={address.id} deleteAction={deleteAction} onDone={close} />
              ) : null}
            </>
          ) : null}
        </div>
      </dialog>
    </>
  );
}
