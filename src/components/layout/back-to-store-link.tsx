"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getSavedStoreProductsPath } from "@/lib/store-navigation";

export function BackToStoreLink() {
  const router = useRouter();

  return (
    <Link
      href="/lojas"
      onClick={(event) => {
        const savedPath = getSavedStoreProductsPath();
        if (savedPath) {
          event.preventDefault();
          router.push(savedPath);
        }
      }}
      aria-label="Voltar para a loja"
      className="mb-6 inline-flex min-h-10 items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      <span>Voltar para a loja</span>
    </Link>
  );
}
