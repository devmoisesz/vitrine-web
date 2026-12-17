"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog } from "@base-ui/react/dialog";
import { ChevronRight, Mail, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api-client";
import { useUpdateProfile } from "@/features/profile/hooks/use-update-profile";
import type { Profile } from "@/features/profile/api/profile";

const schema = z.object({
  name: z.string().trim().min(1, "Informe seu nome."),
  email: z.string().trim().email("Informe um e-mail válido."),
});
type Values = z.infer<typeof schema>;
type EditableField = "name" | "email";

export function PersonalDataSection({
  profile,
  accessToken,
  onSuccess,
}: {
  profile: Profile;
  accessToken: string;
  onSuccess: (message: string) => void;
}) {
  const [activeField, setActiveField] = useState<EditableField | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: profile.user_name, email: profile.user_email },
  });
  const update = useUpdateProfile(accessToken);
  useEffect(
    () => form.reset({ name: profile.user_name, email: profile.user_email }),
    [profile, form],
  );

  function openEditor(field: EditableField) {
    form.reset({ name: profile.user_name, email: profile.user_email });
    form.clearErrors();
    setActiveField(field);
  }

  async function submit(values: Values) {
    form.clearErrors();
    try {
      await update.mutateAsync({
        name: values.name,
        ...(values.email !== profile.user_email.trim()
          ? { email: values.email }
          : {}),
      });
      form.reset(values);
      setActiveField(null);
      onSuccess("Dados atualizados.");
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Não foi possível atualizar seus dados.";
      form.setError(
        message.toLowerCase().includes("e-mail") ||
          message.toLowerCase().includes("email")
          ? "email"
          : "root",
        { message },
      );
    }
  }

  return (
    <>
      <section
        aria-labelledby="dados-pessoais"
        className="rounded-xl border border-border bg-white p-4 md:p-6"
      >
        <h2 id="dados-pessoais" className="font-display text-xl font-semibold">
          Informações pessoais
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Gerencie as informações vinculadas à sua conta.
        </p>
        <div className="mt-4 divide-y divide-border">
          <button
            type="button"
            onClick={() => openEditor("name")}
            className="flex min-h-16 w-full items-center gap-3 rounded-lg px-2 text-left transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
          >
            <UserRound aria-hidden="true" className="size-5 shrink-0 text-gray-500" />
            <span className="min-w-0 flex-1">
              <span className="block text-xs text-muted-foreground">Nome completo</span>
              <span className="mt-1 block truncate text-sm font-medium text-gray-900">
                {profile.user_name}
              </span>
            </span>
            <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-gray-400" />
          </button>
          <button
            type="button"
            onClick={() => openEditor("email")}
            className="flex min-h-16 w-full items-center gap-3 rounded-lg px-2 text-left transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
          >
            <Mail aria-hidden="true" className="size-5 shrink-0 text-gray-500" />
            <span className="min-w-0 flex-1">
              <span className="block text-xs text-muted-foreground">Endereço de e-mail</span>
              <span className="mt-1 block truncate text-sm font-medium text-gray-900">
                {profile.user_email}
              </span>
            </span>
            <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-gray-400" />
          </button>
        </div>
      </section>

      <Dialog.Root
        open={activeField !== null}
        onOpenChange={(open) => {
          if (!open) setActiveField(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-[70] bg-black/40" />
          <Dialog.Viewport className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <Dialog.Popup className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-xl border border-border bg-background p-5 shadow-xl outline-none md:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Dialog.Title className="font-display text-xl font-semibold">
                    {activeField === "name" ? "Editar nome completo" : "Editar endereço de e-mail"}
                  </Dialog.Title>
                  <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                    As alterações serão aplicadas à sua conta.
                  </Dialog.Description>
                </div>
                <Dialog.Close
                  render={<Button variant="ghost" size="sm" aria-label="Fechar edição" />}
                >
                  <X aria-hidden="true" />
                </Dialog.Close>
              </div>

              <form onSubmit={form.handleSubmit(submit)} className="mt-5 space-y-4">
                {activeField === "name" ? (
                  <label className="grid gap-2 text-sm font-medium">
                    Nome completo
                    <Input
                      {...form.register("name")}
                      autoComplete="name"
                      autoFocus
                      aria-invalid={Boolean(form.formState.errors.name)}
                    />
                    {form.formState.errors.name && (
                      <span className="text-sm text-destructive">
                        {form.formState.errors.name.message}
                      </span>
                    )}
                  </label>
                ) : (
                  <label className="grid gap-2 text-sm font-medium">
                    Endereço de e-mail
                    <Input
                      {...form.register("email")}
                      type="email"
                      autoComplete="email"
                      autoFocus
                      aria-invalid={Boolean(form.formState.errors.email)}
                    />
                    {form.formState.errors.email && (
                      <span className="text-sm text-destructive">
                        {form.formState.errors.email.message}
                      </span>
                    )}
                  </label>
                )}
                {form.formState.errors.root && (
                  <p className="text-sm text-destructive" role="alert">
                    {form.formState.errors.root.message}
                  </p>
                )}
                <div className="flex justify-end gap-2 pt-2">
                  <Dialog.Close render={<Button variant="secondary" />}>
                    Cancelar
                  </Dialog.Close>
                  <Button
                    type="submit"
                    disabled={update.isPending || !form.formState.isDirty}
                  >
                    {update.isPending ? "Salvando…" : "Salvar alterações"}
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
