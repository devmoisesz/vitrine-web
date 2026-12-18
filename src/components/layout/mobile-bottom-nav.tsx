"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Building2,
  ChevronRight,
  ClipboardList,
  Headset,
  LayoutGrid,
  MoreHorizontal,
  ShieldCheck,
  ShoppingBag,
  Store,
  UserRound,
} from "lucide-react";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useStoreProfile } from "@/features/painel/hooks/use-store-profile";
import { isAdminRole, isCollaboratorRole } from "@/lib/roles";
import { getStoreProductsPath, LAST_STORE_KEY } from "@/lib/store-navigation";
import { ProfileMenu } from "./profile-menu";

const moreLinks = [
  {
    href: "/lojas",
    label: "Empresas que usam a Vitrine Web",
    Icon: Building2,
  },
  { href: "/sobre", label: "Entenda a Vitrine Web", Icon: BookOpen },
  { href: "/contato", label: "Contato", Icon: Headset },
];

function isWithinPath(pathname: string, route: string) {
  return pathname === route || pathname.startsWith(`${route}/`);
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const { accessToken, role, isLoading, isAuthenticated } = useAuth();
  const { data: profile } = useStoreProfile(accessToken);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const firstDrawerLinkRef = useRef<HTMLAnchorElement>(null);
  const drawerRef = useRef<HTMLElementTagNameMap["section"]>(null);

  const isAdmin = !isLoading && isAdminRole(role);
  const isMerchant = !isLoading && isCollaboratorRole(role);
  const catalogHref = profile?.store_slug
    ? `/loja/${encodeURIComponent(profile.store_slug)}`
    : null;
  const isSettingsActive =
    isWithinPath(pathname, "/painel") || isWithinPath(pathname, "/admin");
  const isProfileActive = ["/perfil", "/enderecos"].some((route) =>
    isWithinPath(pathname, route),
  );
  const isCartActive = ["/carrinho", "/carrinhos"].some((route) =>
    isWithinPath(pathname, route),
  );
  const isOrdersActive = isWithinPath(pathname, "/pedidos");
  const isCatalogActive = Boolean(
    catalogHref && isWithinPath(pathname, catalogHref),
  );
  const isMoreActive = ["/lojas", "/sobre", "/contato"].some((route) =>
    isWithinPath(pathname, route),
  );

  useEffect(() => {
    const currentStorePath = getStoreProductsPath(pathname);
    if (currentStorePath) {
      window.localStorage.setItem(LAST_STORE_KEY, currentStorePath);
    }
  }, [pathname]);

  function closeMore() {
    setIsMoreOpen(false);
    moreButtonRef.current?.focus();
  }

  useEffect(() => {
    if (!isMoreOpen) return;

    function handleDrawerKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMoreOpen(false);
        moreButtonRef.current?.focus();
        return;
      }

      if (event.key !== "Tab") return;

      const focusableElements = drawerRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusableElements?.length) {
        event.preventDefault();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const focusIsOutsideDrawer = !drawerRef.current?.contains(
        document.activeElement,
      );

      if (event.shiftKey && (document.activeElement === firstElement || focusIsOutsideDrawer)) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && (document.activeElement === lastElement || focusIsOutsideDrawer)) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    firstDrawerLinkRef.current?.focus();
    window.addEventListener("keydown", handleDrawerKeyDown);
    return () => window.removeEventListener("keydown", handleDrawerKeyDown);
  }, [isMoreOpen]);

  const itemClass = (active: boolean) =>
    `flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 ${
      active ? "font-semibold text-black" : "text-gray-600"
    }`;

  return (
    <>
      <nav
        aria-label="Navegação inferior"
        className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-gray-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {isAuthenticated && (
          <>
            {isMerchant && catalogHref && (
              <Link
                href={catalogHref}
                aria-current={isCatalogActive ? "page" : undefined}
                className={itemClass(isCatalogActive)}
              >
                <LayoutGrid aria-hidden="true" className="size-5" />
                <span className="text-[11px]">Catálogo</span>
              </Link>
            )}
            <ProfileMenu
              triggerAriaLabel="Abrir menu da conta"
              ariaCurrent={isProfileActive ? "page" : undefined}
              triggerClassName={itemClass(isProfileActive)}
              side="top"
              triggerContent={
                <>
                  <UserRound aria-hidden="true" className="size-5" />
                  <span className="text-[11px]">Perfil</span>
                </>
              }
            />
            <Link
              href="/carrinho"
              aria-current={isCartActive ? "page" : undefined}
              className={itemClass(isCartActive)}
            >
              <ShoppingBag aria-hidden="true" className="size-5" />
              <span className="text-[11px]">Carrinho</span>
            </Link>
            {!isMerchant && (
              <Link
                href="/pedidos"
                aria-current={isOrdersActive ? "page" : undefined}
                className={itemClass(isOrdersActive)}
              >
                <ClipboardList aria-hidden="true" className="size-5" />
                <span className="text-[11px]">Suas compras</span>
              </Link>
            )}
            {isAdmin && (
              <Link
                href="/admin"
                aria-current={isSettingsActive ? "page" : undefined}
                className={itemClass(isSettingsActive)}
              >
                <ShieldCheck aria-hidden="true" className="size-5" />
                <span className="text-[11px]">Painel</span>
              </Link>
            )}
            {isMerchant && !isAdmin && (
              <Link
                href="/painel"
                aria-current={isSettingsActive ? "page" : undefined}
                className={itemClass(isSettingsActive)}
              >
                <Store aria-hidden="true" className="size-5" />
                <span className="text-[11px]">Dashboard</span>
              </Link>
            )}
          </>
        )}
        {!isLoading && !isAuthenticated && (
          <button
            type="button"
            ref={moreButtonRef}
            aria-haspopup="dialog"
            aria-controls="more-options-dialog"
            aria-expanded={isMoreOpen}
            onClick={() => setIsMoreOpen(true)}
            className={itemClass(isMoreActive)}
          >
            <MoreHorizontal aria-hidden="true" className="size-5" />
            <span className="text-[11px]">Mais</span>
          </button>
        )}
      </nav>

      {!isLoading && !isAuthenticated && isMoreOpen && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={closeMore}
            className="absolute inset-0 h-full w-full bg-black/60"
          />
          <section
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mais opções"
            id="more-options-dialog"
            className="storefront-bottom-sheet absolute inset-x-0 bottom-0 rounded-t-3xl bg-white px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
          >
            <div className="mx-auto mb-4 mt-3 h-1 w-10 rounded-full bg-gray-300" />
            <div className="divide-y divide-gray-200">
              {moreLinks.map(({ href, label, Icon }, index) => (
                <Link
                  key={href}
                  href={href}
                  ref={index === 0 ? firstDrawerLinkRef : undefined}
                  onClick={() => setIsMoreOpen(false)}
                  className="flex min-h-14 items-center gap-3 text-sm text-gray-900"
                >
                  <Icon aria-hidden="true" className="size-5 text-gray-600" />
                  <span className="flex-1">{label}</span>
                  <ChevronRight
                    aria-hidden="true"
                    className="size-4 text-gray-500"
                  />
                </Link>
              ))}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
