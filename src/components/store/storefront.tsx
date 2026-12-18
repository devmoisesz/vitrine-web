"use client";

import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, ClipboardList, ShoppingCart } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { StoreAddress } from "./store-address";
import { StoreProductsBar } from "./store-products-bar";
import { StoreCatalog } from "./store-catalog";
import { useStoreProfile } from "@/features/store/hooks/use-store-profile";
import { buildWhatsappUrl } from "@/lib/whatsapp";
import { translateDeliveryMethod, translatePaymentMethod } from "@/features/checkout/lib/build-whatsapp-message";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { authHref } from "@/lib/login-destination";
import { isAdminRole, isCollaboratorRole } from "@/lib/roles";

function StorefrontMobileActions({ slug }: { slug: string }) {
  const { isAuthenticated, isLoading, role } = useAuth();
  const dashboard = isAdminRole(role)
    ? { href: "/admin", label: "Painel do Admin" }
    : isCollaboratorRole(role)
      ? { href: "/painel", label: "Dashboard" }
      : null;
  const returnTo = `/loja/${encodeURIComponent(slug)}`;

  return (
    <nav
      aria-label="Atalhos da loja"
      className="mx-auto flex w-[92vw] max-w-[1200px] flex-wrap items-center justify-between gap-x-3 gap-y-2 py-3 md:hidden"
    >
      <div className="flex min-w-0 flex-wrap items-center gap-1">
        {isLoading ? (
          <span className="h-9 w-28 animate-pulse rounded bg-muted" aria-label="Carregando navegação" />
        ) : isAuthenticated ? (
          <>
            {dashboard && <Link href={dashboard.href} className="rounded px-2 py-2 text-xs font-medium text-foreground hover:bg-muted">{dashboard.label}</Link>}
            <Link href="/pedidos" className="flex min-h-9 items-center gap-1.5 rounded px-2 py-2 text-xs font-medium text-foreground hover:bg-muted">
              <ClipboardList aria-hidden="true" className="size-4" />
              Minhas compras
            </Link>
            <Link href="/carrinho" className="flex min-h-9 items-center gap-1.5 rounded px-2 py-2 text-xs font-medium text-foreground hover:bg-muted">
              <ShoppingCart aria-hidden="true" className="size-4" />
              Carrinho
            </Link>
          </>
        ) : (
          <>
            <Link href="/sobre" className="rounded px-2 py-2 text-xs font-medium text-foreground hover:bg-muted">Entenda a Vitrine Web</Link>
            <Link href="/contato" className="rounded px-2 py-2 text-xs font-medium text-foreground hover:bg-muted">Contato</Link>
          </>
        )}
      </div>
      {!isLoading && !isAuthenticated && (
        <div className="flex shrink-0 items-center gap-1.5">
          <Link href={authHref("/login", returnTo)} className="min-h-9 rounded border border-border px-3 py-2 text-xs font-medium text-foreground">Entrar</Link>
          <Link href={authHref("/cadastro", returnTo)} className="min-h-9 rounded bg-foreground px-3 py-2 text-xs font-medium text-background">Cadastrar-se</Link>
        </div>
      )}
    </nav>
  );
}

export function Storefront({ slug }: { slug: string }) {
  const profile = useStoreProfile(slug);
  const store = profile.data;
  const basePath = `/loja/${slug}`;
  const backToStores = (
    <Link
      href="/lojas"
      aria-label="Voltar para todas as lojas"
      className="mb-4 inline-flex min-h-10 items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      <span>Voltar</span>
    </Link>
  );
  const aboutSection = store && (
    <section
      id="atendimento"
      className="mt-14 scroll-mt-20 border-t border-border pt-8"
    >
      <h2 className="font-display text-xl font-semibold">Sobre {store.name}</h2>
      {store.description && <p className="mt-3 max-w-3xl whitespace-pre-line text-sm leading-6 text-muted-foreground">{store.description}</p>}
      <StoreAddress address={store.address} />
      {Boolean(store.delivery_methods?.length) && <p className="mt-3 text-sm text-muted-foreground"><strong>Entrega e retirada:</strong> {store.delivery_methods!.map(translateDeliveryMethod).join(", ")}.</p>}
      {Boolean(store.payment_methods?.length) && <p className="mt-3 text-sm text-muted-foreground"><strong>Pagamento combinado com a loja:</strong> {store.payment_methods!.map(translatePaymentMethod).join(", ")}.</p>}
      {store.whatsapp && <a href={buildWhatsappUrl(store.whatsapp, `Olá, ${store.name}! Conheci a loja pela Vitrine Web e gostaria de saber mais.`)} target="_blank" rel="noopener noreferrer" className="mt-5 inline-block border border-foreground px-5 py-3 text-sm">Atendimento pelo WhatsApp ↗</a>}
    </section>
  );

  return (
    <div className="relative min-h-screen bg-background">
      <Header storeSlug={slug} storeName={store?.name} />
      <StorefrontMobileActions slug={slug} />
      {profile.isLoading ? (
        <main
          id="conteudo"
          className="mx-auto w-full max-w-[1400px] px-4 pt-4 pb-8 md:px-8 md:pt-8 md:pb-12 2xl:max-w-[1720px]"
        >
          {backToStores}
          <div role="status" aria-label="Carregando loja">
            <div className="aspect-[4/1] animate-pulse bg-muted" />
            <div className="mt-8 h-64 animate-pulse bg-muted" />
          </div>
        </main>
      ) : profile.isError || !store ? (
        <main
          id="conteudo"
          className="mx-auto w-full max-w-[1400px] px-4 pt-4 pb-8 md:px-8 md:pt-8 md:pb-12 2xl:max-w-[1720px]"
        >
          {backToStores}
          <div className="border border-dashed border-border p-10 text-center">
            <h1 className="font-display text-2xl font-semibold">{(profile.error as { status?: number })?.status === 404 ? "Loja não encontrada" : "Não foi possível carregar esta loja"}</h1>
            <p className="mt-2 text-sm text-muted-foreground">Confira o endereço ou tente novamente em instantes.</p>
            <Button className="mt-6" onClick={() => void profile.refetch()}>Tentar novamente</Button>
          </div>
        </main>
      ) : (
        <main
          id="conteudo"
          className="mx-auto w-full max-w-[1400px] px-4 pt-4 pb-8 md:px-8 md:pt-8 md:pb-12 2xl:max-w-[1720px]"
        >
          {backToStores}
          <StoreProductsBar store={store} />
          <Suspense fallback={<p role="status">Carregando catálogo…</p>}>
            <StoreCatalog key={slug} slug={slug} basePath={basePath} />
          </Suspense>
          {aboutSection}
        </main>
      )}
    </div>
  );
}
