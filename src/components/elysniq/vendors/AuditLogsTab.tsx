import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Search,
  FileClock,
  User,
  ShieldAlert,
  Server,
  Calendar,
  Layers,
  ArrowRight,
  ShieldCheck,
  Building,
} from "lucide-react";
import type { VendorAuditLog } from "@/lib/elysniq-vendors-types";

interface AuditLogsTabProps {
  logs: VendorAuditLog[];
}

export function AuditLogsTab({ logs }: AuditLogsTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterAction, setFilterAction] = useState("all");

  const sortedLogs = useMemo(() => {
    return [...logs].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );
  }, [logs]);

  const filteredLogs = useMemo(() => {
    return sortedLogs.filter((l) => {
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        l.action.toLowerCase().includes(query) ||
        l.targetId.toLowerCase().includes(query) ||
        l.actorName.toLowerCase().includes(query) ||
        (l.changes && JSON.stringify(l.changes).toLowerCase().includes(query));

      const matchesAction = filterAction === "all" || l.action.toLowerCase().includes(filterAction);

      return matchesSearch && matchesAction;
    });
  }, [sortedLogs, searchQuery, filterAction]);

  const getActionColor = (action: string) => {
    const act = action.toLowerCase();
    if (act.includes("create") || act.includes("register") || act.includes("onboard")) {
      return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
    }
    if (act.includes("approve") || act.includes("verify") || act.includes("settle")) {
      return "bg-blue-500/10 text-blue-600 border-blue-500/20";
    }
    if (act.includes("suspend") || act.includes("reject") || act.includes("delete")) {
      return "bg-rose-500/10 text-rose-600 border-rose-500/20";
    }
    return "bg-zinc-500/10 text-zinc-600 border-zinc-500/20";
  };

  return (
    <div className="space-y-6 animate-fade-in text-xs font-semibold">
      {/* Search and Quick Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-muted/20 p-4 rounded-xl border border-border/40">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search audit actions, entity IDs, actors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 w-full"
            />
          </div>
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="h-10 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs font-bold"
          >
            <option value="all">All Operations</option>
            <option value="create">Creations (CREATE)</option>
            <option value="update">Updates (UPDATE)</option>
            <option value="approve">Approvals (APPROVE)</option>
            <option value="reject">Rejections (REJECT)</option>
            <option value="delete">Deletions (DELETE)</option>
          </select>
        </div>
      </div>

      {/* Timeline view card list */}
      <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
        {filteredLogs.length > 0 ? (
          filteredLogs.map((l) => (
            <Card
              key={l.id}
              className="shadow-soft hover:shadow-md transition-all border-border bg-card"
            >
              <CardContent className="p-4 flex flex-col sm:flex-row items-start justify-between gap-4">
                {/* Audit Action header */}
                <div className="flex gap-3 items-start">
                  <div className="h-9 w-9 rounded-xl bg-muted border border-border flex items-center justify-center shrink-0">
                    <FileClock className="h-4.5 w-4.5 text-muted-foreground" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className={`font-black uppercase text-[9px] ${getActionColor(l.action)}`}
                      >
                        {l.action}
                      </Badge>
                      <span className="font-mono text-muted-foreground text-[10px]">
                        Target ID:{" "}
                        <span className="font-bold text-foreground select-all">{l.targetId}</span>
                      </span>
                    </div>
                    <p className="text-foreground font-medium text-xs leading-relaxed mt-1">
                      {l.changes && l.changes.notes
                        ? l.changes.notes
                        : `Logged operational mutation cycle on target element.`}
                    </p>

                    {/* Metadata indicators */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1 font-bold">
                        <User className="h-3.5 w-3.5" /> Actor: {l.actorName} ({l.actorRole})
                      </span>
                      <span className="flex items-center gap-1 font-mono">
                        <Server className="h-3.5 w-3.5" /> IP Address: {l.ipAddress || "127.0.0.1"}
                      </span>
                      <span className="flex items-center gap-1 font-mono">
                        <Calendar className="h-3.5 w-3.5" /> Timestamp:{" "}
                        {new Date(l.timestamp).toLocaleString("en-TZ")}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Changes parameters comparison preview */}
                {l.changes && Object.keys(l.changes).filter((k) => k !== "notes").length > 0 && (
                  <div className="p-2.5 rounded-lg bg-muted/40 border border-border/40 font-mono text-[9px] text-muted-foreground w-full sm:w-64 overflow-x-auto shrink-0 max-h-24">
                    <div className="font-black text-[8px] text-foreground uppercase tracking-wider mb-1.5 border-b border-border/30 pb-0.5">
                      Delta State parameters
                    </div>
                    {Object.entries(l.changes)
                      .filter(([k]) => k !== "notes")
                      .map(([key, value]) => (
                        <div
                          key={key}
                          className="flex justify-between items-center gap-1.5 leading-normal"
                        >
                          <span className="font-bold text-foreground">{key}:</span>
                          <span className="truncate text-right">{JSON.stringify(value)}</span>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="p-12 text-center text-muted-foreground bg-card border border-dashed border-border rounded-2xl">
            <div className="flex flex-col items-center justify-center space-y-2">
              <ShieldAlert className="h-10 w-10 text-muted-foreground/50" />
              <p className="font-semibold">No operational audit logs indexed.</p>
              <p className="text-[11px]">
                System action entries will render in chronological realtime pipelines.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
