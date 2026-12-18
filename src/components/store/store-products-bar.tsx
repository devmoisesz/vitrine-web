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
      <div className="relative mx-auto w-[92vw] max-w-[1200px] lg:w-[98vw] lg:max-w-[1600px]">
        <div className="relative aspect-[4/1] w-full overflow-hidden bg-black md:aspect-auto md:h-[clamp(160px,14vw,210px)] lg:h-[280px]">
          {store.banner_url && <Image src={store.banner_url} alt={`Capa da ${store.name}`} fill unoptimized sizes="(max-width: 768px) 92vw, 1200px" className="object-cover" />}
        </div>
      </div>
      <div className="relative z-10 mx-auto -mt-14 w-[92vw] max-w-[1200px] md:-mt-[72px] lg:-mt-20 lg:w-[98vw] lg:max-w-[1600px]">
        <div data-slot="store-logo" className="relative ml-[clamp(1rem,3.5vw,2.5rem)] flex size-28 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-muted font-display text-xl font-semibold shadow-md md:size-36 md:border-[6px] lg:ml-[clamp(2rem,4vw,3.5rem)] lg:size-40 lg:border-8">
          {store.logo_url ? <Image src={store.logo_url} alt={`Logo da ${store.name}`} fill unoptimized sizes="(max-width: 767px) 112px, (max-width: 1023px) 144px, 160px" className="object-cover" /> : getStoreInitials(store.name)}
        </div>
      </div>
      <h1 className="mt-3 text-center font-display text-2xl font-semibold">{store.name}</h1>
    </div>
  );
}
