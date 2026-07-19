import { createFileRoute } from "@tanstack/react-router";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell, PageTitle, StatCard } from "@/components/elysniq/DashboardShell";
import { MEALS, ORDERS, formatTZS } from "@/lib/elysniq-data";
import {
  LayoutDashboard,
  Utensils,
  ShoppingBag,
  Tag,
  Users,
  BarChart3,
  Plus,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/vendor")({
  head: () => ({ meta: [{ title: "Vendor — ELYSNIQ" }] }),
  component: VendorDashboard,
});

const nav = [
  { label: "Dashboard", path: "/vendor", icon: <LayoutDashboard className="h-4 w-4" /> },
  { label: "Menu", path: "/vendor", icon: <Utensils className="h-4 w-4" /> },
  { label: "Orders", path: "/vendor", icon: <ShoppingBag className="h-4 w-4" /> },
  { label: "Promotions", path: "/vendor", icon: <Tag className="h-4 w-4" /> },
  { label: "Customers", path: "/vendor", icon: <Users className="h-4 w-4" /> },
  { label: "Analytics", path: "/vendor", icon: <BarChart3 className="h-4 w-4" /> },
];

function VendorDashboard() {
  return (
    <ProtectedRoute roles={["vendor"]}>
      <DashboardShell nav={nav}>
        <PageTitle
          title="Vendor overview"
          subtitle="Mlimani Central Cafe — Today's performance"
          actions={
            <Button className="bg-brand-gradient text-primary-foreground">
              <Plus className="h-4 w-4 mr-1" />
              Add meal
            </Button>
          }
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="Revenue today"
            value={formatTZS(2340000)}
            delta="▲ 8.2%"
            icon={<TrendingUp className="h-5 w-5" />}
            tone="primary"
          />
          <StatCard
            label="Orders"
            value="142"
            delta="▲ 12"
            icon={<ShoppingBag className="h-5 w-5" />}
            tone="secondary"
          />
          <StatCard
            label="Avg prep time"
            value="6.4 min"
            icon={<Utensils className="h-5 w-5" />}
            tone="info"
          />
          <StatCard
            label="Rating"
            value="4.8 ★"
            icon={<BarChart3 className="h-5 w-5" />}
            tone="warning"
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-bold">Sales this week</h2>
              <Badge variant="secondary">TZS</Badge>
            </div>
            <div className="grid grid-cols-7 gap-3 h-48 items-end">
              {[45, 62, 55, 78, 65, 90, 72].map((h, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <div
                    className="w-full rounded-t-lg bg-brand-gradient"
                    style={{ height: `${h}%` }}
                  />
                  <span className="text-[10px] text-muted-foreground">
                    {["M", "T", "W", "T", "F", "S", "S"][i]}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-bold mb-4">Top meals</h2>
            <ul className="space-y-3">
              {MEALS.slice(0, 5).map((m, i) => (
                <li key={m.id} className="flex items-center gap-3">
                  <span className="text-2xl">{m.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{m.name}</p>
                    <p className="text-xs text-muted-foreground">{40 - i * 5} sold</p>
                  </div>
                  <span className="text-sm font-bold">{formatTZS(m.price)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <section>
          <h2 className="text-xl font-bold mb-4">Live orders</h2>
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {ORDERS.map((o) => (
                  <tr key={o.id} className="border-t border-border">
                    <td className="px-4 py-3 font-semibold">{o.code}</td>
                    <td className="px-4 py-3">{o.customer}</td>
                    <td className="px-4 py-3">{o.items}</td>
                    <td className="px-4 py-3 font-semibold">{formatTZS(o.total)}</td>
                    <td className="px-4 py-3 text-muted-foreground">{o.time}</td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary" className="capitalize">
                        {o.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="outline">
                        Manage
                      </Button>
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
