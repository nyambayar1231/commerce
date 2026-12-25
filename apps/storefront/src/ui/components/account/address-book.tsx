import { useTranslations } from "next-intl";
import type { AddressAction, AddressBookView, SimpleAction } from "@/lib/account/types";
import { AddressCard } from "@/ui/components/address/address-card";
import { AddressDialog } from "@/ui/components/address/address-dialog";
import { SetDefaultButton } from "./set-default-button";

export function AddressBook({
  book,
  saveAction,
  deleteAction,
  setDefaultAction,
}: {
  book: AddressBookView;
  saveAction: AddressAction;
  deleteAction: SimpleAction;
  setDefaultAction: SimpleAction;
}) {
  const t = useTranslations("address.book");
  const addDialog = <AddressDialog countries={book.countries} saveAction={saveAction} />;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-h1">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        {book.addresses.length > 0 ? addDialog : null}
      </div>

      {book.addresses.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center">
          <p className="text-muted-foreground">{t("empty")}</p>
          <div className="mt-4 flex justify-center">{addDialog}</div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {book.addresses.map((address) => {
            const needsShipping = !address.isDefaultShipping;
            const needsBilling = !address.isDefaultBilling;
            return (
              <AddressCard
                key={address.id}
                address={address}
                actions={
                  <AddressDialog
                    address={address}
                    countries={book.countries}
                    saveAction={saveAction}
                    deleteAction={deleteAction}
                  />
                }
                footer={
                  needsShipping || needsBilling ? (
                    <>
                      {needsShipping ? (
                        <SetDefaultButton
                          addressId={address.id}
                          type="SHIPPING"
                          action={setDefaultAction}
                        />
                      ) : null}
                      {needsBilling ? (
                        <SetDefaultButton
                          addressId={address.id}
                          type="BILLING"
                          action={setDefaultAction}
                        />
                      ) : null}
                    </>
                  ) : undefined
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
