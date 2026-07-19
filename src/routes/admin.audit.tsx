import { createFileRoute } from "@tanstack/react-router";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell, PageTitle } from "@/components/elysniq/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AUDIT_LOG } from "@/lib/auth/auth-context";
import {
  Users,
  Shield,
  LayoutDashboard,
  FileClock,
  Search,
  Download,
  Building2,
  ChefHat,
  Utensils,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/audit")({
  head: () => ({ meta: [{ title: "Audit logs — ELYSNIQ" }] }),
  component: AuditPage,
});

const nav = [
  { label: "Overview", path: "/admin", icon: <LayoutDashboard className="h-4 w-4" /> },
  { label: "Institutions", path: "/admin/institutions", icon: <Building2 className="h-4 w-4" /> },
  { label: "Vendors", path: "/admin/vendors", icon: <ChefHat className="h-4 w-4" /> },
  { label: "Menus", path: "/admin/menus", icon: <Utensils className="h-4 w-4" /> },
  { label: "Users", path: "/admin/users", icon: <Users className="h-4 w-4" /> },
  { label: "Roles", path: "/admin/roles", icon: <Shield className="h-4 w-4" /> },
  { label: "Audit logs", path: "/admin/audit", icon: <FileClock className="h-4 w-4" /> },
];

function AuditPage() {
  return (
    <ProtectedRoute roles={["super_admin", "support"]}>
      <DashboardShell nav={nav}>
        <AuditContent />
      </DashboardShell>
    </ProtectedRoute>
  );
}

function AuditContent() {
  const toneMap = {
    info: "bg-info/15 text-info",
    warning: "bg-warning/15 text-warning",
    critical: "bg-destructive/15 text-destructive",
  };
  return (
    <>
      <PageTitle
        title="Audit logs"
        subtitle="Full trail of security-sensitive actions across the platform"
        actions={
          <Button variant="outline" onClick={() => toast.success("Log export queued")}>
            <Download className="h-4 w-4 mr-1" />
            Export CSV
          </Button>
        }
      />

      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="p-4 border-b border-border flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search actor, action, IP, target…" className="pl-9" />
          </div>
          <Badge variant="outline">Retention: 90 days</Badge>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Severity</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Target</th>
              <th className="px-4 py-3">IP</th>
              <th className="px-4 py-3">Device</th>
              <th className="px-4 py-3">When</th>
            </tr>
          </thead>
          <tbody>
            {AUDIT_LOG.map((a) => (
              <tr key={a.id} className="border-t border-border">
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${toneMap[a.severity]}`}
                  >
                    {a.severity}
                  </span>
                </td>
                <td className="px-4 py-3 font-semibold">{a.actor}</td>
                <td className="px-4 py-3">
                  <code className="text-xs">{a.action}</code>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{a.target ?? "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{a.ip}</td>
                <td className="px-4 py-3 text-muted-foreground">{a.device}</td>
                <td className="px-4 py-3 text-muted-foreground">{a.at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
