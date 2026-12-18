"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { authHref } from "@/lib/login-destination";
import whiteLogo from "../../../img/vitrine-web-white.png";

export function MobilePlatformHeader(props: {
  storeSlug?: string;
  storeName?: string;
}) {
  void props;
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isAuthenticated, isLoading } = useAuth();
  const showAuthActions = !isLoading && !isAuthenticated;
  const returnTo = pathname + (searchParams.size ? `?${searchParams}` : "");

  return (
    <header
      data-slot="mobile-store-platform-bar"
      className={`sticky top-0 z-40 flex h-[84px] items-center bg-black px-3 sm:px-4 md:hidden ${
        showAuthActions ? "justify-between gap-2" : "justify-center"
      }`}
    >
      <Link
        href="/"
        aria-label="Vitrine Web"
        className="flex shrink-0 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        <Image
          src={whiteLogo}
          alt=""
          width={960}
          height={960}
          priority
          className={`object-cover ${
            showAuthActions ? "h-9 w-32 sm:h-10 sm:w-40" : "h-10 w-40"
          }`}
        />
      </Link>
      {showAuthActions && (
        <div className="flex shrink-0 items-center gap-1.5">
        <Link
          href={authHref("/login", returnTo)}
          className="flex min-h-9 items-center rounded-md border border-white/60 bg-black px-2.5 text-xs font-medium text-white"
        >
          Entrar
        </Link>
        <Link
          href={authHref("/cadastro", returnTo)}
          className="flex min-h-9 items-center rounded-md bg-white px-2.5 text-xs font-medium text-black"
        >
          Cadastrar-se
        </Link>
        </div>
      )}
    </header>
  );
}
