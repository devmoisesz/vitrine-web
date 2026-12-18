"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Menu } from "@base-ui/react/menu";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { logout } from "@/features/auth/api/authenticate";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { isAdminRole, isCollaboratorRole } from "@/lib/roles";

type ProfileMenuProps = {
  triggerContent: ReactNode;
  triggerClassName: string;
  triggerAriaLabel: string;
  ariaCurrent?: "page";
  side?: "bottom" | "top";
  align?: "start" | "end";
  positionerClassName?: string;
  popupClassName?: string;
};

export function ProfileMenu({
  triggerContent,
  triggerClassName,
  triggerAriaLabel,
  ariaCurrent,
  side = "bottom",
  align = "end",
  positionerClassName = "z-[60]",
  popupClassName = "min-w-52 rounded-xl border border-gray-200 bg-white p-1 text-gray-900 shadow-lg outline-none",
}: ProfileMenuProps) {
  const router = useRouter();
  const { role } = useAuth();
  const dashboard = isAdminRole(role)
    ? { href: "/admin", label: "Painel do Admin" }
    : isCollaboratorRole(role)
      ? { href: "/painel", label: "Dashboard" }
      : null;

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
    <Menu.Root modal={false}>
      <Menu.Trigger
        aria-label={triggerAriaLabel}
        aria-current={ariaCurrent}
        className={triggerClassName}
      >
        {triggerContent}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          side={side}
          align={align}
          sideOffset={8}
          className={positionerClassName}
        >
          <Menu.Popup className={popupClassName}>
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
  );
}
