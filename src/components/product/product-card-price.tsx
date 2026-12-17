import { formatPrice } from "@/lib/format-price";

interface ProductCardPriceProps {
  price: string;
  variant?: "default" | "storefront";
}

export function ProductCardPrice({
  price,
  variant = "default",
}: ProductCardPriceProps) {
  if (variant === "storefront") {
    return (
      <span data-slot="product-card-price" className="flex flex-wrap items-baseline gap-x-1">
        <span className="text-base font-bold text-black">{formatPrice(price)}</span>
        <span className="text-xs text-gray-500">no Pix</span>
      </span>
    );
  }

  return (
    <span
      data-slot="product-card-price"
      className="text-sm text-muted-foreground"
    >
      {formatPrice(price)}
    </span>
  );
}
