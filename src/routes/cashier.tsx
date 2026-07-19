import { createFileRoute } from "@tanstack/react-router";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell, PageTitle, StatCard } from "@/components/elysniq/DashboardShell";
import { ORDERS, formatTZS } from "@/lib/elysniq-data";
import { CreditCard, Wallet, Receipt, QrCode, Banknote, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/cashier")({
  head: () => ({ meta: [{ title: "Cashier — ELYSNIQ" }] }),
  component: CashierDashboard,
});

const nav = [
  { label: "Register", path: "/cashier", icon: <CreditCard className="h-4 w-4" /> },
  { label: "Transactions", path: "/cashier", icon: <Receipt className="h-4 w-4" /> },
  { label: "Wallet", path: "/cashier", icon: <Wallet className="h-4 w-4" /> },
  { label: "QR Pickup", path: "/cashier", icon: <QrCode className="h-4 w-4" /> },
  { label: "Cash drawer", path: "/cashier", icon: <Banknote className="h-4 w-4" /> },
];

function CashierDashboard() {
  return (
    <ProtectedRoute roles={["cashier"]}>
      <DashboardShell nav={nav}>
        <PageTitle title="Cashier station" subtitle="Confirm payments & handoff pickups" />

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="Today's collected"
            value={formatTZS(1820000)}
            icon={<Wallet className="h-5 w-5" />}
            tone="primary"
          />
          <StatCard
            label="Transactions"
            value="86"
            icon={<Receipt className="h-5 w-5" />}
            tone="secondary"
          />
          <StatCard
            label="Awaiting payment"
            value="4"
            icon={<CreditCard className="h-5 w-5" />}
            tone="warning"
          />
          <StatCard
            label="Cash drawer"
            value={formatTZS(420000)}
            icon={<Banknote className="h-5 w-5" />}
            tone="info"
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-2xl border border-border bg-card overflow-hidden">
            <div className="p-5 border-b border-border flex items-center justify-between">
              <h2 className="font-bold">Pending checkouts</h2>
              <Badge variant="secondary">Live</Badge>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Method</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {ORDERS.map((o, i) => (
                  <tr key={o.id} className="border-t border-border">
                    <td className="px-5 py-3 font-semibold">{o.code}</td>
                    <td className="px-5 py-3">{o.customer}</td>
                    <td className="px-5 py-3 font-bold">{formatTZS(o.total)}</td>
                    <td className="px-5 py-3">
                      <Badge variant="outline">
                        {["M-Pesa", "Tigo Pesa", "Card", "Cash", "Wallet"][i % 5]}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Button size="sm" className="h-8 bg-brand-gradient text-primary-foreground">
                        <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                        Confirm
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-bold mb-4">Quick checkout</h2>
            <div className="rounded-xl bg-muted/40 p-6 text-center">
              <div className="mx-auto h-32 w-32 rounded-2xl bg-card border-2 border-dashed border-border grid place-items-center">
                <QrCode className="h-16 w-16 text-muted-foreground" />
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Scan customer's ELYSNIQ QR to fetch their cart.
              </p>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm">
                <Banknote className="h-4 w-4 mr-1" />
                Cash
              </Button>
              <Button variant="outline" size="sm">
                <CreditCard className="h-4 w-4 mr-1" />
                Card
              </Button>
              <Button variant="outline" size="sm">
                M-Pesa
              </Button>
              <Button variant="outline" size="sm">
                Tigo Pesa
              </Button>
            </div>
          </div>
        </div>
      </DashboardShell>
    </ProtectedRoute>
  );
}
