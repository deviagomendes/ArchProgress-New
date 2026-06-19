"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createInitialWorkspaceAction } from "@/features/auth/actions/create-initial-workspace";
import { authClient } from "@/lib/auth/client";

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);

    const form = new FormData(e.currentTarget);
    const name = form.get("name") as string;
    const email = form.get("email") as string;
    const password = form.get("password") as string;
    const company = form.get("company") as string;

    // 1. Sign up via Better Auth
    const { error: signUpError } = await authClient.signUp.email({
      name,
      email,
      password,
    });

    if (signUpError) {
      setPending(false);
      setError(signUpError.message ?? "Erro ao criar conta.");
      return;
    }

    // 2. Create initial workspace (tenant + ADMIN membership)
    const formData = new FormData();
    formData.set("company", company || name);

    const actionResult = await createInitialWorkspaceAction(null, formData);

    setPending(false);

    if (actionResult?.error) {
      setError("Erro ao criar escritório.");
      return;
    }

    router.push("/dashboard/projects");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nome completo</Label>
        <Input id="name" name="name" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" name="email" type="email" placeholder="seu@email.com" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Senha</Label>
        <Input id="password" name="password" type="password" required minLength={8} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="company">Nome do escritório</Label>
        <Input id="company" name="company" placeholder="Meu Escritório" />
      </div>
      {error && <p className="text-destructive text-xs">{error}</p>}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Criando conta..." : "Criar conta"}
      </Button>
    </form>
  );
}
