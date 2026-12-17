import type { Product } from "@/types/catalog";
import { ProductCard } from "@/components/product/product-card";

interface ProductGridProps {
  products: Product[];
  isLoading: boolean;
  isError: boolean;
  searchTerm?: string;
  onRetry: () => void;
  onClearFilters: () => void;
  emptyMessage?: string;
  showClearFilters?: boolean;
  variant?: "default" | "storefront";
  storefrontLayout?: boolean;
}

export function ProductGrid({
  products,
  isLoading,
  isError,
  searchTerm,
  onRetry,
  onClearFilters,
  emptyMessage,
  showClearFilters = true,
  variant = "default",
  storefrontLayout = false,
}: ProductGridProps) {
  const storefrontGrid = variant === "storefront" || storefrontLayout;
  if (isError) {
    return (
      <div
        data-slot="product-grid-error"
        className="flex flex-col items-center gap-3 py-24 text-center"
      >
        <p className="text-sm text-muted-foreground">
          Não foi possível carregar os produtos.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="text-sm font-medium underline underline-offset-4"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div
        data-slot="product-grid-skeleton"
        className={variant === "storefront"
          ? "grid grid-cols-2 gap-3 px-3 py-4 md:grid-cols-2 md:gap-5 md:px-0 md:py-0 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4"
          : storefrontGrid
            ? "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            : "grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4"}
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className={variant === "storefront" ? "overflow-hidden rounded-xl border border-gray-200" : "flex flex-col gap-3"}>
            <div className={`${variant === "storefront" ? "aspect-square" : "aspect-[3/4]"} w-full animate-pulse bg-muted`} />
            <div className={variant === "storefront" ? "space-y-2 p-3" : "flex flex-col gap-3"}>
              <div className="h-3 w-3/4 animate-pulse bg-muted" />
              <div className="h-3 w-1/3 animate-pulse bg-muted" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div
        data-slot="product-grid-empty"
        className="flex flex-col items-center gap-3 py-24 text-center"
      >
        <p className="text-sm text-muted-foreground">
          {emptyMessage ?? (searchTerm
            ? `Nenhum produto encontrado para "${searchTerm}".`
            : "Nenhum produto encontrado.")}
        </p>
        {showClearFilters && <button
          type="button"
          onClick={onClearFilters}
          className="text-sm font-medium underline underline-offset-4"
        >
          Limpar filtros
        </button>}
      </div>
    );
  }

  return (
    <div
      data-slot="product-grid"
      className={variant === "storefront"
        ? "grid grid-cols-2 gap-3 px-3 py-4 md:grid-cols-2 md:gap-5 md:px-0 md:py-0 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4"
        : storefrontGrid
          ? "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          : "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4"}
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} variant={variant} />
      ))}
    </div>
  );
}
