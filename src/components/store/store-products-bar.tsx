import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StoreBanner } from "@/components/store/store-banner";
import { getStoreInitials } from "@/components/store/store-utils";
import type { StoreProfile } from "@/types/store";

export function StoreProductsBar({
  store,
  slug,
  marketplace = false,
}: {
  store: StoreProfile;
  slug: string;
  marketplace?: boolean;
}) {
  if (marketplace) {
    return (
      <div data-slot="store-products-bar" className="relative mb-12 w-full md:left-1/2 md:mb-20 md:w-screen md:-translate-x-1/2 lg:mb-24">
        <div className="relative aspect-[4/1] min-h-36 w-full overflow-hidden bg-black">
          {store.banner_url && (
            <Image
              src={store.banner_url}
              alt={`Capa da ${store.name}`}
              fill
              unoptimized
              sizes="100vw"
              className="object-contain md:object-cover"
            />
          )}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-black/40 to-transparent md:hidden"
        />
        <div className="absolute bottom-0 left-4 flex size-24 translate-y-1/2 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-gray-100 text-xl font-semibold text-gray-800 md:left-8 md:size-36 md:border-[6px] md:shadow-lg lg:size-40">
          {store.logo_url ? (
            <Image
              src={store.logo_url}
              alt={`Logo da ${store.name}`}
              fill
              unoptimized
              sizes="160px"
              className="object-cover"
            />
          ) : (
            getStoreInitials(store.name)
          )}
        </div>
      </div>
    );
  }

  return (
    <div data-slot="store-products-bar" className="mb-8 border-b border-border pb-5">
      <div className="flex items-center gap-3">
        <Link
          href="/lojas"
          aria-label="Voltar para Explorar lojas"
          className="p-2 text-muted-foreground"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <p className="text-xs text-muted-foreground">Produtos de {store.name}</p>
      </div>
      <div className="mt-4 md:relative md:left-1/2 md:w-screen md:-translate-x-1/2">
        <StoreBanner
          bannerUrl={store.banner_url}
          logoUrl={store.logo_url}
          storeName={store.name}
          compact
          href={`/loja/${slug}/produtos`}
        />
      </div>
      <h1 className="mt-3 font-display text-2xl font-semibold">{store.name}</h1>
    </div>
  );
}
