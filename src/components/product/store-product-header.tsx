"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useState, type SyntheticEvent } from "react";
import type { StoreSummary } from "@/types/catalog";
import { getStoreInitials } from "@/components/store/store-utils";

function getLogoColor(image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 32;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;

  try {
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    const colors = new Map<number, { count: number; red: number; green: number; blue: number }>();
    let mostCommon: { count: number; red: number; green: number; blue: number } | null = null;
    let mostCommonColor: { count: number; red: number; green: number; blue: number } | null = null;

    for (let index = 0; index < data.length; index += 4) {
      const [red, green, blue, alpha] = data.slice(index, index + 4);
      if (alpha < 200) continue;

      const key = (red << 16) | (green << 8) | blue;
      const current = colors.get(key) ?? { count: 0, red, green, blue };
      current.count += 1;
      colors.set(key, current);
      if (!mostCommon || current.count > mostCommon.count) mostCommon = current;

      const highest = Math.max(red, green, blue);
      const lowest = Math.min(red, green, blue);
      const saturation = highest === 0 ? 0 : (highest - lowest) / highest;
      if (saturation >= 0.18 && (!mostCommonColor || current.count > mostCommonColor.count)) {
        mostCommonColor = current;
      }
    }

    const color = mostCommonColor ?? mostCommon;
    if (!color) return null;

    const luminance = (0.2126 * color.red + 0.7152 * color.green + 0.0722 * color.blue) / 255;
    return {
      background: `rgb(${color.red} ${color.green} ${color.blue})`,
      foreground: luminance > 0.55 ? "#111827" : "#ffffff",
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === "SecurityError") return null;
    throw error;
  }
}

export function StoreProductHeader({ store }: { store: StoreSummary }) {
  const logoUrl = store.logo_url ?? store.logo_image_url;
  const [logoColor, setLogoColor] = useState<ReturnType<typeof getLogoColor>>(null);

  function handleLogoLoad(event: SyntheticEvent<HTMLImageElement>) {
    setLogoColor(getLogoColor(event.currentTarget));
  }

  return (
    <header
      data-slot="store-product-banner"
      className="relative mb-7 flex h-28 w-full items-center bg-gray-100 px-3 md:mb-9 md:h-36 md:px-8"
      style={logoColor ? { backgroundColor: logoColor.background } : undefined}
    >
      <Link
        href={`/loja/${encodeURIComponent(store.slug)}/produtos`}
        aria-label="Voltar ao catálogo"
        className="z-10 flex min-h-12 min-w-12 max-w-[42%] items-center gap-1.5 rounded-md px-2 text-xs font-medium text-gray-800 transition-colors hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-offset-2 sm:gap-2 sm:text-sm md:max-w-none md:px-3"
        style={logoColor ? { color: logoColor.foreground } : undefined}
      >
        <ArrowLeft aria-hidden="true" className="size-4 shrink-0" />
        <span className="min-w-0 truncate text-sm md:hidden">{store.name}</span>
        <span className="hidden md:inline">Voltar ao catálogo</span>
      </Link>

      <div
        data-slot="store-product-logo"
        className="absolute -bottom-12 right-4 flex size-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-white text-base font-semibold text-gray-700 shadow-md sm:-bottom-14 sm:right-6 sm:size-28 md:-bottom-16 md:right-10 md:size-32 xl:size-36"
      >
        {logoUrl ? (
          <Image
            src={logoUrl}
            alt={`Logo da ${store.name}`}
            fill
            unoptimized
            crossOrigin="anonymous"
            onLoad={handleLogoLoad}
            sizes="144px"
            className="object-cover"
          />
        ) : (
          <span aria-label={store.name}>{getStoreInitials(store.name)}</span>
        )}
      </div>
    </header>
  );
}
