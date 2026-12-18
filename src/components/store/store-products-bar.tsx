import Image from "next/image";
import { getStoreInitials } from "@/components/store/store-utils";
import type { StoreProfile } from "@/types/store";

export function StoreProductsBar({
  store,
}: {
  store: StoreProfile;
}) {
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
