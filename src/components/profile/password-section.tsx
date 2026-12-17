"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog } from "@base-ui/react/dialog";
import { ChevronRight, ShieldCheck, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { setAccessToken } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useChangePassword } from "@/features/profile/hooks/use-change-password";

const schema = z
  .object({
    currentPassword: z.string().min(1, "Informe sua senha atual."),
    newPassword: z
      .string()
      .min(8, "A nova senha deve ter pelo menos 8 caracteres."),
    confirmation: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmation, {
    path: ["confirmation"],
    message: "As senhas não coincidem.",
  });
type Values = z.infer<typeof schema>;

export function PasswordSection({
  accessToken,
  onSuccess,
}: {
  accessToken: string;
  onSuccess: (message: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: "", newPassword: "", confirmation: "" },
  });
  const changePassword = useChangePassword(accessToken);
  async function submit(values: Values) {
    form.clearErrors();
    try {
      await changePassword.mutateAsync(values);
      form.reset();
      onSuccess("Senha atualizada.");
      toast.success("Senha atualizada. Entre novamente com sua nova senha.");
      setAccessToken(null);
      router.replace("/login");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Não foi possível alterar a senha.";
      form.setError(
        message.toLowerCase().includes("atual") ||
          message.toLowerCase().includes("incorrect")
          ? "currentPassword"
          : "root",
        { message },
      );
    }
  }
  const field = (name: keyof Values, label: string, autoComplete: string) => (
    <label className="grid gap-2 text-sm font-medium">
      {label}
      <Input
        type="password"
        autoComplete={autoComplete}
        {...form.register(name)}
        aria-invalid={Boolean(form.formState.errors[name])}
      />
      {form.formState.errors[name] && (
        <span className="text-sm text-destructive" role="alert">
          {form.formState.errors[name]?.message}
        </span>
      )}
    </label>
  );
  return (
    <>
      <section
        aria-labelledby="seguranca"
        className="rounded-xl border border-border bg-white p-4 md:p-6"
      >
        <h2 id="seguranca" className="font-display text-xl font-semibold">
          Segurança
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Gerencie a proteção da sua conta.
        </p>
        <button
          type="button"
          onClick={() => {
            form.reset();
            form.clearErrors();
            setIsOpen(true);
          }}
          className="mt-4 flex min-h-16 w-full items-center gap-3 rounded-lg px-2 text-left transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
        >
          <ShieldCheck aria-hidden="true" className="size-5 shrink-0 text-gray-500" />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-gray-900">
              Senha de acesso
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">
              Mantenha sua conta protegida.
            </span>
          </span>
          <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-gray-400" />
        </button>
      </section>

      <Dialog.Root
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) setIsOpen(false);
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-[70] bg-black/40" />
          <Dialog.Viewport className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <Dialog.Popup className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-xl border border-border bg-background p-5 shadow-xl outline-none md:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Dialog.Title className="font-display text-xl font-semibold">
                    Atualizar senha
                  </Dialog.Title>
                  <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                    Confirme sua senha atual para proteger a alteração.
                  </Dialog.Description>
                </div>
                <Dialog.Close
                  render={<Button variant="ghost" size="sm" aria-label="Fechar edição de senha" />}
                >
                  <X aria-hidden="true" />
                </Dialog.Close>
              </div>

              <form onSubmit={form.handleSubmit(submit)} className="mt-5 grid gap-4">
                {field("currentPassword", "Senha atual", "current-password")}
                {field("newPassword", "Nova senha", "new-password")}
                {field("confirmation", "Confirmar nova senha", "new-password")}
                {form.formState.errors.root && (
                  <p className="text-sm text-destructive" role="alert">
                    {form.formState.errors.root.message}
                  </p>
                )}
                <div className="flex justify-end gap-2 pt-2">
                  <Dialog.Close render={<Button variant="secondary" />}>
                    Cancelar
                  </Dialog.Close>
                  <Button type="submit" disabled={changePassword.isPending}>
                    {changePassword.isPending ? "Atualizando…" : "Atualizar senha"}
                  </Button>
                </div>
              </form>
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
