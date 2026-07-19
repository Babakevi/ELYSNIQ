import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Terminal,
  Shield,
  Bell,
  CheckSquare,
  Eye,
  RefreshCw,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import type { MenuAuditLog, MenuNotification } from "@/lib/elysniq-menus-types";
import { formatDistanceToNow } from "date-fns";

interface AuditLogsAndNotifTabProps {
  logs: MenuAuditLog[];
  notifications: MenuNotification[];
  onMarkRead: (id: string) => Promise<void>;
  onRefresh: () => void;
}

export function AuditLogsAndNotifTab({
  logs,
  notifications,
  onMarkRead,
  onRefresh,
}: AuditLogsAndNotifTabProps) {
  const [activeSubTab, setActiveSubTab] = useState<"audit" | "alerts">("audit");

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* LEFT: AUDIT LOG SELECTOR RAIL */}
      <Card className="border shadow-none h-fit bg-background">
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-xs uppercase font-black text-muted-foreground tracking-wider">
            Enterprise Logs Index
          </CardTitle>
          <CardDescription className="text-[11px]">
            Review automated diagnostic parameters.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-3 space-y-1">
          <button
            onClick={() => setActiveSubTab("audit")}
            className={`w-full text-left p-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
              activeSubTab === "audit"
                ? "bg-primary text-white"
                : "hover:bg-muted/40 text-foreground"
            }`}
          >
            <span className="flex items-center gap-2">
              <Shield className="h-4 w-4" /> Security Audit Logs
            </span>
            <Badge
              variant="outline"
              className={`font-mono text-[10px] ${activeSubTab === "audit" ? "text-white border-white" : ""}`}
            >
              {logs.length}
            </Badge>
          </button>

          <button
            onClick={() => setActiveSubTab("alerts")}
            className={`w-full text-left p-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
              activeSubTab === "alerts"
                ? "bg-primary text-white"
                : "hover:bg-muted/40 text-foreground"
            }`}
          >
            <span className="flex items-center gap-2">
              <Bell className="h-4 w-4" /> Operations Alerts
            </span>
            {unreadCount > 0 ? (
              <Badge className="bg-rose-500 text-white border-none text-[10px] font-black font-mono">
                {unreadCount} NEW
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className={`font-mono text-[10px] ${activeSubTab === "alerts" ? "text-white border-white" : ""}`}
              >
                {notifications.length}
              </Badge>
            )}
          </button>
        </CardContent>
      </Card>

      {/* RIGHT: TAB OUTPUT */}
      <Card className="lg:col-span-3 border shadow-none bg-background overflow-hidden">
        <CardHeader className="flex flex-row justify-between items-center pb-3 border-b border-border/40 bg-muted/20">
          <div>
            <CardTitle className="text-sm font-black uppercase text-foreground flex items-center gap-2">
              <Terminal className="h-4 w-4 text-primary" />
              {activeSubTab === "audit" ? "Security Action Trace" : "Notification Inbox"}
            </CardTitle>
            <CardDescription className="text-xs">
              {activeSubTab === "audit"
                ? "Irreversible digital record of menu alterations, price tweaks, and category CRUDs."
                : "Aggregated notifications for inventory shortages and health approvals."}
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onRefresh}
            title="Refresh database feed"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent className="p-0">
          {activeSubTab === "audit" ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/40 text-[9px] uppercase tracking-wider text-muted-foreground">
                  <TableRow>
                    <TableHead>Event Action</TableHead>
                    <TableHead>Modification Description</TableHead>
                    <TableHead>Actor Profile</TableHead>
                    <TableHead className="text-right">Time Logged</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="text-xs font-semibold">
                  {logs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                        No auditable telemetry matches registered.
                      </TableCell>
                    </TableRow>
                  ) : (
                    logs.map((log) => {
                      let badgeColor = "bg-primary/10 text-primary";
                      if (log.action.includes("DELETED"))
                        badgeColor = "bg-rose-500/10 text-rose-600";
                      else if (log.action.includes("CREATED"))
                        badgeColor = "bg-teal-500/10 text-teal-600";
                      else if (log.action.includes("PRICING"))
                        badgeColor = "bg-amber-500/10 text-amber-600";

                      return (
                        <TableRow key={log.id} className="hover:bg-muted/30">
                          <TableCell className="p-3">
                            <Badge
                              className={`border-none text-[9px] font-black uppercase ${badgeColor}`}
                            >
                              {log.action.replace("_", " ")}
                            </Badge>
                          </TableCell>
                          <TableCell className="p-3 text-foreground/80 max-w-sm">
                            {log.details}
                          </TableCell>
                          <TableCell className="p-3">
                            <div className="text-foreground">{log.userName}</div>
                            <div className="text-[9px] text-muted-foreground font-mono">
                              Role: {log.userRole.replace("_", " ")}
                            </div>
                          </TableCell>
                          <TableCell className="p-3 text-right font-mono text-muted-foreground text-[10px]">
                            {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="divide-y text-xs font-semibold">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  No notifications recorded.
                </div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-4 flex gap-3 transition-colors ${
                      notif.read ? "bg-background opacity-70" : "bg-primary/5 hover:bg-primary/10"
                    }`}
                  >
                    <div className="shrink-0 pt-0.5">
                      {notif.type === "warning" ? (
                        <AlertTriangle className="h-5 w-5 text-rose-500 animate-bounce" />
                      ) : (
                        <CheckSquare className="h-5 w-5 text-emerald-500" />
                      )}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between items-start gap-4">
                        <h4
                          className={`text-sm ${notif.read ? "font-bold text-muted-foreground" : "font-black text-foreground"}`}
                        >
                          {notif.title}
                        </h4>
                        <span className="font-mono text-[9px] text-muted-foreground shrink-0">
                          {formatDistanceToNow(new Date(notif.timestamp), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-foreground/80 font-medium">
                        {notif.message}
                      </p>
                      {!notif.read && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onMarkRead(notif.id)}
                          className="h-6 text-[10px] font-black text-primary hover:text-primary-hover px-0 gap-1"
                        >
                          Mark as Read <ArrowRight className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
