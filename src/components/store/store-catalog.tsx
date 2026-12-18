"use client";

import { useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CategoryChips } from "@/features/catalog/components/category-chips";
import { CategorySidebar } from "@/features/catalog/components/category-sidebar";
import { Pagination } from "@/features/catalog/components/pagination";
import { ProductGrid } from "@/features/catalog/components/product-grid";
import { useStoreProducts } from "@/features/store/hooks/use-store-products";
import { StoreSearchInput } from "./store-search-input";

export function StoreCatalog({
  slug,
  basePath,
}: {
  slug: string;
  basePath: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const gridRef = useRef<HTMLDivElement>(null);
  const parsed = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const page = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  const query = { name: searchParams.get("name") || undefined, categoryId: searchParams.get("categoryId") || undefined, subcategoryId: searchParams.get("subcategoryId") || undefined, page };
  const products = useStoreProducts(slug, query);
  const hasFilters = Boolean(query.name || query.categoryId || query.subcategoryId);
  function clearFilters() { router.push(`${basePath}#catalogo`, { scroll: false }); }
  function updateSearch(name: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (name) params.set("name", name);
    else params.delete("name");
    params.delete("page");
    const search = params.toString();
    router.push(`${basePath}${search ? `?${search}` : ""}#catalogo`, { scroll: false });
  }
  return <section id="catalogo" aria-label="Catálogo de produtos da loja" className="scroll-mt-16 md:scroll-mt-24">
    <div className="mb-6 max-w-2xl">
      <StoreSearchInput key={query.name ?? ""} value={query.name ?? ""} onSearch={updateSearch} label="Buscar produtos nesta loja" />
    </div>
    <div className="mb-6 md:hidden"><CategoryChips basePath={basePath} /></div>
    <div className="flex gap-10 md:gap-6 lg:gap-8">
      <aside className="hidden w-60 shrink-0 md:block md:w-44 lg:w-56 xl:w-60"><div className="sticky top-24"><CategorySidebar key={slug} basePath={basePath} /></div></aside>
      <div ref={gridRef} className="min-w-0 flex-1 scroll-mt-36 md:scroll-mt-24" aria-busy={products.isFetching}>
        {hasFilters && <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-sm"><span>{query.name ? `Busca por “${query.name}” nesta loja` : "Produtos filtrados nesta loja"}</span><button className="underline underline-offset-4" onClick={clearFilters}>Limpar filtros</button></div>}
        <ProductGrid products={products.data?.data ?? []} isLoading={products.isLoading} isError={products.isError} searchTerm={query.name} onRetry={() => void products.refetch()} onClearFilters={clearFilters} emptyMessage={hasFilters ? undefined : "Esta loja ainda não tem produtos nesta página."} showClearFilters={hasFilters} storefrontLayout />
        {!products.isLoading && !products.isError && ((products.data?.data.length ?? 0) > 0 || page > 1) && <Pagination currentPage={page} itemsInCurrentPage={products.data?.data.length ?? 0} totalCount={products.data?.totalCount} gridRef={gridRef} basePath={basePath} />}
      </div>
    </div>
  </section>;
}
