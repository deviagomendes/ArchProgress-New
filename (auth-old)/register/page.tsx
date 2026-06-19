import Link from "next/link";

import { RegisterForm } from "./register-form";

export default async function RegisterPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="font-semibold text-2xl tracking-tight">Criar Conta</h1>
        <p className="text-muted-foreground text-sm">Cadastre-se para começar a gerenciar seus projetos.</p>
      </div>
      <RegisterForm />
      <p className="text-center text-muted-foreground text-sm">
        Já tem uma conta?{" "}
        <Link href="/login" className="text-primary underline-offset-4 hover:underline">
          Entrar
        </Link>
      </p>
    </div>
  );
}
