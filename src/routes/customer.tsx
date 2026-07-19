import { createFileRoute } from "@tanstack/react-router";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell, PageTitle, StatCard } from "@/components/elysniq/DashboardShell";
import { CAFETERIAS, MEALS, ORDERS, formatTZS } from "@/lib/elysniq-data";
import { Home, ShoppingBag, Heart, Clock, Utensils, Wallet, Star, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/customer")({
  head: () => ({ meta: [{ title: "Customer — ELYSNIQ" }] }),
  component: CustomerDashboard,
});

const nav = [
  { label: "Home", path: "/customer", icon: <Home className="h-4 w-4" /> },
  { label: "Cafeterias", path: "/customer", icon: <Utensils className="h-4 w-4" /> },
  { label: "Orders", path: "/customer", icon: <ShoppingBag className="h-4 w-4" /> },
  { label: "Favorites", path: "/customer", icon: <Heart className="h-4 w-4" /> },
  { label: "Wallet", path: "/customer", icon: <Wallet className="h-4 w-4" /> },
];

function CustomerDashboard() {
  return (
    <ProtectedRoute roles={["customer"]}>
      <DashboardShell nav={nav}>
        <PageTitle
          title="Good afternoon, Amina 👋"
          subtitle="What are you craving today?"
          actions={
            <Button className="bg-brand-gradient text-primary-foreground shadow-elegant">
              <Plus className="h-4 w-4 mr-1" />
              New order
            </Button>
          }
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="Wallet balance"
            value={formatTZS(45200)}
            icon={<Wallet className="h-5 w-5" />}
            tone="primary"
          />
          <StatCard
            label="Active orders"
            value="2"
            icon={<ShoppingBag className="h-5 w-5" />}
            tone="secondary"
          />
          <StatCard label="Favorites" value="12" icon={<Heart className="h-5 w-5" />} tone="info" />
          <StatCard
            label="Loyalty points"
            value="1,240"
            icon={<Star className="h-5 w-5" />}
            tone="warning"
          />
        </div>

        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Nearby cafeterias</h2>
            <Button variant="ghost" size="sm">
              See all
            </Button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CAFETERIAS.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border border-border bg-card overflow-hidden shadow-soft hover:shadow-elegant transition-all cursor-pointer"
              >
                <div className="h-24" style={{ backgroundImage: c.cover }} />
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold truncate">{c.name}</h3>
                    <span className="text-xs flex items-center gap-1 font-semibold">
                      <Star className="h-3 w-3 fill-warning text-warning" />
                      {c.rating}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{c.institution}</p>
                  <div className="mt-3 flex items-center gap-2 flex-wrap">
                    {c.categories.slice(0, 2).map((cat) => (
                      <Badge key={cat} variant="secondary" className="text-[10px]">
                        {cat}
                      </Badge>
                    ))}
                    <span className="text-xs text-muted-foreground ml-auto flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {c.eta}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-bold mb-4">Popular right now</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {MEALS.slice(0, 8).map((m) => (
              <div
                key={m.id}
                className="rounded-2xl border border-border bg-card p-4 shadow-soft hover:shadow-elegant transition-all"
              >
                <div className="h-24 rounded-xl bg-primary-soft grid place-items-center text-5xl">
                  {m.emoji}
                </div>
                <div className="mt-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold truncate">{m.name}</h3>
                    <p className="text-xs text-muted-foreground truncate">{m.description}</p>
                  </div>
                  <span className="text-xs flex items-center gap-0.5 shrink-0">
                    <Star className="h-3 w-3 fill-warning text-warning" />
                    {m.rating}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-bold text-sm">{formatTZS(m.price)}</span>
                  <Button size="sm" className="h-8 bg-brand-gradient text-primary-foreground">
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold mb-4">Recent orders</h2>
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Cafeteria</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {ORDERS.map((o) => (
                  <tr key={o.id} className="border-t border-border">
                    <td className="px-4 py-3 font-semibold">{o.code}</td>
                    <td className="px-4 py-3 text-muted-foreground">{o.cafeteria}</td>
                    <td className="px-4 py-3">{o.items}</td>
                    <td className="px-4 py-3 font-semibold">{formatTZS(o.total)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </DashboardShell>
    </ProtectedRoute>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "bg-warning/15 text-warning",
    preparing: "bg-info/15 text-info",
    ready: "bg-primary/15 text-primary",
    completed: "bg-muted text-muted-foreground",
    paid: "bg-secondary/15 text-secondary",
  };
  return (
    <span
      className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${map[status] || "bg-muted"}`}
    >
      {status}
    </span>
  );
}
