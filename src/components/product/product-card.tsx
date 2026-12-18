"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useAddToCart } from "@/features/cart/hooks/use-add-to-cart";
import { getMainImage } from "@/types/catalog";
import type { Product } from "@/types/catalog";
import { ProductCardImage } from "./product-card-image";
import { ProductCardInfo } from "./product-card-info";
import { ProductCardPrice } from "./product-card-price";

interface ProductCardProps {
  product: Product;
  variant?: "default" | "storefront";
}

export function ProductCard({ product, variant = "default" }: ProductCardProps) {
  const router = useRouter();
  const { isAuthenticated, accessToken } = useAuth();
  const { mutate: addToCart, isPending } = useAddToCart();

  const isOutOfStock = product.stock <= 0;
  const requiresSizeSelection = product.sizes.length > 0;
  const mainImage = getMainImage(product);

  function handleAddToCart() {
    if (!isAuthenticated) {
      // Regra de negócio: só é possível adicionar ao carrinho estando logado
      router.push(`/login?redirect=/produto/${product.id}`);
      return;
    }

    if (isOutOfStock) return;

    if (requiresSizeSelection) {
      // Produto tem tamanhos — a seleção precisa acontecer na página de detalhe,
      // não dá pra "adicionar rápido" pelo card sem essa escolha
      router.push(`/produto/${product.id}`);
      return;
    }

    addToCart({ productId: product.id, accessToken: accessToken! }, {
      onSuccess: ({ productAlreadyInCart }) => toast.success(
        productAlreadyInCart
          ? "Quantidade do produto atualizada no carrinho!"
          : "Produto adicionado ao carrinho com sucesso!",
        { duration: 5000 },
      ),
      onError: (error) => toast.error(error.message || "Não foi possível adicionar o produto ao carrinho.", { duration: 5000 }),
    });
  }

  if (variant === "storefront") {
    return (
      <article
        data-slot="product-card"
        className="group min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white"
      >
        <Link href={`/produto/${product.id}`} aria-label={`Ver ${product.name}`}>
          <ProductCardImage
            imageUrl={mainImage}
            productName={product.name}
            isOutOfStock={isOutOfStock}
            variant="storefront"
          />
        </Link>
        <div className="space-y-1.5 p-3">
          <Link href={`/produto/${product.id}`} className="block">
            <span className="line-clamp-2 text-sm font-medium leading-tight text-gray-900">
              {product.name}
            </span>
          </Link>
          <ProductCardPrice price={product.price} variant="storefront" />
        </div>
      </article>
    );
  }

  return (
    <article
      data-slot="product-card"
      className="group flex flex-col gap-3"
    >
      <Link href={`/produto/${product.id}`} aria-label={`Ver ${product.name}`}><ProductCardImage
        imageUrl={mainImage}
        productName={product.name}
        isOutOfStock={isOutOfStock}
      /></Link>

      <div className="flex items-start justify-between gap-2">
        <Link href={`/produto/${product.id}`} className="min-w-0"><ProductCardInfo
          productName={product.name}
          storeName={product.store?.name ?? ""}
        /></Link>

        <button
          type="button"
          aria-label={
            !isAuthenticated
              ? "Entrar para adicionar ao carrinho"
              : requiresSizeSelection
                ? "Escolher tamanho"
                : "Adicionar ao carrinho"
          }
          onClick={handleAddToCart}
          disabled={isOutOfStock || isPending}
          data-disabled={isOutOfStock || isPending ? "" : undefined}
          className="mt-0.5 shrink-0 text-muted-foreground transition-colors hover:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-30"
        >
          <ShoppingBag className="size-4" />
        </button>
      </div>

      <ProductCardPrice price={product.price} />
    </article>
  );
}
