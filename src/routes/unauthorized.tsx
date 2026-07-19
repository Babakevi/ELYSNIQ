import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/elysniq/Logo";
import { ShieldOff } from "lucide-react";

export const Route = createFileRoute("/unauthorized")({
  head: () => ({ meta: [{ title: "Access denied — ELYSNIQ" }] }),
  component: UnauthorizedPage,
});

function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-background bg-mesh grid place-items-center p-6">
      <div className="max-w-md w-full text-center">
        <div className="mx-auto mb-6">
          <Logo />
        </div>
        <div className="mx-auto h-16 w-16 rounded-2xl bg-destructive/10 text-destructive grid place-items-center">
          <ShieldOff className="h-8 w-8" />
        </div>
        <h1 className="mt-6 text-3xl font-bold tracking-tight">Access denied</h1>
        <p className="mt-2 text-muted-foreground">
          Your role doesn't have permission to view this page. If you think this is a mistake,
          contact your institution administrator.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link to="/">
            <Button variant="outline">Go home</Button>
          </Link>
          <Link to="/auth/login">
            <Button className="bg-brand-gradient text-primary-foreground">Switch account</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
