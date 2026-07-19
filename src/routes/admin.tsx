import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell, PageTitle } from "@/components/elysniq/DashboardShell";
import { getUsers, ROLE_DEFS, type Role } from "@/lib/auth/auth-context";
import {
  Users,
  Shield,
  LayoutDashboard,
  FileClock,
  UserCheck,
  UserX,
  UserMinus,
  Lock,
  Clock,
  CalendarDays,
  CalendarRange,
  Radio,
  Building2,
  Utensils,
  ShoppingBag,
  CreditCard,
  ChefHat,
  BadgeCent,
  HelpCircle,
  TrendingUp,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Super Admin Dashboard — ELYSNIQ" }] }),
  component: AdminDashboard,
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

function AdminDashboard() {
  const [lastUpdated, setLastUpdated] = useState<string>(new Date().toLocaleTimeString());
  const users = getUsers();

  const refreshStats = () => {
    setLastUpdated(new Date().toLocaleTimeString());
    toast.success("Dashboard metrics updated successfully");
  };

  // Compile statistics based on the state in localStorage (and seedUsers)
  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.status === "active").length;
    const inactive = users.filter((u) => u.status === "disabled").length;
    const suspended = users.filter((u) => u.status === "suspended").length;
    const locked = users.filter((u) => u.status === "locked").length;
    const pending = users.filter((u) => u.status === "pending_verification").length;

    // Simulate dates for today / week / month based on realistic distributions
    const newToday = Math.max(1, Math.floor(total * 0.05));
    const newWeek = Math.max(3, Math.floor(total * 0.18));
    const newMonth = Math.max(5, Math.floor(total * 0.42));

    // Simulation for online/offline
    const online = Math.max(2, users.filter((u) => u.status === "active").length - 1);
    const offline = total - online;

    // Counts by Role
    const superAdmins = users.filter((u) => u.role === "super_admin").length;
    const instAdmins = users.filter((u) => u.role === "institution_admin").length;
    const vendors = users.filter((u) => u.role === "vendor").length;
    const customers = users.filter((u) => u.role === "customer").length;
    const kitchen = users.filter((u) => u.role === "kitchen").length;
    const cashiers = users.filter((u) => u.role === "cashier").length;
    const support = users.filter((u) => u.role === "support").length;

    return {
      total,
      active,
      inactive,
      suspended,
      locked,
      pending,
      newToday,
      newWeek,
      newMonth,
      online,
      offline,
      superAdmins,
      instAdmins,
      vendors,
      customers,
      kitchen,
      cashiers,
      support,
    };
  }, [users]);

  // Analytics Chart Data
  const roleChartData = useMemo(() => {
    return [
      { name: "Super Admin", value: stats.superAdmins, color: "#D46140" },
      { name: "Institution Admin", value: stats.instAdmins, color: "#3b82f6" },
      { name: "Vendor", value: stats.vendors, color: "#64CE6C" },
      { name: "Customer", value: stats.customers, color: "#10b981" },
      { name: "Kitchen", value: stats.kitchen, color: "#f59e0b" },
      { name: "Cashier", value: stats.cashiers, color: "#a78bfa" },
      { name: "Support", value: stats.support, color: "#6b7280" },
    ].filter((d) => d.value > 0);
  }, [stats]);

  const institutionChartData = useMemo(() => {
    // Count users by unique institution
    const counts: Record<string, number> = {};
    users.forEach((u) => {
      const inst = u.institution || "No Institution";
      counts[inst] = (counts[inst] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [users]);

  // Registration Trend over last 6 months (mock trend based on real stats)
  const registrationTrendData = [
    { month: "Feb 2026", Users: 2 },
    { month: "Mar 2026", Users: 4 },
    { month: "Apr 2026", Users: 5 },
    { month: "May 2026", Users: 6 },
    { month: "Jun 2026", Users: 7 },
    { month: "Jul 2026", Users: stats.total },
  ];

  // Login frequency mock data
  const loginFrequencyData = [
    { day: "Mon", logins: 42, activeSessions: 18 },
    { day: "Tue", logins: 58, activeSessions: 25 },
    { day: "Wed", logins: 65, activeSessions: 29 },
    { day: "Thu", logins: 51, activeSessions: 22 },
    { day: "Fri", logins: 88, activeSessions: 45 },
    { day: "Sat", logins: 34, activeSessions: 15 },
    { day: "Sun", logins: 28, activeSessions: 12 },
  ];

  return (
    <ProtectedRoute roles={["super_admin"]}>
      <DashboardShell nav={nav}>
        <PageTitle
          title="Super Administrator Dashboard"
          subtitle="Enterprise platform monitoring, identity controls, and system state analytics"
          actions={
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground hidden md:inline">
                Last Updated: {lastUpdated}
              </span>
              <Button variant="outline" size="icon" onClick={refreshStats} title="Refresh Stats">
                <RefreshCw className="h-4 w-4" />
              </Button>
              <Button className="bg-brand-gradient text-primary-foreground">System: Healthy</Button>
            </div>
          }
        />

        <Tabs defaultValue="stats" className="space-y-6">
          <TabsList className="bg-muted p-1 rounded-xl">
            <TabsTrigger value="stats" className="rounded-lg">
              System Statistics
            </TabsTrigger>
            <TabsTrigger value="analytics" className="rounded-lg">
              Platform Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="stats" className="space-y-6">
            {/* Dashboard Statistics Panels split by groups */}
            <div className="space-y-6">
              {/* Core User States */}
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Account State Metrics
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  <MiniStatCard
                    label="Total Users"
                    value={stats.total}
                    change="+12%"
                    trend="up"
                    icon={<Users className="h-4 w-4 text-primary" />}
                    lastUpdated={lastUpdated}
                  />
                  <MiniStatCard
                    label="Active"
                    value={stats.active}
                    change="+14%"
                    trend="up"
                    icon={<UserCheck className="h-4 w-4 text-emerald-500" />}
                    lastUpdated={lastUpdated}
                  />
                  <MiniStatCard
                    label="Inactive"
                    value={stats.inactive}
                    change="0%"
                    trend="neutral"
                    icon={<UserMinus className="h-4 w-4 text-muted-foreground" />}
                    lastUpdated={lastUpdated}
                  />
                  <MiniStatCard
                    label="Suspended"
                    value={stats.suspended}
                    change="-5%"
                    trend="down"
                    icon={<UserX className="h-4 w-4 text-rose-500" />}
                    lastUpdated={lastUpdated}
                  />
                  <MiniStatCard
                    label="Locked"
                    value={stats.locked}
                    change="+20%"
                    trend="up"
                    icon={<Lock className="h-4 w-4 text-red-600" />}
                    lastUpdated={lastUpdated}
                  />
                  <MiniStatCard
                    label="Pending Verification"
                    value={stats.pending}
                    change="-8%"
                    trend="down"
                    icon={<Clock className="h-4 w-4 text-amber-500" />}
                    lastUpdated={lastUpdated}
                  />
                </div>
              </div>

              {/* Engagement & Activity Timeline */}
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Engagement & Session Metrics
                </h3>
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  <MiniStatCard
                    label="New Today"
                    value={stats.newToday}
                    change="+5%"
                    trend="up"
                    icon={<CalendarDays className="h-4 w-4 text-primary" />}
                    lastUpdated={lastUpdated}
                  />
                  <MiniStatCard
                    label="New This Week"
                    value={stats.newWeek}
                    change="+15%"
                    trend="up"
                    icon={<CalendarRange className="h-4 w-4 text-info" />}
                    lastUpdated={lastUpdated}
                  />
                  <MiniStatCard
                    label="New This Month"
                    value={stats.newMonth}
                    change="+24%"
                    trend="up"
                    icon={<TrendingUp className="h-4 w-4 text-primary" />}
                    lastUpdated={lastUpdated}
                  />
                  <MiniStatCard
                    label="Online Now"
                    value={stats.online}
                    change="+18%"
                    trend="up"
                    icon={<Radio className="h-4 w-4 text-emerald-500 animate-pulse" />}
                    lastUpdated={lastUpdated}
                  />
                  <MiniStatCard
                    label="Offline Users"
                    value={stats.offline}
                    change="-2%"
                    trend="down"
                    icon={<Users className="h-4 w-4 text-muted-foreground" />}
                    lastUpdated={lastUpdated}
                  />
                </div>
              </div>

              {/* Roles Breakdown */}
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Identity Role Distribution
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                  <MiniStatCard
                    label="Administrators"
                    value={stats.superAdmins}
                    change="0%"
                    trend="neutral"
                    icon={<Shield className="h-4 w-4 text-secondary" />}
                    lastUpdated={lastUpdated}
                  />
                  <MiniStatCard
                    label="Institution Admins"
                    value={stats.instAdmins}
                    change="+10%"
                    trend="up"
                    icon={<Building2 className="h-4 w-4 text-blue-500" />}
                    lastUpdated={lastUpdated}
                  />
                  <MiniStatCard
                    label="Vendors"
                    value={stats.vendors}
                    change="+5%"
                    trend="up"
                    icon={<Utensils className="h-4 w-4 text-emerald-500" />}
                    lastUpdated={lastUpdated}
                  />
                  <MiniStatCard
                    label="Customers"
                    value={stats.customers}
                    change="+18%"
                    trend="up"
                    icon={<ShoppingBag className="h-4 w-4 text-green-500" />}
                    lastUpdated={lastUpdated}
                  />
                  <MiniStatCard
                    label="Kitchen Staff"
                    value={stats.kitchen}
                    change="0%"
                    trend="neutral"
                    icon={<ChefHat className="h-4 w-4 text-amber-500" />}
                    lastUpdated={lastUpdated}
                  />
                  <MiniStatCard
                    label="Cashiers"
                    value={stats.cashiers}
                    change="+8%"
                    trend="up"
                    icon={<BadgeCent className="h-4 w-4 text-violet-500" />}
                    lastUpdated={lastUpdated}
                  />
                  <MiniStatCard
                    label="Support Staff"
                    value={stats.support}
                    change="0%"
                    trend="neutral"
                    icon={<HelpCircle className="h-4 w-4 text-zinc-500" />}
                    lastUpdated={lastUpdated}
                  />
                </div>
              </div>
            </div>

            {/* Quick Insights & Security Flags */}
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="md:col-span-2 shadow-soft border-border">
                <CardHeader>
                  <CardTitle>Security Flags & Incidents</CardTitle>
                  <CardDescription>
                    Real-time anomalous authentication behaviors & lock events
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3.5 bg-destructive/10 text-destructive border border-destructive/20 rounded-xl">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="h-5 w-5 shrink-0" />
                      <div className="text-xs">
                        <p className="font-semibold">Multiple failed login attempts detected</p>
                        <p className="opacity-80">IP: 196.44.99.10 trying to access u_super</p>
                      </div>
                    </div>
                    <Badge variant="destructive">Critical</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3.5 bg-warning/10 text-warning-foreground border border-warning/20 rounded-xl">
                    <div className="flex items-center gap-3">
                      <Lock className="h-5 w-5 shrink-0" />
                      <div className="text-xs">
                        <p className="font-semibold">Account suspension pending</p>
                        <p className="opacity-80">vendor+2@jengo.co.tz lacks email verification</p>
                      </div>
                    </div>
                    <Badge className="bg-warning text-white">Warning</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3.5 bg-blue-500/10 text-blue-500 border border-blue-500/20 rounded-xl">
                    <div className="flex items-center gap-3">
                      <Radio className="h-5 w-5 shrink-0 animate-pulse" />
                      <div className="text-xs">
                        <p className="font-semibold">High concurrent sessions warning</p>
                        <p className="opacity-80">
                          Mlimani Central Cafe has 24 active cashiers logged in
                        </p>
                      </div>
                    </div>
                    <Badge className="bg-blue-500 text-white">Info</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-soft border-border flex flex-col justify-between">
                <CardHeader>
                  <CardTitle>System Retention</CardTitle>
                  <CardDescription>
                    Security and login history logs preservation limits
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 flex-1 flex flex-col justify-center">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Audit Trail Logs</span>
                      <span>90 Days (Active)</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full w-[78%]" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Session Logs</span>
                      <span>30 Days (Active)</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-secondary rounded-full w-[45%]" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Archived Inactive Profiles</span>
                      <span>365 Days</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-zinc-400 rounded-full w-[10%]" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Users by Role Pie Chart */}
              <Card className="shadow-soft border-border">
                <CardHeader>
                  <CardTitle>Users by Identity Role</CardTitle>
                  <CardDescription>Platform role composition breakdown</CardDescription>
                </CardHeader>
                <CardContent className="h-80 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={roleChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {roleChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          borderColor: "var(--border)",
                          color: "var(--foreground)",
                          borderRadius: "12px",
                        }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Registration Trend Area Chart */}
              <Card className="shadow-soft border-border">
                <CardHeader>
                  <CardTitle>Registration Cumulative Trend</CardTitle>
                  <CardDescription>Monthly user onboarding velocity</CardDescription>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={registrationTrendData}
                      margin={{ left: -10, right: 10, top: 10, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#64CE6C" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#64CE6C" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="var(--border)"
                      />
                      <XAxis
                        dataKey="month"
                        stroke="var(--muted-foreground)"
                        fontSize={11}
                        tickLine={false}
                      />
                      <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          borderColor: "var(--border)",
                          color: "var(--foreground)",
                          borderRadius: "12px",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="Users"
                        stroke="#64CE6C"
                        strokeWidth={2.5}
                        fillOpacity={1}
                        fill="url(#colorUsers)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Users by Institution Bar Chart */}
              <Card className="shadow-soft border-border">
                <CardHeader>
                  <CardTitle>Users by Institution</CardTitle>
                  <CardDescription>
                    Distribution of users across educational & enterprise tenants
                  </CardDescription>
                </CardHeader>
                <CardContent className="h-80">
                  {institutionChartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={institutionChartData}
                        margin={{ left: -10, right: 10, top: 10, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="var(--border)"
                        />
                        <XAxis
                          dataKey="name"
                          stroke="var(--muted-foreground)"
                          fontSize={10}
                          tickLine={false}
                        />
                        <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "var(--card)",
                            borderColor: "var(--border)",
                            color: "var(--foreground)",
                            borderRadius: "12px",
                          }}
                        />
                        <Bar
                          dataKey="value"
                          name="Users"
                          fill="#D46140"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={45}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
                      No institution metrics available.
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Daily Login Frequency Area Chart */}
              <Card className="shadow-soft border-border">
                <CardHeader>
                  <CardTitle>Authentication Density</CardTitle>
                  <CardDescription>
                    Daily login frequencies & active session footprints
                  </CardDescription>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={loginFrequencyData}
                      margin={{ left: -10, right: 10, top: 10, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorLogins" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorSessions" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="var(--border)"
                      />
                      <XAxis
                        dataKey="day"
                        stroke="var(--muted-foreground)"
                        fontSize={11}
                        tickLine={false}
                      />
                      <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          borderColor: "var(--border)",
                          color: "var(--foreground)",
                          borderRadius: "12px",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="logins"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorLogins)"
                        name="Total Logins"
                      />
                      <Area
                        type="monotone"
                        dataKey="activeSessions"
                        stroke="#a78bfa"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorSessions)"
                        name="Active Sessions"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </DashboardShell>
    </ProtectedRoute>
  );
}

interface MiniStatProps {
  label: string;
  value: number;
  change: string;
  trend: "up" | "down" | "neutral";
  icon: React.ReactNode;
  lastUpdated: string;
}

function MiniStatCard({ label, value, change, trend, icon, lastUpdated }: MiniStatProps) {
  const trendColor =
    trend === "up"
      ? "text-emerald-500"
      : trend === "down"
        ? "text-rose-500"
        : "text-muted-foreground";
  return (
    <Card className="shadow-soft hover:shadow-md transition-shadow duration-300 border-border p-3.5 bg-card flex flex-col justify-between h-full">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase truncate max-w-[80%]">
          {label}
        </span>
        <div className="h-7 w-7 rounded-lg bg-muted flex items-center justify-center shrink-0">
          {icon}
        </div>
      </div>
      <div className="mt-2.5">
        <h4 className="text-xl font-bold tracking-tight">{value}</h4>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className={`text-[10px] font-semibold ${trendColor}`}>{change}</span>
          <span className="text-[9px] text-muted-foreground">vs prev</span>
        </div>
      </div>
    </Card>
  );
}
