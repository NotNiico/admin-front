import type { ComponentType, SVGProps } from "react";
import { AmericanExpressFlatRoundedIcon } from "react-svg-credit-card-payment-icons/americanexpress";
import { MastercardFlatRoundedIcon } from "react-svg-credit-card-payment-icons/mastercard";
import { VisaFlatRoundedIcon } from "react-svg-credit-card-payment-icons/visa";
import type { CardBrand } from "../services/subscriptionEndpoints";
import { BRAND_LABEL } from "../utils/card";

type Logo = ComponentType<SVGProps<SVGSVGElement> & { width?: number | string }>;

const LOGOS: Record<CardBrand, Logo> = {
  Visa: VisaFlatRoundedIcon,
  Mastercard: MastercardFlatRoundedIcon,
  Amex: AmericanExpressFlatRoundedIcon,
};

export default function CardBrandLogo({ brand, width = 40 }: { brand: CardBrand; width?: number }) {
  const Logo = LOGOS[brand];
  return <Logo width={width} role="img" aria-label={BRAND_LABEL[brand]} />;
}
