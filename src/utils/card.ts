import valid from "card-validator";
import type { CardBrand, CardPayload } from "../services/subscriptionEndpoints";

const SUPPORTED: Record<string, CardBrand> = {
  visa: "Visa",
  mastercard: "Mastercard",
  "american-express": "Amex",
};

export const BRAND_LABEL: Record<CardBrand, string> = {
  Visa: "Visa",
  Mastercard: "Mastercard",
  Amex: "American Express",
};

const DEFAULT_GAPS = [4, 8, 12];
const MAX_DIGITS = 19;
const MAX_HOLDER = 60;

export interface CardFields {
  number: string;
  holder: string;
  expiry: string;
  cvv: string;
}

export type CardErrors = Partial<Record<keyof CardFields, string>>;

export interface DetectedCard {
  brand: CardBrand | null;
  niceType: string | null;
  gaps: number[];
  maxLength: number;
  cvvSize: number;
}

export const EMPTY_CARD: CardFields = { number: "", holder: "", expiry: "", cvv: "" };

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

export function detectCard(number: string): DetectedCard {
  const { card } = valid.number(digitsOnly(number));
  if (!card) return { brand: null, niceType: null, gaps: DEFAULT_GAPS, maxLength: MAX_DIGITS, cvvSize: 3 };
  return {
    brand: SUPPORTED[card.type] ?? null,
    niceType: card.niceType,
    gaps: card.gaps,
    maxLength: Math.max(...card.lengths),
    cvvSize: card.code.size,
  };
}

export function formatCardNumber(digits: string, gaps: number[]): string {
  let out = "";
  for (let i = 0; i < digits.length; i++) {
    if (gaps.includes(i)) out += " ";
    out += digits[i];
  }
  return out;
}

export function formatExpiry(value: string): string {
  const digits = digitsOnly(value).slice(0, 4);
  if (digits.length < 3) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function parseExpiry(value: string): { month: number; year: number } | null {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return null;
  return { month: Number(match[1]), year: 2000 + Number(match[2]) };
}

export function validateCard(fields: CardFields): CardErrors {
  const errors: CardErrors = {};
  const digits = digitsOnly(fields.number);
  const number = valid.number(digits);
  const detected = detectCard(digits);

  if (digits.length === 0) errors.number = "Ingresá el número de la tarjeta.";
  else if (!number.isValid) errors.number = "El número de la tarjeta no es válido.";
  else if (detected.brand === null)
    errors.number = `${detected.niceType ?? "Esta tarjeta"} no está habilitada. Podés usar Visa, Mastercard o American Express.`;

  if (fields.holder.trim().length < 2) errors.holder = "Ingresá el nombre como figura en la tarjeta.";
  else if (fields.holder.trim().length > MAX_HOLDER) errors.holder = `Máximo ${MAX_HOLDER} caracteres.`;

  const expiry = parseExpiry(fields.expiry);
  if (!expiry) errors.expiry = "Ingresá el vencimiento como MM/AA.";
  else if (!valid.expirationDate(fields.expiry).isValid) errors.expiry = "La tarjeta está vencida o la fecha no es válida.";

  if (!valid.cvv(fields.cvv, detected.cvvSize).isValid)
    errors.cvv = `Ingresá los ${detected.cvvSize} dígitos del código de seguridad.`;

  return errors;
}

export function cardPayload(fields: CardFields): CardPayload | null {
  const digits = digitsOnly(fields.number);
  const { brand } = detectCard(digits);
  if (!brand || digits.length < 4) return null;
  return { cardBrand: brand, cardLast4: digits.slice(-4) };
}
