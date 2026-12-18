"use client";

import { Suspense, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ClipboardList, Search, ShoppingCart } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { authHref } from "@/lib/login-destination";

function MobilePlatformHeaderContent({
  storeSlug,
  storeName,
}: {
  storeSlug?: string;
  storeName?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchValue = searchParams.get("name") ?? "";
  const { isAuthenticated, isLoading } = useAuth();
  const returnTo = pathname + (searchParams.size ? `?${searchParams}` : "");
  const basePath = storeSlug ? `/loja/${encodeURIComponent(storeSlug)}/produtos` : "/lojas";

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = storeSlug
      ? new URLSearchParams(searchParams.toString())
      : new URLSearchParams();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();

    if (name) params.set("name", name);
    else params.delete("name");
    params.delete("page");

    router.push(`${basePath}${params.size ? `?${params}` : ""}${storeSlug ? "#catalogo" : ""}`, {
      scroll: false,
    });
  }

  const searchLabel = storeSlug
    ? `Buscar em ${storeName || "loja"}`
    : "Buscar lojas";

  return (
    <header className="sticky top-0 z-40 bg-black px-3 py-2 md:hidden">
      <div className="flex h-10 items-center gap-2">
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
        {isAuthenticated ? <>
        <Link
          href="/carrinho"
          aria-label="Carrinho de compras"
          className="flex size-9 shrink-0 items-center justify-center text-white"
        >
          <ShoppingCart aria-hidden="true" className="size-5" />
        </Link>
        <Link
          href="/pedidos"
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-white/60 px-2 text-[11px] font-medium text-white"
        >
          <ClipboardList aria-hidden="true" className="size-4" />
          <span>Minhas compras</span>
        </Link>
        </> : !isLoading ? <div className="flex shrink-0 items-center gap-1.5">
          <Link href={authHref("/login", returnTo)} className="rounded-md border border-white/60 px-2 py-2 text-[11px] font-medium text-white">Entrar</Link>
          <Link href={authHref("/cadastro", returnTo)} className="rounded-md bg-white px-2 py-2 text-[11px] font-medium text-black">Cadastrar-se</Link>
        </div> : null}
      </div>
    </header>
  );
}

export function MobilePlatformHeader({
  storeSlug,
  storeName,
}: {
  storeSlug?: string;
  storeName?: string;
}) {
  return (
    <Suspense fallback={null}>
      <MobilePlatformHeaderContent storeSlug={storeSlug} storeName={storeName} />
    </Suspense>
  );
}
