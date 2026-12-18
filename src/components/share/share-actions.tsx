"use client";

import { Menu } from "@base-ui/react/menu";
import { Copy, MessageCircle, Share2 } from "lucide-react";
import { toast } from "sonner";

type ShareContentType = "loja" | "produto";

interface ShareActionsProps {
  type: ShareContentType;
  url: string;
  message: string;
}

const menuItemClassName =
  "flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm outline-none hover:bg-gray-100 data-[highlighted]:bg-gray-100";

export function ShareActions({ type, url, message }: ShareActionsProps) {
  const label = type === "loja" ? "Compartilhar loja" : "Compartilhar produto";
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${message}\n${url}`)}`;

  async function copyLink() {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard API indisponível");
      }

      await navigator.clipboard.writeText(url);
      toast.success("Link copiado!");
    } catch {
      toast.error("Não foi possível copiar o link.");
    }
  }

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className="inline-flex min-h-10 items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2">
        <Share2 aria-hidden="true" className="size-4" />
        {label}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="bottom" align="end" sideOffset={8} className="z-[70]">
          <Menu.Popup className="min-w-56 rounded-xl border border-border bg-background p-1 text-foreground shadow-lg outline-none">
            <Menu.Item onClick={() => void copyLink()} className={menuItemClassName}>
              <Copy aria-hidden="true" className="size-4" />
              Copiar link
            </Menu.Item>
            <Menu.Item
              render={<a href={whatsappUrl} target="_blank" rel="noopener noreferrer" />}
              className={menuItemClassName}
            >
              <MessageCircle aria-hidden="true" className="size-4" />
              Compartilhar pelo WhatsApp
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
