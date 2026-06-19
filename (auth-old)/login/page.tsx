import Link from "next/link";

import { LoginForm } from "./login-form";

interface Props {
  searchParams: Promise<{ callbackUrl?: string }>;
}

export default async function LoginPage({ searchParams }: Props) {
  const { callbackUrl } = await searchParams;

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="font-semibold text-2xl tracking-tight">Entrar</h1>
        <p className="text-muted-foreground text-sm">Acesse sua conta para gerenciar projetos e obras.</p>
      </div>
      <LoginForm callbackUrl={callbackUrl ?? "/dashboard/projects"} />
      <p className="text-center text-muted-foreground text-sm">
        Não tem uma conta?{" "}
        <Link href="/register" className="text-primary underline-offset-4 hover:underline">
          Criar conta
        </Link>
      </p>
    </div>
  );
}
