"use client";

import Image from "next/image";
import { toast } from "sonner";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Menu } from "@base-ui/react/menu";
import {
  ChevronDown,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Search,
  ShoppingBag,
  Store,
  X,
} from "lucide-react";

import whiteLogo from "../../../img/vitrine-web-white.png";
import whiteMonogram from "../../../img/white-logo.png";
import blackLogo from "../../../img/vitrine-web-black.png";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { logout } from "@/features/auth/api/authenticate";
import { useCartCount } from "@/features/cart/hooks/use-cart-count";
import { useProfile } from "@/features/profile/hooks/use-profile";
import { isAdminRole, isCollaboratorRole } from "@/lib/roles";
import { authHref } from "@/lib/login-destination";

function HeaderContent({ storeSlug, exploration = false, storefrontOverlay = false, storefrontPlatformBar = false }: { storeSlug?: string; exploration?: boolean; storefrontOverlay?: boolean; storefrontPlatformBar?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const returnTo = pathname + (searchParams.size ? `?${searchParams}` : "");
  const searchBasePath = storeSlug ? `/loja/${encodeURIComponent(storeSlug)}/produtos` : "/lojas";
  const searchLabel = storeSlug ? "Buscar produtos nesta loja" : "Buscar lojas";
  const {
    isAuthenticated,
    accessToken,
    isLoading: isAuthLoading,
    role,
  } = useAuth();
  const dashboard = !isAuthLoading && isAdminRole(role)
    ? { href: "/admin", label: "Painel admin", Icon: LayoutDashboard }
    : !isAuthLoading && isCollaboratorRole(role)
      ? { href: "/painel", label: "Painel da loja", Icon: Store }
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

  const { data: cartCount } = useCartCount(
    isAuthenticated ? accessToken : null,
  );
  const { data: profile, isLoading: isProfileLoading } = useProfile(
    isAuthenticated ? accessToken : null,
  );

  const userName = profile?.user_name?.trim() ?? "";
  const firstName = userName.split(/\s+/)[0] || "Usuário";
  const initials = userName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name[0])
    .join("")
    .toUpperCase();

  useEffect(() => {
    if (isSearchOpen) {
      inputRef.current?.focus();
    }
  }, [isSearchOpen]);

  function handleSearchChange(value: string) {
    setSearchValue(value);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      const params = storeSlug
        ? new URLSearchParams(searchParams.toString())
        : new URLSearchParams();

      if (value) {
        params.set("name", value);
      } else {
        params.delete("name");
      }

      params.delete("page");

      const query = params.toString();

      router.push(query ? `${searchBasePath}?${query}` : searchBasePath);
    }, 400);
  }

  function handleCloseSearch() {
    if (!searchValue) {
      setIsSearchOpen(false);
    }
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

  if (storefrontPlatformBar) {
    return (
      <header
        data-slot="store-platform-bar"
        className="relative z-40 hidden bg-black text-white md:block"
      >
        <div className="mx-auto flex min-h-14 max-w-[1720px] items-center justify-between gap-2 px-3 md:min-h-16 md:gap-4 md:px-8">
          <Menu.Root modal={false}>
            <Menu.Trigger
              aria-label="Sobre a Vitrine Web"
              className="flex min-h-11 shrink-0 items-center rounded-md px-1 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Image
                src={whiteMonogram}
                alt=""
                width={220}
                height={220}
                priority
                className="size-9 object-contain md:hidden"
              />
              <Image
                src={whiteLogo}
                alt=""
                width={220}
                height={220}
                priority
                className="hidden h-10 w-40 object-cover md:block"
              />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Positioner side="bottom" align="start" sideOffset={8} className="z-[60]">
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
          </Menu.Root>

          <div className="flex min-w-0 items-center gap-1 md:gap-2">
            {storeSlug && (
              <>
                <div
                  className={`hidden items-center overflow-hidden border-b border-white/40 transition-[width] duration-200 md:flex ${isSearchOpen ? "w-24 lg:w-40 xl:w-56" : "w-0 border-transparent"}`}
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
                    if (!isSearchOpen) setSearchValue(searchParams.get("name") ?? "");
                    setIsSearchOpen((open) => !open);
                  }}
                  className="hidden size-10 items-center justify-center rounded-full transition-colors hover:bg-white/10 md:flex"
                >
                  {isSearchOpen ? <X className="size-5" /> : <Search className="size-5" />}
                </button>
              </>
            )}
            <Link
              href="/pedidos"
            className="flex min-h-10 items-center gap-2 rounded-md border border-white/30 px-2.5 text-xs font-medium transition-colors hover:bg-white/10 sm:px-3 sm:text-sm"
            >
            <ClipboardList aria-hidden="true" className="hidden size-4 shrink-0 md:block" />
            <span className="md:hidden">Minhas compras</span>
            <span className="hidden md:inline">Suas compras</span>
            </Link>
            <Link
              href="/carrinho"
            aria-label="Carrinho"
            className="relative flex size-10 shrink-0 items-center justify-center rounded-md border border-white/30 transition-colors hover:bg-white/10 md:h-10 md:w-auto md:gap-2 md:px-3 md:text-sm md:font-medium"
            >
              <ShoppingBag aria-hidden="true" className="size-4 shrink-0" />
            <span className="hidden md:inline">Carrinho</span>
              {Boolean(cartCount) && (
                <span className="absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full bg-white text-[10px] font-semibold text-black">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className={`${pathname === "/perfil" || pathname.startsWith("/perfil/") ? "hidden md:block " : ""}${storefrontOverlay ? "absolute inset-x-0 top-0 z-40 bg-transparent text-white" : `sticky top-0 z-40 bg-foreground text-background md:border-b ${exploration ? "md:border-gray-800 md:bg-black md:text-white" : "md:border-gray-200 md:bg-white md:text-gray-900"}`}`}>
      <div className={storefrontOverlay ? "flex w-full items-center justify-end px-4 pt-3 md:px-5 md:pt-4" : "relative mx-auto flex min-h-24 max-w-[1720px] flex-wrap items-center px-3 pb-3 md:h-20 md:flex-nowrap md:px-8 md:pb-0"}>
        {!storefrontOverlay && <nav aria-label="Menu principal" className="order-2 flex w-full items-center gap-4 md:hidden [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-4">
          <Link
            href="/lojas"
            className="text-sm font-medium transition-opacity hover:opacity-70"
          >
            Explorar lojas
          </Link>
          {!exploration && <><Link
            href="/sobre"
            className="text-sm font-medium transition-opacity hover:opacity-70"
          >
            Entenda a Vitrine Web
          </Link>
          <Link href="/contato" className="text-sm font-medium transition-opacity hover:opacity-70">Contato</Link></>}
          {dashboard ? (
            <Link prefetch={false}
              href={dashboard.href}
              className="hidden text-sm font-medium transition-opacity hover:opacity-70 md:inline"
            >
              {dashboard.label}
            </Link>
          ) : null}
        </nav>}

        {!storefrontOverlay && <Link href="/lojas" className="shrink-0 transition-opacity hover:opacity-80 md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2">
          <Image
            src={whiteLogo}
            alt="Vitrine Web"
            width={220}
            height={220}
            priority
            className="h-20 w-28 object-contain md:hidden"
          />
          <Image
            src={exploration ? whiteLogo : blackLogo}
            alt=""
            width={960}
            height={960}
            priority
            className="hidden h-14 w-52 object-cover md:block"
          />
        </Link>}

        <div className={storefrontOverlay ? "ml-auto flex items-center gap-1.5 md:gap-2" : "ml-auto flex items-center gap-1.5 md:absolute md:right-8 md:gap-2"}>
          {!storefrontOverlay && dashboard ? (
            <Link prefetch={false}
              href={dashboard.href}
              aria-label={dashboard.label}
              className="flex size-10 items-center justify-center rounded-full bg-background/10 transition-colors hover:bg-background/20 md:hidden"
            >
              <dashboard.Icon className="size-5" />
            </Link>
          ) : null}
          {!exploration && <><div
            className={`hidden items-center overflow-hidden border-b transition-[width,border-color] duration-200 md:flex ${isSearchOpen ? "w-24 border-gray-300 lg:w-40 xl:w-56" : "w-0 border-transparent"}`}
          >
            <input
              ref={inputRef}
              value={searchValue}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={searchLabel}
              aria-label={searchLabel}
              className={`w-full bg-transparent py-1 text-sm outline-none placeholder:text-background/50 ${storefrontOverlay ? "md:placeholder:text-white/70" : "md:placeholder:text-gray-400"}`}
            />
          </div>

          <button
            type="button"
            aria-label={isSearchOpen ? "Fechar busca" : "Abrir busca"}
            onClick={() => {
              if (!isSearchOpen) setSearchValue(searchParams.get("name") ?? "");
              setIsSearchOpen((open) => !open);
            }}
            className={`flex size-10 items-center justify-center rounded-full transition-colors ${storefrontOverlay ? "bg-black/30 text-white hover:bg-black/50" : "bg-background/10 hover:bg-background/20 md:bg-transparent md:hover:bg-gray-100"}`}
          >
            {isSearchOpen ? (
              <X className="size-5" />
            ) : (
              <Search className="size-5" />
            )}
          </button></>}

          {!storefrontOverlay && isAuthLoading && (
            <div
              aria-label="Carregando dados da conta"
              className="h-10 w-28 animate-pulse rounded-full bg-background/15 md:bg-gray-100"
            />
          )}
          {!storefrontOverlay && !isAuthLoading && isAuthenticated && (
            <>
              <Menu.Root modal={false}>
                <Menu.Trigger
                  aria-label="Abrir menu da conta"
                  className="flex h-10 items-center gap-2 rounded-full bg-background/10 py-1 pl-1 pr-2 transition-colors hover:bg-background/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background md:bg-transparent md:hover:bg-gray-100 md:focus-visible:outline-gray-900"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-8 items-center justify-center rounded-full bg-background text-xs font-bold text-foreground md:bg-gray-100"
                  >
                    {isProfileLoading ? "" : initials || "U"}
                  </span>
                  <span className="hidden max-w-28 truncate text-sm font-medium sm:block">
                    {isProfileLoading ? (
                      <span className="block h-3 w-16 animate-pulse rounded bg-background/30" />
                    ) : (
                      <>Olá, {firstName}</>
                    )}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className="hidden size-4 sm:block"
                  />
                </Menu.Trigger>

                <Menu.Portal>
                  <Menu.Positioner
                    side="bottom"
                    align="end"
                    sideOffset={4}
                    className="z-[60]"
                  >
                    <Menu.Popup className="max-h-[calc(100vh-1rem)] min-w-52 overflow-y-auto rounded-xl border border-border bg-surface p-1 shadow-md outline-none">
                      {dashboard && (
                        <Menu.Item
                          onClick={() => router.push(dashboard.href)}
                          className="cursor-pointer rounded-lg px-3 py-2 text-sm text-foreground outline-none transition-colors hover:bg-muted data-[highlighted]:bg-muted focus-visible:ring-2 focus-visible:ring-foreground/30"
                        >
                          {dashboard.label}
                        </Menu.Item>
                      )}
                      <Menu.Item
                        onClick={() => router.push("/perfil")}
                        className="cursor-pointer rounded-lg px-3 py-2 text-sm text-foreground outline-none transition-colors hover:bg-muted data-[highlighted]:bg-muted focus-visible:ring-2 focus-visible:ring-foreground/30"
                      >
                        Meu Perfil
                      </Menu.Item>
                      <Menu.Item
                        onClick={() => router.push("/pedidos")}
                        className="cursor-pointer rounded-lg px-3 py-2 text-sm text-foreground outline-none transition-colors hover:bg-muted data-[highlighted]:bg-muted focus-visible:ring-2 focus-visible:ring-foreground/30"
                      >
                        Meus Pedidos
                      </Menu.Item>
                      <Menu.Item
                        onClick={() => router.push("/carrinho")}
                        className="cursor-pointer rounded-lg px-3 py-2 text-sm text-foreground outline-none transition-colors hover:bg-muted data-[highlighted]:bg-muted focus-visible:ring-2 focus-visible:ring-foreground/30"
                      >
                        Meus Carrinhos
                      </Menu.Item>
                      <Menu.Item
                        onClick={() => router.push("/enderecos")}
                        className="cursor-pointer rounded-lg px-3 py-2 text-sm text-foreground outline-none transition-colors hover:bg-muted data-[highlighted]:bg-muted focus-visible:ring-2 focus-visible:ring-foreground/30"
                      >
                        Meus Endereços
                      </Menu.Item>
                      <Menu.Separator className="my-1 h-px bg-border" />
                      <Menu.Item
                        onClick={handleLogout}
                        className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive outline-none transition-colors hover:bg-destructive/10 data-[highlighted]:bg-destructive/10 focus-visible:ring-2 focus-visible:ring-destructive/30"
                      >
                        <LogOut aria-hidden="true" className="size-4" />
                        Sair
                      </Menu.Item>
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.Root>

              <Link
                href="/carrinho"
                aria-label="Meus carrinhos"
                className="relative flex size-10 items-center justify-center rounded-full bg-background/10 transition-colors hover:bg-background/20 md:bg-transparent md:hover:bg-gray-100"
              >
                <ShoppingBag className="size-5" />

                {Boolean(cartCount) && (
                  <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-background text-[10px] font-medium text-foreground">
                    {cartCount}
                  </span>
                )}
              </Link>
            </>
          )}
          {!isAuthLoading && !isAuthenticated && (
            <>
              <Link
                href={authHref("/cadastro", returnTo)}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-80 sm:px-5 sm:py-2 sm:text-sm ${storefrontOverlay ? "bg-white text-gray-900" : `bg-background text-foreground ${exploration ? "md:bg-white md:text-gray-900" : "md:bg-gray-900 md:text-white"}`}`}
              >
                Criar Conta
              </Link>
              <Link
                href={authHref("/login", returnTo)}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-80 sm:px-5 sm:py-2 sm:text-sm ${storefrontOverlay ? "bg-black/30 text-white" : `bg-background text-foreground ${exploration ? "md:bg-transparent md:text-white" : "md:bg-transparent md:text-gray-900"}`}`}
              >
                Entrar
              </Link>
            </>
          )}

          <div className="hidden md:block">
            <Menu.Root modal={false}>
              <Menu.Trigger
                aria-label="Mais opções"
                className={`flex size-11 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${storefrontOverlay ? "bg-black/30 text-white hover:bg-black/50 focus-visible:outline-white" : exploration ? "text-white hover:bg-white/10 focus-visible:outline-white" : "hover:bg-gray-100 focus-visible:outline-gray-900"}`}
              >
                <MoreHorizontal aria-hidden="true" className="size-5" />
              </Menu.Trigger>
              <Menu.Portal>
                <Menu.Positioner
                  side="bottom"
                  align="end"
                  sideOffset={8}
                  className="z-[60]"
                >
                  <Menu.Popup className="min-w-64 origin-top-right rounded-xl border border-gray-200 bg-white p-1.5 text-gray-900 shadow-lg outline-none transition-[opacity,transform] duration-150 ease-out data-[starting-style]:-translate-y-1 data-[starting-style]:opacity-0 data-[ending-style]:-translate-y-1 data-[ending-style]:opacity-0">
                    <Menu.Item
                      onClick={() => router.push("/lojas")}
                      className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm outline-none transition-colors hover:bg-gray-50 data-[highlighted]:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-300"
                    >
                      <Store aria-hidden="true" className="size-4 shrink-0 text-gray-500" />
                      <span>Empresas que usam a Vitrine Web</span>
                    </Menu.Item>
                  </Menu.Popup>
                </Menu.Positioner>
              </Menu.Portal>
            </Menu.Root>
          </div>
        </div>
      </div>

      {!exploration && isSearchOpen && (
        <div className="border-t border-background/15 px-4 pb-3 pt-2 md:hidden">
          <input
            value={searchValue}
            onChange={(e) => handleSearchChange(e.target.value)}
            onBlur={handleCloseSearch}
            placeholder={searchLabel}
            aria-label={searchLabel}
            className="w-full border-b border-background/40 bg-transparent py-2 text-sm outline-none placeholder:text-background/50"
          />
        </div>
      )}
    </header>
  );
}

export function Header({ storeSlug, exploration, storefrontOverlay, storefrontPlatformBar }: { storeSlug?: string; exploration?: boolean; storefrontOverlay?: boolean; storefrontPlatformBar?: boolean } = {}) {
  return (
    <Suspense fallback={null}>
      <HeaderContent key={`${storeSlug ?? "stores"}:${Boolean(exploration)}:${Boolean(storefrontOverlay)}:${Boolean(storefrontPlatformBar)}`} storeSlug={storeSlug} exploration={exploration} storefrontOverlay={storefrontOverlay} storefrontPlatformBar={storefrontPlatformBar} />
    </Suspense>
  );
}
