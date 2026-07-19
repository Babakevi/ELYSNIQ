import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/elysniq/Logo";

interface Props {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: Props) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <aside className="hidden lg:flex flex-col justify-between p-10 bg-brand-gradient text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-30" />
        <div className="relative">
          <Logo size="md" />
        </div>
        <div className="relative">
          <h2 className="text-5xl font-black tracking-tight leading-tight">
            Eat Smarter.
            <br />
            Order Faster.
          </h2>
          <p className="mt-4 text-primary-foreground/85 max-w-md">
            One secure identity across every ELYSNIQ cafeteria, kitchen and institution — with
            enterprise-grade RBAC.
          </p>
          <ul className="mt-8 space-y-2 text-sm text-primary-foreground/80">
            <li>• Argon2 password hashing · JWT + refresh tokens</li>
            <li>• Device recognition & suspicious-login alerts</li>
            <li>• Full audit trail across all admin actions</li>
          </ul>
        </div>
        <div className="relative text-xs text-primary-foreground/70">
          © {new Date().getFullYear()} ELYSNIQ · Dar es Salaam · All prices in TZS
        </div>
      </aside>

      <main className="flex flex-col p-6 lg:p-10 bg-background">
        <div className="flex items-center justify-between lg:hidden mb-6">
          <Logo />
          <Link to="/" className="text-sm text-muted-foreground">
            Back to site
          </Link>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-md">
            <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
            {subtitle && <p className="text-muted-foreground mt-1.5 text-sm">{subtitle}</p>}
            <div className="mt-6">{children}</div>
            {footer && <div className="mt-6 text-sm text-center">{footer}</div>}
          </div>
        </div>
      </main>
    </div>
  );
}
