"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { StoreSummary } from "@/types/catalog";

export function StoreProductHeader({ store }: { store: StoreSummary }) {
  return (
    <header
      data-slot="store-product-banner"
      className="relative mb-0 flex h-28 w-full items-center bg-white px-3 md:mb-0 md:h-36 md:px-8"
    >
      <Link
        href={`/loja/${encodeURIComponent(store.slug)}`}
        aria-label="Voltar ao catálogo"
        className="z-10 flex min-h-12 min-w-12 max-w-[42%] items-center gap-1.5 rounded-md px-2 text-xs font-medium text-black transition-colors hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-offset-2 sm:gap-2 sm:text-sm md:max-w-none md:px-3"
      >
        <ArrowLeft aria-hidden="true" className="size-4 shrink-0" />
        <span className="min-w-0 truncate text-sm md:hidden">{store.name}</span>
        <span className="hidden md:inline">Voltar ao catálogo</span>
      </Link>
    </header>
  );
}
