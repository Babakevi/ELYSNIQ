import { createFileRoute, Link } from "@tanstack/react-router";
import { Logo } from "@/components/elysniq/Logo";
import { Button } from "@/components/ui/button";
import { ROLES, CAFETERIAS, formatTZS } from "@/lib/elysniq-data";
import {
  ArrowRight,
  Utensils,
  Building2,
  ShieldCheck,
  BarChart3,
  Clock,
  Sparkles,
  CheckCircle2,
  Star,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 h-16 flex items-center justify-between">
          <Logo />
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground">
              Features
            </a>
            <a href="#roles" className="hover:text-foreground">
              Roles
            </a>
            <a href="#cafeterias" className="hover:text-foreground">
              Cafeterias
            </a>
            <Link to="/design-system" className="hover:text-foreground">
              Design
            </Link>
            <a href="#pricing" className="hover:text-foreground">
              Pricing
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/auth/login">
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link to="/auth/login">
              <Button
                size="sm"
                className="bg-brand-gradient text-primary-foreground shadow-elegant"
              >
                Get started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative bg-mesh overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-20 lg:py-28 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Enterprise cafeteria platform
            </div>
            <h1 className="mt-6 text-5xl lg:text-7xl font-black tracking-tight leading-[0.95]">
              Eat <span className="text-gradient">Smarter.</span>
              <br />
              Order <span className="text-gradient">Faster.</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-lg">
              ELYSNIQ powers cafeterias in universities, hospitals, offices and government
              institutions across Tanzania — from ordering to kitchen, cashier to analytics.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/auth/login">
                <Button
                  size="lg"
                  className="bg-brand-gradient text-primary-foreground shadow-elegant"
                >
                  Start ordering <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/customer">
                <Button size="lg" variant="outline">
                  Explore demo
                </Button>
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-6 text-sm text-muted-foreground">
              {["Multi-tenant SaaS", "Role-based access", "Real-time orders", "TZS payments"].map(
                (f) => (
                  <div key={f} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" /> {f}
                  </div>
                ),
              )}
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative">
            <div className="absolute -inset-6 bg-brand-gradient opacity-20 blur-3xl rounded-full" />
            <div className="relative rounded-3xl border border-border bg-card shadow-elegant p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs text-muted-foreground">Today's revenue</p>
                  <p className="text-3xl font-bold">{formatTZS(4820000)}</p>
                  <p className="text-xs text-success mt-1">▲ 12.4% vs yesterday</p>
                </div>
                <div className="h-12 w-12 rounded-2xl bg-brand-gradient grid place-items-center shadow-glow">
                  <BarChart3 className="h-6 w-6 text-primary-foreground" />
                </div>
              </div>
              <div className="grid grid-cols-7 gap-2 h-32 items-end">
                {[40, 65, 45, 80, 55, 90, 70].map((h, i) => (
                  <div
                    key={i}
                    className="rounded-t-lg bg-brand-gradient opacity-80"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3">
                {[
                  { l: "Orders", v: "1,284", t: "primary" },
                  { l: "Prep time", v: "6.2m", t: "secondary" },
                  { l: "Rating", v: "4.8★", t: "info" },
                ].map((s) => (
                  <div key={s.l} className="rounded-xl bg-muted/60 p-3">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {s.l}
                    </p>
                    <p className="text-lg font-bold mt-0.5">{s.v}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Roles */}
      <section id="roles" className="max-w-7xl mx-auto px-4 lg:px-8 py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-secondary">One platform</p>
          <h2 className="mt-2 text-4xl font-bold tracking-tight">
            Built for every role in your food ecosystem
          </h2>
        </div>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ROLES.map((r) => (
            <Link
              key={r.id}
              to={r.path}
              className="group rounded-2xl border border-border bg-card p-6 hover:border-primary/50 hover:shadow-elegant transition-all"
            >
              <div className="flex items-center justify-between">
                <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary grid place-items-center">
                  <Utensils className="h-5 w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </div>
              <h3 className="mt-4 text-lg font-bold">{r.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{r.tagline}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-muted/30 border-y border-border">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-primary">
              Enterprise-grade
            </p>
            <h2 className="mt-2 text-4xl font-bold tracking-tight">
              Everything a modern cafeteria needs
            </h2>
          </div>
          <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                i: Utensils,
                t: "Menu & Categories",
                d: "Rich menus, healthy meals, international kitchens & promotions.",
              },
              {
                i: Clock,
                t: "Real-time Orders",
                d: "From cart to pickup, live status updates for every stakeholder.",
              },
              {
                i: ShieldCheck,
                t: "RBAC & Audit",
                d: "Role-based access, JWT auth, session security, full audit trail.",
              },
              {
                i: BarChart3,
                t: "Deep Analytics",
                d: "Revenue, prep times, popular meals, cafeteria performance.",
              },
              {
                i: Building2,
                t: "Multi-institution",
                d: "Universities, hospitals, offices — one tenant, many outlets.",
              },
              {
                i: Sparkles,
                t: "Future-ready",
                d: "KDS, delivery, wallet, loyalty & AI recommendations built-in.",
              },
            ].map((f) => (
              <div key={f.t} className="rounded-2xl bg-card border border-border p-6 shadow-soft">
                <div className="h-11 w-11 rounded-xl bg-secondary/10 text-secondary grid place-items-center">
                  <f.i className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-bold text-lg">{f.t}</h3>
                <p className="text-sm text-muted-foreground mt-1">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cafeterias */}
      <section id="cafeterias" className="max-w-7xl mx-auto px-4 lg:px-8 py-20">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-secondary">
              Live on ELYSNIQ
            </p>
            <h2 className="mt-2 text-4xl font-bold tracking-tight">Cafeterias serving today</h2>
          </div>
          <Link to="/customer">
            <Button variant="outline">Browse all</Button>
          </Link>
        </div>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CAFETERIAS.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl overflow-hidden border border-border bg-card shadow-soft hover:shadow-elegant transition-all"
            >
              <div className="h-32 w-full" style={{ backgroundImage: c.cover }} />
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold truncate">{c.name}</h3>
                  <span className="flex items-center gap-1 text-xs font-semibold">
                    <Star className="h-3 w-3 fill-warning text-warning" />
                    {c.rating}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground truncate mt-0.5">{c.institution}</p>
                <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {c.eta}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section id="pricing" className="max-w-7xl mx-auto px-4 lg:px-8 py-20">
        <div className="relative overflow-hidden rounded-3xl bg-brand-gradient p-10 lg:p-16 shadow-elegant">
          <div className="relative z-10 max-w-2xl">
            <h2 className="text-4xl lg:text-5xl font-black text-primary-foreground tracking-tight">
              Ready to modernize your cafeteria?
            </h2>
            <p className="mt-4 text-primary-foreground/80 text-lg">
              Join institutions across Tanzania streamlining meals with ELYSNIQ. Setup in minutes,
              all payments in TZS.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/auth/login">
                <Button
                  size="lg"
                  variant="secondary"
                  className="bg-card text-foreground hover:bg-card/90"
                >
                  Start free trial <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/admin">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
                >
                  Explore admin
                </Button>
              </Link>
            </div>
          </div>
          <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-secondary/40 blur-3xl" />
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10 flex flex-wrap items-center justify-between gap-4">
          <Logo size="sm" />
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} ELYSNIQ. All prices in TZS.
          </p>
        </div>
      </footer>
    </div>
  );
}
