"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { Menu } from "@base-ui/react/menu";
import {
  ClipboardList,
  LogOut,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import whiteLogo from "../../../img/vitrine-web-white.png";
import { logout } from "@/features/auth/api/authenticate";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useCartCount } from "@/features/cart/hooks/use-cart-count";
import { isAdminRole, isCollaboratorRole } from "@/lib/roles";
import { authHref } from "@/lib/login-destination";
import { MobilePlatformHeader } from "./mobile-platform-header";

function HeaderContent({
  storeSlug,
  storeName,
}: {
  storeSlug?: string;
  storeName?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const isStorefront = Boolean(storeSlug && pathname.startsWith("/loja/"));
  const isCatalogPage = isStorefront || pathname === "/lojas";
  const searchParams = useSearchParams();
  const returnTo = pathname + (searchParams.size ? `?${searchParams}` : "");
  const searchBasePath = storeSlug
    ? `/loja/${encodeURIComponent(storeSlug)}`
    : "/lojas";
  const searchLabel = storeSlug ? "Buscar produtos nesta loja" : "Buscar lojas";
  const {
    isAuthenticated,
    accessToken,
    isLoading: isAuthLoading,
    role,
  } = useAuth();
  const { data: cartCount } = useCartCount(
    isAuthenticated ? accessToken : null,
  );
  const dashboard = isAdminRole(role)
    ? { href: "/admin", label: "Painel admin" }
    : isCollaboratorRole(role)
      ? { href: "/painel", label: "Painel da loja" }
      : null;

  const [isSearchOpen, setIsSearchOpen] = useState(
    Boolean(searchParams.get("name")),
  );
  const [searchValue, setSearchValue] = useState(
    searchParams.get("name") ?? "",
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
  }, []);

  useEffect(() => {
    if (isSearchOpen) inputRef.current?.focus();
  }, [isSearchOpen]);

  function handleSearchChange(value: string) {
    setSearchValue(value);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      const params = storeSlug
        ? new URLSearchParams(searchParams.toString())
        : new URLSearchParams();

      if (value) params.set("name", value);
      else params.delete("name");
      params.delete("page");

      const query = params.toString();
      router.push(query ? `${searchBasePath}?${query}` : searchBasePath);
    }, 400);
  }

  async function handleLogout() {
    try {
      await logout();
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Não foi possível encerrar sua sessão. Tente novamente.");
    }
  }

  return (
    <>
      <header
        data-slot="store-platform-bar"
        className="relative z-40 hidden bg-black text-white md:block"
      >
        <div className={`mx-auto flex max-w-[1720px] items-center justify-between gap-2 px-3 md:gap-4 md:px-8 ${isCatalogPage ? "relative min-h-28" : "min-h-14 md:min-h-16"}`}>
          {isCatalogPage && (
            <nav aria-label="Navegação da Vitrine Web" className="relative z-20 flex min-w-0 max-w-[34%] flex-wrap items-center gap-x-2 gap-y-1 md:gap-x-5">
              {isAuthLoading ? <span className="h-8 w-28 animate-pulse rounded bg-white/10" aria-label="Carregando navegação" />
                : isAuthenticated ? dashboard && <Link href={dashboard.href} className="rounded px-2 py-2 text-xs font-medium text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:text-sm">{isAdminRole(role) ? "Painel do Admin" : "Dashboard"}</Link>
                : <><Link href="/sobre" className="rounded px-2 py-2 text-xs font-medium text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:text-sm">Entenda a Vitrine Web</Link><Link href="/contato" className="rounded px-2 py-2 text-xs font-medium text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:text-sm">Contato</Link></>}
            </nav>
          )}
          {isCatalogPage && (
            <Link
              href="/"
              aria-label="Vitrine Web"
              className="absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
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
          )}
          {!isCatalogPage && <Menu.Root modal={false}>
            <Menu.Trigger
              aria-label="Sobre a Vitrine Web"
              className="flex min-h-11 shrink-0 items-center rounded-md px-1 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Image
                src={whiteLogo}
                alt=""
                width={960}
                height={960}
                priority
                className="h-10 w-40 object-cover"
              />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Positioner
                side="bottom"
                align="start"
                sideOffset={8}
                className="z-[60]"
              >
                <Menu.Popup className="w-72 origin-top-left rounded-xl border border-gray-200 bg-white p-4 text-gray-900 shadow-lg outline-none transition-[opacity,transform] duration-150 ease-out data-[starting-style]:-translate-y-1 data-[starting-style]:opacity-0 data-[ending-style]:-translate-y-1 data-[ending-style]:opacity-0">
                  <p className="text-sm text-gray-700">Feito por vitrine Web</p>
                  <Menu.Item
                    onClick={() => router.push("/lojas")}
                    className="mt-3 flex min-h-10 w-full cursor-pointer items-center justify-center rounded-md bg-black px-3 text-sm font-medium text-white outline-none transition-colors hover:bg-gray-800 data-[highlighted]:bg-gray-800 focus-visible:ring-2 focus-visible:ring-gray-400"
                  >
                    Empresas que usam a Vitrine Web
                  </Menu.Item>
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>}

          <div className={`relative z-20 flex min-w-0 items-center gap-1 md:gap-2 ${isCatalogPage ? "max-w-[42%] flex-wrap justify-end" : ""}`}>
            {!isCatalogPage && <Link
              href="/contato"
              className="hidden min-h-10 items-center rounded-md px-3 text-sm font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:flex"
            >
              Contato
            </Link>}
            {!isCatalogPage && pathname !== "/" && pathname !== "/lojas" && <>
            <div
              className={`hidden items-center overflow-hidden border-b border-white/40 transition-[width] duration-200 md:flex ${
                isSearchOpen ? "w-24 lg:w-40 xl:w-56" : "w-0 border-transparent"
              }`}
            >
              <input
                ref={inputRef}
                value={searchValue}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder={searchLabel}
                aria-label={searchLabel}
                className="w-full bg-transparent py-1 text-sm text-white outline-none placeholder:text-white/60"
              />
            </div>
            <button
              type="button"
              aria-label={isSearchOpen ? "Fechar busca" : "Abrir busca"}
              onClick={() => {
                if (!isSearchOpen) {
                  setSearchValue(searchParams.get("name") ?? "");
                }
                setIsSearchOpen((open) => !open);
              }}
              className="hidden size-10 items-center justify-center rounded-full transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:flex"
            >
              {isSearchOpen ? (
                <X className="size-5" />
              ) : (
                <Search className="size-5" />
              )}
            </button>
            </>}
            {isAuthenticated && <Link
              href="/pedidos"
              className="flex min-h-10 items-center gap-2 rounded-md border border-white/30 px-2.5 text-xs font-medium transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-3 sm:text-sm"
            >
              <ClipboardList
                aria-hidden="true"
                className="hidden size-4 shrink-0 md:block"
              />
              <span className="md:hidden">Minhas compras</span>
              <span className="hidden md:inline">Suas compras</span>
            </Link>}
            {isAuthenticated && <Link
              href="/carrinho"
              aria-label={`Carrinho${cartCount ? `, ${cartCount} itens` : ""}`}
              className="relative flex size-10 shrink-0 items-center justify-center rounded-md border border-white/30 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:w-auto md:gap-2 md:px-3 md:text-sm md:font-medium"
            >
              <ShoppingBag aria-hidden="true" className="size-4 shrink-0" />
              <span className="hidden md:inline">Carrinho</span>
              {Boolean(cartCount) && (
                <span className="absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full bg-white text-[10px] font-semibold text-black">
                  {cartCount}
                </span>
              )}
            </Link>}
            {isAuthLoading ? (
              <span
                aria-label="Carregando conta"
                className="h-10 w-20 animate-pulse rounded-md bg-white/10"
              />
            ) : isAuthenticated ? (
              <Menu.Root modal={false}>
                <Menu.Trigger
                  aria-label="Abrir menu da conta"
                  className="flex min-h-10 items-center gap-2 rounded-md border border-white/30 px-2.5 text-xs font-medium transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-3 sm:text-sm"
                >
                  <UserRound aria-hidden="true" className="size-4 shrink-0" />
                  <span>Perfil</span>
                </Menu.Trigger>
                <Menu.Portal>
                  <Menu.Positioner
                    side="bottom"
                    align="end"
                    sideOffset={8}
                    className="z-[60]"
                  >
                    <Menu.Popup className="min-w-52 rounded-xl border border-gray-200 bg-white p-1 text-gray-900 shadow-lg outline-none">
                      {dashboard && (
                        <Menu.Item
                          onClick={() => router.push(dashboard.href)}
                          className="cursor-pointer rounded-lg px-3 py-2 text-sm outline-none hover:bg-gray-100 data-[highlighted]:bg-gray-100"
                        >
                          {dashboard.label}
                        </Menu.Item>
                      )}
                      <Menu.Item
                        onClick={() => router.push("/perfil")}
                        className="cursor-pointer rounded-lg px-3 py-2 text-sm outline-none hover:bg-gray-100 data-[highlighted]:bg-gray-100"
                      >
                        Meu perfil
                      </Menu.Item>
                      <Menu.Item
                        onClick={() => router.push("/pedidos")}
                        className="cursor-pointer rounded-lg px-3 py-2 text-sm outline-none hover:bg-gray-100 data-[highlighted]:bg-gray-100"
                      >
                        Meus pedidos
                      </Menu.Item>
                      <Menu.Item
                        onClick={() => router.push("/carrinho")}
                        className="cursor-pointer rounded-lg px-3 py-2 text-sm outline-none hover:bg-gray-100 data-[highlighted]:bg-gray-100"
                      >
                        Meus carrinhos
                      </Menu.Item>
                      <Menu.Item
                        onClick={() => router.push("/enderecos")}
                        className="cursor-pointer rounded-lg px-3 py-2 text-sm outline-none hover:bg-gray-100 data-[highlighted]:bg-gray-100"
                      >
                        Meus endereços
                      </Menu.Item>
                      <Menu.Separator className="my-1 h-px bg-gray-200" />
                      <Menu.Item
                        onClick={() => void handleLogout()}
                        className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-700 outline-none hover:bg-red-50 data-[highlighted]:bg-red-50"
                      >
                        <LogOut aria-hidden="true" className="size-4" />
                        Sair
                      </Menu.Item>
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.Root>
            ) : (
              <>
                <Link
                  href={authHref("/login", returnTo)}
                  className="flex min-h-10 items-center rounded-md border border-white/30 px-3 text-xs font-medium transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-sm"
                >Entrar</Link>
                <Link
                  href={authHref("/cadastro", returnTo)}
                  className="flex min-h-10 items-center rounded-md bg-white px-3 text-xs font-medium text-black transition-colors hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-sm"
                >Cadastrar-se</Link>
              </>
            )}
          </div>
        </div>
      </header>
      <MobilePlatformHeader storeSlug={storeSlug} storeName={storeName} />
    </>
  );
}

export function Header({
  storeSlug,
  storeName,
}: {
  storeSlug?: string;
  storeName?: string;
} = {}) {
  return (
    <Suspense fallback={null}>
      <HeaderContent
        key={storeSlug ?? "global"}
        storeSlug={storeSlug}
        storeName={storeName}
      />
    </Suspense>
  );
}
