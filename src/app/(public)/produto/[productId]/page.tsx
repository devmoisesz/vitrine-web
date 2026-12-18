"use client";

import Link from "next/link";
import { Suspense, use } from "react";
import { useSearchParams } from "next/navigation";
import { productSelectionHref, readProductSelection } from "@/lib/product-selection";

import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { ProductGallery } from "@/components/product/product-gallery";
import { QuantitySelector } from "@/components/product/quantity-selector";
import { SizeSelector } from "@/components/product/size-selector";
import { StoreProductHeader } from "@/components/product/store-product-header";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { useProductDetail } from "@/features/catalog/hooks/use-product-detail";
import { formatBRL } from "@/lib/format";
import { ShareActions } from "@/components/share/share-actions";
import { buildPublicPageUrl } from "@/lib/public-page-url";
import { toast } from "sonner";

function ProductSkeleton() {
  return <div className="grid gap-10 md:grid-cols-2"><div className="aspect-[3/4] animate-pulse bg-muted" /><div className="space-y-5"><div className="h-10 w-3/4 animate-pulse bg-muted" /><div className="h-5 w-1/3 animate-pulse bg-muted" /><div className="h-24 animate-pulse bg-muted" /></div></div>;
}

export default function ProductPage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = use(params);
  return <Suspense fallback={<ProductSkeleton />}><ProductContent key={productId} productId={productId} /></Suspense>;
}

function ProductContent({ productId }: { productId: string }) {
  const { data, isLoading, isError, error, refetch } = useProductDetail(productId);
  const params = useSearchParams();
  const { size, quantity } = readProductSelection(params, data?.product.sizes ?? [], data?.product.stock ?? 0);
  function select(nextSize: string | null, nextQuantity: number) {
    // Keep selections synchronous: a server navigation can discard rapid successive clicks.
    window.history.replaceState(null, "", productSelectionHref(productId, window.location.search, nextSize, nextQuantity, window.location.hash));
  }
  return (
    <div className="min-h-screen bg-background"><Header storeSlug={data?.product.store.slug} storeName={data?.product.store.name} />{!isLoading && !isError && data && <StoreProductHeader store={data.product.store} />}<main id="conteudo" className="mx-auto max-w-6xl px-4 pt-4 pb-8 md:px-8 md:pt-4 md:pb-12">
      {isLoading ? <ProductSkeleton /> : isError || !data ? (
        <div className="border border-dashed border-border p-10 text-center">
          <h1 className="font-display text-2xl font-semibold">{(error as { status?: number } | null)?.status === 404 ? "Produto não encontrado" : "Não foi possível carregar este produto"}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{(error as { status?: number } | null)?.status === 404 ? "Este produto pode não estar mais disponível." : "Verifique sua conexão e tente novamente."}</p>
          {(error as { status?: number } | null)?.status === 404 ? <Link href="/lojas" className="mt-6 inline-block bg-foreground px-5 py-2 text-sm text-background">Explorar lojas</Link> : <Button className="mt-6" onClick={() => void refetch()}>Tentar novamente</Button>}
        </div>
      ) : (
        <div className="grid gap-10 md:grid-cols-2"><ProductGallery key={data.product.id} images={data.images} productName={data.product.name} /><section className="md:translate-x-4">
          <Link href={`/loja/${data.product.store.slug}`} className="text-sm text-muted-foreground underline underline-offset-4">{data.product.store.name}</Link>
          <h1 className="mt-2 font-display text-3xl font-semibold md:text-4xl">{data.product.name}</h1>
          <div className="mt-3">
            <ShareActions
              type="produto"
              url={buildPublicPageUrl(`/produto/${encodeURIComponent(data.product.id)}`)}
              message={`Confira este produto: ${data.product.name} na Vitrine Web.`}
            />
          </div>
          <p className="mt-4 text-xl font-medium">{formatBRL(data.product.price)}</p>
          {data.product.stock <= 0 && <span className="mt-5 inline-block bg-foreground px-3 py-1 text-xs uppercase tracking-wider text-background">Indisponível</span>}
          <SizeSelector sizes={data.product.sizes} value={size} onChange={value => select(value, quantity)} />
          <QuantitySelector value={quantity} max={Math.max(1, data.product.stock)} onChange={value => select(size, value)} />
          <AddToCartButton
            productId={data.product.id}
            quantity={quantity}
            size={size}
            requiresSize={data.product.sizes.length > 0}
            outOfStock={data.product.stock <= 0}
            onSuccess={(productAlreadyInCart) => toast.success(
              productAlreadyInCart
                ? "Quantidade do produto atualizada no carrinho!"
                : "Produto adicionado ao carrinho com sucesso!",
              { duration: 5000 },
            )}
            onError={(message) => toast.error(message, { duration: 5000 })}
          />
          <p className="mt-4 text-sm text-muted-foreground">O carrinho reúne produtos desta loja. O pedido é preparado para envio pelo WhatsApp; pagamento e entrega são combinados com o lojista.</p><Link href={`/loja/${data.product.store.slug}#atendimento`} className="mt-3 inline-block text-sm underline">Falar com {data.product.store.name}</Link>
          {data.product.description && <div className="mt-9 border-t border-border pt-6"><h2 className="font-display text-xl font-semibold">Descrição</h2><p className="mt-3 whitespace-pre-line text-sm leading-6 text-muted-foreground">{data.product.description}</p></div>}
        </section></div>
      )}
    </main></div>
  );
}
