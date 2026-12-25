"use client";

import { useTranslations } from "next-intl";
import type {
  AccountErrorKey,
  AddressField,
  AddressView,
  CountryOption,
} from "@/lib/account/types";
import { FormField, inputClassName } from "./form-field";

export type FieldErrors = Partial<Record<AddressField, AccountErrorKey>>;

type SubmittedValues = Partial<Record<AddressField, string>>;

function defaultCountry(countries: CountryOption[]): string {
  if (countries.some((country) => country.code === "MN")) return "MN";
  return countries[0]?.code ?? "MN";
}

function fieldValue(
  field: Exclude<AddressField, "country">,
  address: AddressView | undefined,
  submitted: SubmittedValues | undefined,
): string {
  const submittedValue = submitted?.[field];
  if (submittedValue !== undefined) return submittedValue;
  return address?.[field] ?? "";
}

/** The address inputs in Mongolian address order (aimag/capital down to bag/khoroo). */
export function AddressFields({
  countries,
  address,
  submitted,
  errors,
}: {
  countries: CountryOption[];
  address?: AddressView;
  submitted?: SubmittedValues;
  errors: FieldErrors;
}) {
  const t = useTranslations("address.fields");
  const countryValue =
    submitted?.country !== undefined
      ? submitted.country
      : (address?.countryCode ?? defaultCountry(countries));

  const textField = (
    name: Exclude<AddressField, "country" | "companyName">,
    autoComplete: string,
    extra?: { type?: string },
  ) => (
    <FormField
      name={name}
      label={t(name)}
      autoComplete={autoComplete}
      defaultValue={fieldValue(name, address, submitted)}
      error={errors[name]}
      {...extra}
    />
  );

  return (
    <div className="space-y-4">
      {address ? (
        <input
          type="hidden"
          name="companyName"
          value={fieldValue("companyName", address, submitted)}
        />
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        {textField("firstName", "given-name")}
        {textField("lastName", "family-name")}
      </div>

      <FormField name="country" label={t("country")} error={errors.country}>
        {({ id, describedBy, invalid }) => (
          <select
            id={id}
            name="country"
            autoComplete="country"
            defaultValue={countryValue}
            aria-invalid={invalid ? true : undefined}
            aria-describedby={describedBy}
            className={inputClassName}
          >
            {countries.map((country) => (
              <option key={country.code} value={country.code}>
                {country.name}
              </option>
            ))}
          </select>
        )}
      </FormField>

      {textField("countryArea", "address-level1")}

      <div className="grid gap-4 sm:grid-cols-2">
        {textField("city", "address-level2")}
        {textField("cityArea", "address-level3")}
      </div>

      {textField("streetAddress1", "address-line1")}
      {textField("streetAddress2", "address-line2")}

      <div className="grid gap-4 sm:grid-cols-2">
        {textField("postalCode", "postal-code")}
        {textField("phone", "tel", { type: "tel" })}
      </div>
    </div>
  );
}
