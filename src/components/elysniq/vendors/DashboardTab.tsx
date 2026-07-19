import { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Building,
  Utensils,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  CreditCard,
  Percent,
  Timer,
  Star,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { formatTZS } from "@/lib/elysniq-data";
import type { Vendor, Cafeteria, Settlement } from "@/lib/elysniq-vendors-types";

interface DashboardTabProps {
  vendors: Vendor[];
  cafeterias: Cafeteria[];
  settlements: Settlement[];
  lastUpdated: string;
}

export function DashboardTab({ vendors, cafeterias, settlements, lastUpdated }: DashboardTabProps) {
  const metrics = useMemo(() => {
    const totalV = vendors.length;
    const activeV = vendors.filter((v) => v.status === "active").length;
    const inactiveV = vendors.filter((v) => v.status === "inactive").length;
    const suspendedV = vendors.filter((v) => v.status === "suspended").length;
    const pendingV = vendors.filter(
      (v) => v.verificationStatus === "pending" || v.verificationStatus === "under_review",
    ).length;
    const verifiedV = vendors.filter((v) => v.verificationStatus === "verified").length;
    const unverifiedV = totalV - verifiedV;

    const totalC = cafeterias.length;
    const activeC = cafeterias.filter((c) => c.status === "active").length;
    const inactiveC = cafeterias.filter((c) => c.status === "inactive").length;

    const todayOrders = cafeterias.reduce((acc, c) => acc + c.ordersToday, 0);
    const todayRevenue = cafeterias.reduce((acc, c) => acc + c.revenueToday, 0);
    const monthlyRevenue = todayRevenue * 28.5; // realistic simulation based on current day

    const pendingSettlements = settlements
      .filter((s) => s.status === "pending" || s.status === "processing")
      .reduce((acc, s) => acc + s.netAmount, 0);

    const completedSettlements = settlements
      .filter((s) => s.status === "completed")
      .reduce((acc, s) => acc + s.netAmount, 0);

    const ratedCafes = cafeterias.filter((c) => c.rating > 0);
    const avgRating = ratedCafes.length
      ? (ratedCafes.reduce((acc, c) => acc + c.rating, 0) / ratedCafes.length).toFixed(1)
      : "4.5";

    const avgPrep = cafeterias.length
      ? Math.round(cafeterias.reduce((acc, c) => acc + c.estPrepTime, 0) / cafeterias.length)
      : 12;

    return {
      totalV,
      activeV,
      inactiveV,
      suspendedV,
      pendingV,
      verifiedV,
      unverifiedV,
      totalC,
      activeC,
      inactiveC,
      todayOrders,
      todayRevenue,
      monthlyRevenue,
      pendingSettlements,
      completedSettlements,
      avgRating,
      avgPrep,
    };
  }, [vendors, cafeterias, settlements]);

  // Sparkline data coordinates helper
  const drawSparkline = (points: number[], color = "#64CE6C") => {
    const width = 100;
    const height = 30;
    const max = Math.max(...points);
    const min = Math.min(...points);
    const range = max - min || 1;

    const coords = points.map((p, i) => {
      const x = (i / (points.length - 1)) * width;
      const y = height - ((p - min) / range) * height;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    return (
      <svg className="w-24 h-8" viewBox={`0 0 ${width} ${height}`}>
        <polyline fill="none" stroke={color} strokeWidth="2" points={coords.join(" ")} />
      </svg>
    );
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* 1. Primary Operational Section */}
      <div>
        <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase mb-4">
          Core Vendor Status Overview
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            label="Total Vendors"
            value={metrics.totalV}
            icon={<Users className="h-5 w-5 text-primary" />}
            trend="+1 onboarding"
            trendType="up"
            sparkline={drawSparkline([8, 9, 8, 10, 11, 12, 12])}
            lastUpdated={lastUpdated}
          />
          <KPICard
            label="Active Vendors"
            value={metrics.activeV}
            icon={<CheckCircle className="h-5 w-5 text-emerald-500" />}
            trend="Stable 80%"
            trendType="neutral"
            sparkline={drawSparkline([7, 8, 8, 9, 9, 10, 10], "#10b981")}
            lastUpdated={lastUpdated}
          />
          <KPICard
            label="Pending Approvals"
            value={metrics.pendingV}
            icon={<Clock className="h-5 w-5 text-amber-500" />}
            trend="Needs Review"
            trendType="down"
            sparkline={drawSparkline([3, 2, 4, 3, 1, 2, 2], "#f59e0b")}
            lastUpdated={lastUpdated}
          />
          <KPICard
            label="Suspended / Inactive"
            value={metrics.suspendedV + metrics.inactiveV}
            icon={<XCircle className="h-5 w-5 text-rose-500" />}
            trend="No new flags"
            trendType="up"
            sparkline={drawSparkline([4, 3, 3, 2, 2, 1, 1], "#ef4444")}
            lastUpdated={lastUpdated}
          />
        </div>
      </div>

      {/* 2. Verification Status Group */}
      <div>
        <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase mb-4">
          Compliance & Verification
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <KPICard
            label="Verified Vendors"
            value={metrics.verifiedV}
            icon={<CheckCircle className="h-5 w-5 text-emerald-500" />}
            trend="82% Verified"
            trendType="up"
            sparkline={drawSparkline([5, 6, 6, 7, 8, 9, 9], "#10b981")}
            lastUpdated={lastUpdated}
          />
          <KPICard
            label="Unverified / Pending"
            value={metrics.unverifiedV}
            icon={<AlertTriangle className="h-5 w-5 text-orange-500" />}
            trend="Awaiting documents"
            trendType="neutral"
            sparkline={drawSparkline([4, 4, 3, 3, 2, 3, 3], "#f97316")}
            lastUpdated={lastUpdated}
          />
          <KPICard
            label="Registered Cafeterias"
            value={metrics.totalC}
            icon={<Utensils className="h-5 w-5 text-secondary" />}
            trend="Across 3 institutions"
            trendType="up"
            sparkline={drawSparkline([10, 12, 11, 13, 14, 15, 15], "#D46140")}
            lastUpdated={lastUpdated}
          />
        </div>
      </div>

      {/* 3. Operational Performance & Financials */}
      <div>
        <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase mb-4">
          Financial & Performance Indicators
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            label="Today's Orders"
            value={metrics.todayOrders}
            icon={<ShoppingBag className="h-5 w-5 text-indigo-500" />}
            trend="+12.4% vs yesterday"
            trendType="up"
            sparkline={drawSparkline([420, 480, 510, 490, 520, 540, 546], "#6366f1")}
            lastUpdated={lastUpdated}
          />
          <KPICard
            label="Today's Gross Revenue"
            value={formatTZS(metrics.todayRevenue)}
            icon={<DollarSign className="h-5 w-5 text-emerald-500" />}
            trend="+15.1% vs average"
            trendType="up"
            sparkline={drawSparkline([320, 350, 400, 380, 420, 460, 475], "#10b981")}
            lastUpdated={lastUpdated}
          />
          <KPICard
            label="Completed Payouts"
            value={formatTZS(metrics.completedSettlements)}
            icon={<CreditCard className="h-5 w-5 text-emerald-600" />}
            trend="Fully Disbursed"
            trendType="up"
            sparkline={drawSparkline([5, 5, 6, 6, 7, 7, 8], "#059669")}
            lastUpdated={lastUpdated}
          />
          <KPICard
            label="Pending Settlements"
            value={formatTZS(metrics.pendingSettlements)}
            icon={<Timer className="h-5 w-5 text-amber-500" />}
            trend="Awaiting clearance"
            trendType="neutral"
            sparkline={drawSparkline([3, 4, 2, 5, 3, 2, 4], "#d97706")}
            lastUpdated={lastUpdated}
          />
        </div>
      </div>

      {/* 4. Customer & Service Metrics */}
      <div>
        <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase mb-4">
          Customer Satisfaction & Service Level Agreements (SLA)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KPICard
            label="Customer Rating Average"
            value={`${metrics.avgRating} / 5.0`}
            icon={<Star className="h-5 w-5 fill-amber-400 text-amber-400" />}
            trend="95% positive feedback"
            trendType="up"
            sparkline={drawSparkline([4.2, 4.3, 4.4, 4.4, 4.5, 4.6, 4.6], "#f59e0b")}
            lastUpdated={lastUpdated}
          />
          <KPICard
            label="Avg. Preparation Time"
            value={`${metrics.avgPrep} mins`}
            icon={<Timer className="h-5 w-5 text-rose-500" />}
            trend="-2.1 mins (Faster)"
            trendType="up"
            sparkline={drawSparkline([15, 14, 14, 13, 13, 12, 12], "#f43f5e")}
            lastUpdated={lastUpdated}
          />
          <KPICard
            label="Cafeteria SLA Completion"
            value="98.4%"
            icon={<Activity className="h-5 w-5 text-emerald-500" />}
            trend="Under 1.5% cancel rate"
            trendType="up"
            sparkline={drawSparkline([97, 98, 97.5, 98.2, 98.4, 98.4, 98.4], "#10b981")}
            lastUpdated={lastUpdated}
          />
        </div>
      </div>
    </div>
  );
}

interface KPICardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend: string;
  trendType: "up" | "down" | "neutral";
  sparkline: React.ReactNode;
  lastUpdated: string;
}

function KPICard({ label, value, icon, trend, trendType, sparkline, lastUpdated }: KPICardProps) {
  const trendColor =
    trendType === "up"
      ? "text-emerald-500 bg-emerald-500/10"
      : trendType === "down"
        ? "text-rose-500 bg-rose-500/10"
        : "text-muted-foreground bg-muted";

  return (
    <Card className="shadow-soft hover:shadow-md transition-all duration-300 border-border overflow-hidden bg-card flex flex-col justify-between h-full">
      <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-muted-foreground tracking-wide uppercase">
              {label}
            </span>
            <h4 className="text-2xl font-black tracking-tight text-foreground select-all">
              {value}
            </h4>
          </div>
          <div className="h-10 w-10 rounded-xl bg-muted/60 flex items-center justify-center shrink-0 border border-border/40">
            {icon}
          </div>
        </div>

        {/* Bottom sparkline + trend */}
        <div className="flex items-end justify-between pt-2 border-t border-border/30">
          <div className="flex flex-col space-y-1.5">
            <div className="flex items-center gap-1.5">
              <span
                className={`text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-0.5 ${trendColor}`}
              >
                {trendType === "up" && <ArrowUpRight className="h-3 w-3" />}
                {trendType === "down" && <ArrowDownRight className="h-3 w-3" />}
                {trend}
              </span>
            </div>
            <span className="text-[10px] text-muted-foreground/80 font-mono">
              Updated: {lastUpdated}
            </span>
          </div>
          <div className="shrink-0">{sparkline}</div>
        </div>
      </CardContent>
    </Card>
  );
}
