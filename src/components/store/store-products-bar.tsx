import Image from "next/image";
import { getStoreInitials } from "@/components/store/store-utils";
import type { StoreProfile } from "@/types/store";

export function StoreProductsBar({
  store,
  marketplace = false,
}: {
  store: StoreProfile;
  marketplace?: boolean;
}) {
  if (marketplace) {
    return (
      <div data-slot="store-products-bar" className="relative mx-auto mb-20 w-full max-w-[1200px] px-6 md:mb-24 md:px-8">
        <div className="relative aspect-[4/1] w-full overflow-hidden bg-gray-100">
          {store.banner_url && (
            <Image
              src={store.banner_url}
              alt={`Capa da ${store.name}`}
              fill
              unoptimized
              sizes="(max-width: 768px) calc(100vw - 32px), (max-width: 1200px) calc(100vw - 64px), 1136px"
              className="object-contain"
            />
          )}
        </div>
        <div className="absolute bottom-0 left-[calc(1.5rem+5%)] z-20 flex size-28 translate-y-1/2 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-gray-100 text-xl font-semibold text-gray-800 md:left-[calc(2rem+5%)] md:size-36 md:border-[6px] md:shadow-lg">
          {store.logo_url ? (
            <Image
              src={store.logo_url}
              alt={`Logo da ${store.name}`}
              fill
              unoptimized
              sizes="(max-width: 767px) 112px, 144px"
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
      <div className="relative mx-auto w-full max-w-[1240px] px-1.5 md:px-0">
        <div className="relative aspect-[4.15/1] w-full overflow-hidden bg-black md:aspect-[4.36/1]">
          {store.banner_url && <Image src={store.banner_url} alt={`Capa da ${store.name}`} fill unoptimized sizes="(max-width: 768px) calc(100vw - 44px), 1240px" className="object-contain" />}
        </div>
      </div>
      <div className="relative z-10 mx-auto -mt-12 w-full max-w-[1240px] px-1.5 md:-mt-16 md:px-0">
        <div className="relative ml-[clamp(1rem,5%,2rem)] flex size-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-muted font-display text-xl font-semibold shadow-md md:size-32 md:border-[6px]">
          {store.logo_url ? <Image src={store.logo_url} alt={`Logo da ${store.name}`} fill unoptimized sizes="(max-width: 767px) 96px, 128px" className="object-cover" /> : getStoreInitials(store.name)}
        </div>
      </div>
      <h1 className="mt-3 text-center font-display text-2xl font-semibold">{store.name}</h1>
    </div>
  );
}
