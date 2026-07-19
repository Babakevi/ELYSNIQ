import { createFileRoute } from "@tanstack/react-router";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell, PageTitle, StatCard } from "@/components/elysniq/DashboardShell";
import { formatTZS } from "@/lib/elysniq-data";
import { LayoutDashboard, Building2, Users, BarChart3, Utensils, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/institution")({
  head: () => ({ meta: [{ title: "Institution — ELYSNIQ" }] }),
  component: InstitutionDashboard,
});

const nav = [
  { label: "Overview", path: "/institution", icon: <LayoutDashboard className="h-4 w-4" /> },
  { label: "Departments", path: "/institution", icon: <Building2 className="h-4 w-4" /> },
  { label: "Users", path: "/institution", icon: <Users className="h-4 w-4" /> },
  { label: "Cafeterias", path: "/institution", icon: <Utensils className="h-4 w-4" /> },
  { label: "Meal Programs", path: "/institution", icon: <FileText className="h-4 w-4" /> },
  { label: "Reports", path: "/institution", icon: <BarChart3 className="h-4 w-4" /> },
];

const departments = [
  { name: "College of Engineering", staff: 214, students: 3120, orders: 482 },
  { name: "College of Medicine", staff: 189, students: 2540, orders: 611 },
  { name: "School of Business", staff: 142, students: 4210, orders: 703 },
  { name: "Administration Block", staff: 96, students: 0, orders: 128 },
];

function InstitutionDashboard() {
  return (
    <ProtectedRoute roles={["institution_admin"]}>
      <DashboardShell nav={nav}>
        <PageTitle
          title="University of Dar es Salaam"
          subtitle="Cafeteria services — Week 42"
          actions={
            <Button variant="outline">
              <FileText className="h-4 w-4 mr-1" />
              Export report
            </Button>
          }
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="Active cafeterias"
            value="6"
            icon={<Utensils className="h-5 w-5" />}
            tone="primary"
          />
          <StatCard
            label="Meals served"
            value="12,480"
            delta="▲ 6.1%"
            icon={<Users className="h-5 w-5" />}
            tone="secondary"
          />
          <StatCard
            label="Weekly revenue"
            value={formatTZS(48200000)}
            icon={<BarChart3 className="h-5 w-5" />}
            tone="info"
          />
          <StatCard
            label="Departments"
            value="14"
            icon={<Building2 className="h-5 w-5" />}
            tone="warning"
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-bold mb-4">Departments</h2>
            <div className="space-y-3">
              {departments.map((d) => (
                <div
                  key={d.name}
                  className="flex items-center justify-between p-3 rounded-xl bg-muted/40"
                >
                  <div>
                    <p className="font-semibold text-sm">{d.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {d.staff} staff · {d.students.toLocaleString()} students
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{d.orders}</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      orders
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-bold mb-4">Consumption trend</h2>
            <div className="grid grid-cols-12 gap-1.5 h-56 items-end">
              {Array.from({ length: 12 }).map((_, i) => {
                const h = 30 + Math.sin(i / 2) * 25 + Math.random() * 30;
                return (
                  <div
                    key={i}
                    className="rounded-t-md bg-secondary/70"
                    style={{ height: `${h}%` }}
                  />
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground mt-3">Last 12 weeks · meals served</p>
          </div>
        </div>
      </DashboardShell>
    </ProtectedRoute>
  );
}
