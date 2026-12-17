"use client";

import { Suspense, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { MessageCircle, Search, ShoppingCart } from "lucide-react";

function MobileStoreHeaderContent({
  slug,
  storeName,
}: {
  slug: string;
  storeName: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchValue = searchParams.get("name") ?? "";
  const basePath = `/loja/${encodeURIComponent(slug)}/produtos`;

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();

    if (name) params.set("name", name);
    else params.delete("name");
    params.delete("page");

    router.push(`${basePath}${params.size ? `?${params}` : ""}#catalogo`, {
      scroll: false,
    });
  }

  const searchLabel = `Buscar em ${storeName || "loja"}`;

  return (
    <header className="absolute left-0 right-0 top-0 z-20 px-3 pt-2 md:hidden">
      <div className="flex h-10 items-center gap-3">
        <form onSubmit={search} role="search" className="min-w-0 flex-1">
          <label htmlFor="storefront-search" className="sr-only">
            {searchLabel}
          </label>
          <div className="flex h-10 items-center gap-2 rounded-full bg-white px-3 text-black">
            <Search aria-hidden="true" className="size-4 shrink-0" />
            <input
              key={searchValue}
              id="storefront-search"
              name="name"
              type="search"
              defaultValue={searchValue}
              placeholder={searchLabel}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-gray-500"
            />
          </div>
        </form>
        <Link
          href="/carrinho"
          aria-label="Carrinho de compras"
          className="flex size-9 shrink-0 items-center justify-center text-white"
        >
          <ShoppingCart aria-hidden="true" className="size-5" />
        </Link>
        <a
          href="#atendimento"
          aria-label="Falar com a loja"
          className="flex size-9 shrink-0 items-center justify-center text-white"
        >
          <MessageCircle aria-hidden="true" className="size-5" />
        </a>
      </div>
    </header>
  );
}

export function StorefrontMobileHeader({
  slug,
  storeName,
}: {
  slug: string;
  storeName: string;
}) {
  return (
    <Suspense fallback={null}>
      <MobileStoreHeaderContent slug={slug} storeName={storeName} />
    </Suspense>
  );
}
