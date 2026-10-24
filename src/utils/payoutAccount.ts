import type { FormValues } from "../hooks/useFormModal";

const ACCOUNT_LENGTH = 22;
const TAX_ID_LENGTH = 11;
const BRANCH_WEIGHTS = [7, 1, 3, 9, 7, 1, 3];
const ACCOUNT_WEIGHTS = [3, 9, 7, 1, 3, 9, 7, 1, 3, 9, 7, 1, 3];
const TAX_ID_WEIGHTS = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
const ALIAS = /^[A-Za-z0-9.-]{6,20}$/;

export const digitsOnly = (value: unknown) => String(value ?? "").replace(/\D/g, "");

const checkDigit = (digits: string, weights: number[]) => {
  const sum = [...digits].reduce((acc, d, i) => acc + Number(d) * weights[i], 0);
  return (10 - (sum % 10)) % 10;
};

export function isValidAccountNumber(value: string): boolean {
  if (!/^\d{22}$/.test(value)) return false;
  return (
    checkDigit(value.slice(0, 7), BRANCH_WEIGHTS) === Number(value[7]) &&
    checkDigit(value.slice(8, 21), ACCOUNT_WEIGHTS) === Number(value[21])
  );
}

export function isValidTaxId(value: string): boolean {
  if (!/^\d{11}$/.test(value)) return false;
  const sum = [...value.slice(0, 10)].reduce((acc, d, i) => acc + Number(d) * TAX_ID_WEIGHTS[i], 0);
  const check = 11 - (sum % 11);
  if (check === 10) return false;
  return (check === 11 ? 0 : check) === Number(value[10]);
}

export const formatTaxId = (value: string) =>
  value.length === TAX_ID_LENGTH ? `${value.slice(0, 2)}-${value.slice(2, 10)}-${value.slice(10)}` : value;

export function validatePayoutAccount(values: FormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  const account = digitsOnly(values.accountNumber);
  const taxId = digitsOnly(values.holderTaxId);
  const alias = String(values.alias ?? "").trim();
  const holder = String(values.holderName ?? "").trim();

  if (account.length !== ACCOUNT_LENGTH) errors.accountNumber = `Tiene que tener ${ACCOUNT_LENGTH} dígitos`;
  else if (!isValidAccountNumber(account)) errors.accountNumber = "El número no es válido. Revisá los dígitos";
  if (alias && !ALIAS.test(alias)) errors.alias = "Entre 6 y 20 caracteres: letras, números, punto o guion";
  if (holder.length < 2) errors.holderName = "Ingresá el nombre del titular";
  if (taxId.length !== TAX_ID_LENGTH) errors.holderTaxId = `Tiene que tener ${TAX_ID_LENGTH} dígitos`;
  else if (!isValidTaxId(taxId)) errors.holderTaxId = "El CUIT no es válido. Revisá los dígitos";
  if (!String(values.currentPassword ?? "")) errors.currentPassword = "Ingresá tu contraseña para confirmar";

  return errors;
}
