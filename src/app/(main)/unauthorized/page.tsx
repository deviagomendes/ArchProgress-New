import Link from "next/link";

import { Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mx-auto inline-flex items-center justify-center rounded-2xl bg-primary/10 p-4">
            <Lock className="size-8 text-primary" />
          </div>
          <CardTitle className="text-3xl tracking-tight sm:text-4xl">Acesso Negado</CardTitle>
          <CardDescription className="text-base">
            Você não tem permissão para visualizar o conteúdo solicitado.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Entre em contato com o administrador do escritório se acredita que isso é um erro.
          </p>
        </CardContent>
        <CardFooter className="justify-center">
          <Button asChild>
            <Link href="/dashboard/projects" prefetch={false}>
              Ir para os Projetos
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
