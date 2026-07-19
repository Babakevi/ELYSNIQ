import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  ArrowRightLeft,
  DollarSign,
  Download,
  Printer,
  ChevronDown,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { formatTZS } from "@/lib/elysniq-data";
import type { Settlement } from "@/lib/elysniq-vendors-types";

interface SettlementsTabProps {
  settlements: Settlement[];
  onSaveSettlement: (settlement: Settlement) => void;
  isSuperAdmin: boolean;
}

export function SettlementsTab({
  settlements,
  onSaveSettlement,
  isSuperAdmin,
}: SettlementsTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const revenueMetrics = useMemo(() => {
    const totalGross = settlements.reduce((acc, s) => acc + s.amount, 0);
    const totalCommission = settlements.reduce((acc, s) => acc + s.commission, 0);
    const totalNet = settlements.reduce((acc, s) => acc + s.netAmount, 0);

    const pendingDisbursals = settlements
      .filter((s) => s.status === "pending" || s.status === "processing")
      .reduce((acc, s) => acc + s.netAmount, 0);

    const completedPayouts = settlements
      .filter((s) => s.status === "completed")
      .reduce((acc, s) => acc + s.netAmount, 0);

    const averageOrderValue = 8200; // Realistic TZS average

    return {
      totalGross,
      totalCommission,
      totalNet,
      pendingDisbursals,
      completedPayouts,
      averageOrderValue,
    };
  }, [settlements]);

  const filteredSettlements = useMemo(() => {
    return settlements.filter((s) => {
      const matchesSearch =
        s.vendorName.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
        s.id.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
        s.bankAccountNumber.includes(searchQuery.trim());

      const matchesStatus = filterStatus === "all" || s.status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [settlements, searchQuery, filterStatus]);

  const getStatusBadge = (status: Settlement["status"]) => {
    switch (status) {
      case "completed":
        return (
          <Badge className="bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 border-none font-black gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" /> Settled
          </Badge>
        );
      case "processing":
        return (
          <Badge className="bg-blue-500/15 text-blue-600 hover:bg-blue-500/25 border-none font-black gap-1 animate-pulse">
            <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Processing
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 border-none font-black gap-1">
            <Clock className="h-3.5 w-3.5" /> Pending Approval
          </Badge>
        );
      case "failed":
        return (
          <Badge className="bg-rose-500/15 text-rose-600 hover:bg-rose-500/25 border-none font-black gap-1">
            <XCircle className="h-3.5 w-3.5" /> Failed Payout
          </Badge>
        );
      case "cancelled":
        return (
          <Badge className="bg-zinc-500/15 text-zinc-600 hover:bg-zinc-500/25 border-none font-black gap-1">
            <XCircle className="h-3.5 w-3.5" /> Cancelled
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleApproveSettlement = (s: Settlement) => {
    const updated: Settlement = {
      ...s,
      status: "completed",
      remarks: `Payout cleared and approved by Super Admin on ${new Date().toLocaleDateString()}. Interbank EFT successful.`,
      settlementDate: new Date().toISOString(),
    };
    onSaveSettlement(updated);
    toast.success(`Settlement ${s.id} cleared and released!`);
  };

  const handleRejectSettlement = (s: Settlement) => {
    const updated: Settlement = {
      ...s,
      status: "failed",
      remarks: "Super Admin rejected settlement: Requiring updated tax clearance certificates.",
    };
    onSaveSettlement(updated);
    toast.error(`Settlement ${s.id} rejected and locked.`);
  };

  const triggerCSVExport = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [
        "Settlement ID,Vendor Name,Bank/Wallet,Gross Amount,Commission,Net Amount,Payment Method,Settlement Date,Status",
        ...filteredSettlements.map(
          (s) =>
            `"${s.id}","${s.vendorName}","${s.bankName} - ${s.bankAccountNumber}",${s.amount},${s.commission},${s.netAmount},"${s.paymentMethod}","${s.settlementDate}","${s.status}"`,
        ),
      ].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "elysniq_revenue_settlements.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Settlements summary exported to CSV.");
  };

  return (
    <div className="space-y-6 animate-fade-in text-xs font-semibold">
      {/* Revenue Mini Dashboard Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-soft border-border/60 bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] text-muted-foreground uppercase font-black">
                Gross Transaction Volume
              </span>
              <h4 className="text-xl font-bold tracking-tight text-foreground">
                {formatTZS(revenueMetrics.totalGross)}
              </h4>
              <p className="text-[10px] text-muted-foreground">Cumulative platform orders</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <DollarSign className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-soft border-border/60 bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] text-muted-foreground uppercase font-black">
                Platform Commisions (10%)
              </span>
              <h4 className="text-xl font-bold tracking-tight text-secondary">
                {formatTZS(revenueMetrics.totalCommission)}
              </h4>
              <p className="text-[10px] text-muted-foreground">Covers network operational fees</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center">
              <ArrowRightLeft className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-soft border-border/60 bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] text-muted-foreground uppercase font-black">
                Completed Disbursements
              </span>
              <h4 className="text-xl font-bold tracking-tight text-emerald-600">
                {formatTZS(revenueMetrics.completedPayouts)}
              </h4>
              <p className="text-[10px] text-emerald-600/80">Disbursed to vendor accounts</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-soft border-border/60 bg-card">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] text-muted-foreground uppercase font-black">
                Pending Disbursements
              </span>
              <h4 className="text-xl font-bold tracking-tight text-amber-500">
                {formatTZS(revenueMetrics.pendingDisbursals)}
              </h4>
              <p className="text-[10px] text-muted-foreground">Awaiting cleared audit approval</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Clock className="h-5 w-5 animate-pulse" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Advanced search, filters, and export buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-muted/20 p-4 rounded-xl border border-border/40">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search settlements ID, vendor name, account..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 w-full"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="h-10 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs font-bold"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending Approval</option>
            <option value="processing">Processing</option>
            <option value="completed">Settled</option>
            <option value="failed">Failed Payout</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={triggerCSVExport}
            className="h-10 gap-1.5 font-bold"
          >
            <Download className="h-4 w-4" /> Export CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="h-10 gap-1.5 font-bold"
          >
            <Printer className="h-4 w-4" /> Print Receipts
          </Button>
        </div>
      </div>

      {/* Settlements Directory Datatable */}
      <div className="rounded-xl border border-border bg-card shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/30 text-xs font-black tracking-wider text-muted-foreground uppercase">
                <th className="p-4">Settlement ID</th>
                <th className="p-4">Vendor Partner</th>
                <th className="p-4">Bank / Wallet Destination</th>
                <th className="p-4 text-right">Gross Total</th>
                <th className="p-4 text-right text-secondary">Commission (10%)</th>
                <th className="p-4 text-right text-primary">Net payout</th>
                <th className="p-4">Status</th>
                <th className="p-4">Settlement Date</th>
                {isSuperAdmin && <th className="p-4 text-center">Clearance Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {filteredSettlements.length > 0 ? (
                filteredSettlements.map((s) => (
                  <tr key={s.id} className="hover:bg-muted/10 transition-colors">
                    <td className="p-4 font-mono font-bold text-foreground">{s.id}</td>
                    <td className="p-4">
                      <div className="font-bold text-foreground">{s.vendorName}</div>
                      <div className="text-[10px] text-muted-foreground uppercase font-mono mt-0.5">
                        ID: {s.vendorId}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="font-medium text-foreground">{s.bankName}</div>
                      <div className="text-muted-foreground font-mono mt-0.5">
                        {s.bankAccountNumber}
                      </div>
                    </td>
                    <td className="p-4 text-right font-bold text-foreground">
                      {formatTZS(s.amount)}
                    </td>
                    <td className="p-4 text-right font-bold text-secondary">
                      {formatTZS(s.commission)}
                    </td>
                    <td className="p-4 text-right font-black text-emerald-600">
                      {formatTZS(s.netAmount)}
                    </td>
                    <td className="p-4">{getStatusBadge(s.status)}</td>
                    <td className="p-4 text-muted-foreground font-mono">
                      {new Date(s.settlementDate).toLocaleString("en-TZ", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                    {isSuperAdmin && (
                      <td className="p-4 text-center">
                        {s.status === "pending" || s.status === "processing" ? (
                          <div className="flex gap-1.5 justify-center">
                            <Button
                              onClick={() => handleApproveSettlement(s)}
                              className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold h-7 px-2 text-[10px]"
                            >
                              Approve
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => handleRejectSettlement(s)}
                              className="text-rose-600 hover:bg-rose-500/10 font-bold h-7 px-2 text-[10px]"
                            >
                              Reject
                            </Button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-muted-foreground italic">Cleared</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={isSuperAdmin ? 9 : 8}
                    className="p-8 text-center text-muted-foreground"
                  >
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <AlertTriangle className="h-8 w-8 text-muted-foreground/50" />
                      <p className="font-semibold">No settlement cycles recorded.</p>
                      <p className="text-[11px]">
                        Pending order completion before next automatic settlement trigger.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
