import { createFileRoute } from "@tanstack/react-router";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell, PageTitle, StatCard } from "@/components/elysniq/DashboardShell";
import { ORDERS, formatTZS } from "@/lib/elysniq-data";
import { ChefHat, Clock, CheckCircle2, Timer, Utensils, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/kitchen")({
  head: () => ({ meta: [{ title: "Kitchen — ELYSNIQ" }] }),
  component: KitchenDashboard,
});

const nav = [
  { label: "Queue", path: "/kitchen", icon: <ChefHat className="h-4 w-4" /> },
  { label: "Preparing", path: "/kitchen", icon: <Timer className="h-4 w-4" /> },
  { label: "Ready", path: "/kitchen", icon: <CheckCircle2 className="h-4 w-4" /> },
  { label: "Recipes", path: "/kitchen", icon: <Utensils className="h-4 w-4" /> },
  { label: "Checklist", path: "/kitchen", icon: <ListChecks className="h-4 w-4" /> },
];

function KitchenDashboard() {
  const columns = [
    { title: "Pending", key: "pending", tone: "warning" },
    { title: "Preparing", key: "preparing", tone: "info" },
    { title: "Ready", key: "ready", tone: "primary" },
  ] as const;

  return (
    <ProtectedRoute roles={["kitchen"]}>
      <DashboardShell nav={nav}>
        <PageTitle title="Kitchen Display" subtitle="Real-time order queue" />

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="In queue"
            value="8"
            icon={<Clock className="h-5 w-5" />}
            tone="warning"
          />
          <StatCard label="Preparing" value="5" icon={<Timer className="h-5 w-5" />} tone="info" />
          <StatCard
            label="Ready for pickup"
            value="3"
            icon={<CheckCircle2 className="h-5 w-5" />}
            tone="primary"
          />
          <StatCard
            label="Avg prep"
            value="6.4 min"
            icon={<ChefHat className="h-5 w-5" />}
            tone="secondary"
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {columns.map((col) => {
            const orders = ORDERS.filter((o) => o.status === col.key);
            return (
              <div key={col.key} className="rounded-2xl bg-muted/30 border border-border p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold">{col.title}</h3>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-card font-semibold">
                    {orders.length || Math.floor(Math.random() * 4 + 1)}
                  </span>
                </div>
                <div className="space-y-3">
                  {(orders.length ? orders : ORDERS.slice(0, 2)).map((o) => (
                    <div
                      key={o.id + col.key}
                      className="rounded-xl bg-card border border-border p-4 shadow-soft"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold">{o.code}</span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {o.time}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {o.customer} · {o.cafeteria}
                      </p>
                      <div className="mt-3 space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Ugali & Nyama Choma × 1</span>
                          <span className="text-muted-foreground">🥩</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Fresh Juice × 2</span>
                          <span className="text-muted-foreground">🥤</span>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between pt-3 border-t border-border">
                        <span className="text-sm font-bold">{formatTZS(o.total)}</span>
                        <Button size="sm" className="h-8 bg-brand-gradient text-primary-foreground">
                          {col.key === "pending"
                            ? "Start"
                            : col.key === "preparing"
                              ? "Mark ready"
                              : "Handoff"}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </DashboardShell>
    </ProtectedRoute>
  );
}
