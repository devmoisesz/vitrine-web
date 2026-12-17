"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { PersonalDataSection } from "@/components/profile/personal-data-section";
import { PasswordSection } from "@/components/profile/password-section";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useProfile } from "@/features/profile/hooks/use-profile";

function ProfileSkeleton() {
  return (
    <div role="status" aria-label="Carregando perfil" className="space-y-5">
      <div className="flex h-24 items-center gap-4 rounded-xl border border-border p-4">
        <div className="size-14 animate-pulse rounded-full bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-40 animate-pulse bg-muted" />
          <div className="h-3 w-56 max-w-full animate-pulse bg-muted" />
        </div>
      </div>
      <div className="h-52 animate-pulse rounded-xl border border-border bg-muted" />
      <div className="h-36 animate-pulse rounded-xl border border-border bg-muted" />
    </div>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, accessToken } = useAuth();
  const profile = useProfile(accessToken);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.replace("/login?next=/perfil");
  }, [authLoading, isAuthenticated, router]);
  useEffect(() => {
    if (!successMessage) return;
    const timeout = window.setTimeout(() => setSuccessMessage(""), 3000);
    return () => window.clearTimeout(timeout);
  }, [successMessage]);

  const retry = () => {
    void profile.refetch();
  };

  if (authLoading)
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="mx-auto max-w-4xl px-4 pt-4 pb-8 md:px-8 md:py-12">
          <ProfileSkeleton />
        </main>
      </div>
    );
  if (!isAuthenticated || !accessToken) return null;
  if (profile.isLoading)
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="mx-auto max-w-4xl px-4 pt-4 pb-8 md:px-8 md:py-12">
          <ProfileSkeleton />
        </main>
      </div>
    );
  if (profile.isError || !profile.data)
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="mx-auto max-w-4xl px-4 pt-4 pb-8 md:px-8 md:py-12">
          <div className="rounded-xl border border-dashed border-border p-8 text-center">
            <h1 className="font-display text-2xl font-semibold">
              Não foi possível carregar seu perfil
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Tente novamente em instantes.
            </p>
            <Button className="mt-6" onClick={retry}>
              Tentar novamente
            </Button>
          </div>
        </main>
      </div>
    );

  const showPassword = profile.data.provider === "LOCAL";
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-3xl space-y-5 px-4 pt-4 pb-8 md:px-8 md:py-12">
        <section className="flex min-w-0 items-center gap-4 rounded-xl border border-border bg-white p-4 md:p-6">
          <div
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-gray-100 font-display text-xl font-semibold text-gray-900"
          >
            {profile.data.user_name.trim().charAt(0).toUpperCase() || "?"}
          </div>
          <div className="min-w-0">
            <p className="eyebrow text-muted-foreground">Perfil</p>
            <h1 className="mt-1 truncate font-display text-xl font-semibold text-gray-900">
              {profile.data.user_name}
            </h1>
            <p className="mt-1 truncate text-sm text-muted-foreground">
              {profile.data.user_email}
            </p>
          </div>
        </section>
        {successMessage && (
          <p
            role="status"
            className="rounded-lg border border-border bg-muted px-4 py-3 text-sm"
          >
            {successMessage}
          </p>
        )}
        <div className="space-y-4">
          <PersonalDataSection
            profile={profile.data}
            accessToken={accessToken}
            onSuccess={setSuccessMessage}
          />
          {showPassword && (
            <PasswordSection
              accessToken={accessToken}
              onSuccess={setSuccessMessage}
            />
          )}
        </div>
      </main>
    </div>
  );
}
