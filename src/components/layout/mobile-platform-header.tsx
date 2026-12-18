"use client";

import { Suspense, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ClipboardList, Search, ShoppingCart } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { authHref } from "@/lib/login-destination";
import { isAdminRole, isCollaboratorRole } from "@/lib/roles";
import whiteLogo from "../../../img/vitrine-web-white.png";

function MobilePlatformHeaderContent({
  storeSlug,
  storeName,
}: {
  storeSlug?: string;
  storeName?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const isStorefront = Boolean(storeSlug && pathname.startsWith("/loja/"));
  const searchParams = useSearchParams();
  const searchValue = searchParams.get("name") ?? "";
  const { isAuthenticated, isLoading, role } = useAuth();
  const returnTo = pathname + (searchParams.size ? `?${searchParams}` : "");
  const basePath = storeSlug ? `/loja/${encodeURIComponent(storeSlug)}` : "/lojas";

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

  if (isStorefront) {
    return (
      <header
        data-slot="mobile-store-platform-bar"
        className="sticky top-0 z-40 flex h-[84px] items-center justify-center bg-black px-4 md:hidden"
      >
        <Link
          href="/"
          aria-label="Vitrine Web"
          className="flex items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <Image
            src={whiteLogo}
            alt=""
            width={960}
            height={960}
            priority
            className="h-10 w-40 object-cover"
          />
        </Link>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 bg-black px-3 py-2 md:hidden">
      <div className="flex h-10 items-center gap-2">
        {pathname === "/lojas" ? <div className="min-w-0 flex-1" aria-hidden="true" /> : (
          <form onSubmit={search} role="search" className="min-w-0 flex-1">
            <label htmlFor="storefront-search" className="sr-only">
              {searchLabel}
            </label>
            <div className="flex h-10 items-center gap-2 rounded-full bg-white px-3 text-black focus-within:ring-2 focus-within:ring-white focus-within:ring-offset-2 focus-within:ring-offset-black">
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
        )}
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
      {isStorefront && !isLoading && (
        <nav aria-label="Navegação da Vitrine Web" className="flex min-h-10 items-center gap-5 overflow-x-auto px-1 pt-1 text-xs font-medium text-white">
          {isAuthenticated ? (isAdminRole(role) || isCollaboratorRole(role)) && <Link href={isAdminRole(role) ? "/admin" : "/painel"}>{isAdminRole(role) ? "Painel do Admin" : "Dashboard"}</Link>
            : <><Link href="/sobre">Entenda a Vitrine Web</Link><Link href="/contato">Contato</Link></>}
        </nav>
      )}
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
