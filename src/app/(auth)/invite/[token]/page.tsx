import { headers } from "next/headers";
import Link from "next/link";

import { AlertCircle, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getInvitationPreview } from "@/features/invitations/repository/invitation-repository";
import { getSession } from "@/lib/auth";

import { AcceptInviteForm } from "./accept-invite-form";

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [invitation, session] = await Promise.all([getInvitationPreview(token), getSession(await headers())]);
  const callbackUrl = `/invite/${token}`;

  if (!invitation) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col justify-center">
        <Card>
          <CardHeader>
            <div className="flex size-9 items-center justify-center rounded-md border bg-muted text-muted-foreground">
              <AlertCircle className="size-5" />
            </div>
            <CardTitle>Convite não encontrado</CardTitle>
            <CardDescription>Confira o link recebido ou solicite um novo convite ao escritório.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const isUnavailable = invitation.status !== "PENDING" || invitation.expiresAt.getTime() <= Date.now();
  const isLoggedIn = Boolean(session?.user);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-center">
      <Card>
        <CardHeader>
          <div className="flex size-9 items-center justify-center rounded-md border bg-muted text-muted-foreground">
            <CheckCircle2 className="size-5" />
          </div>
          <CardTitle>{invitation.type === "CLIENT" ? "Acesse seu portal" : "Entre no escritório"}</CardTitle>
          <CardDescription>
            {invitation.tenantName} convidou {invitation.email} para usar o ArchProgress.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isUnavailable ? (
            <p className="text-muted-foreground text-sm">Este convite expirou ou já foi utilizado.</p>
          ) : isLoggedIn ? (
            <AcceptInviteForm token={token} />
          ) : (
            <div className="grid gap-2">
              <Button asChild>
                <Link href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}>Entrar para aceitar</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`}>
                  Criar conta com este e-mail
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
