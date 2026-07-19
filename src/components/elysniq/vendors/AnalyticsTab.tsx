import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import { TrendingUp, Activity, Award, Clock, PieChart as PieIcon, HelpCircle } from "lucide-react";

export function AnalyticsTab() {
  // --- Beautiful Seed Datasets for Recharts Views ---

  const revenueTrendData = [
    { day: "Mon", Revenue: 1840000, Orders: 245 },
    { day: "Tue", Revenue: 2130000, Orders: 289 },
    { day: "Wed", Revenue: 2450000, Orders: 312 },
    { day: "Thu", Revenue: 1980000, Orders: 275 },
    { day: "Fri", Revenue: 2980000, Orders: 390 },
    { day: "Sat", Revenue: 1540000, Orders: 198 },
    { day: "Sun", Revenue: 950000, Orders: 124 },
  ];

  const popularMealsData = [
    { name: "Ugali & Beef Choma", sales: 485, color: "#64CE6C" },
    { name: "Pilau ya Kuku", sales: 392, color: "#D46140" },
    { name: "Green Power Bowl", sales: 210, color: "#3b82f6" },
    { name: "Chapati Beans Wrap", sales: 189, color: "#a78bfa" },
    { name: "Mandazi Cardamom", sales: 154, color: "#f59e0b" },
  ];

  const peakHoursData = [
    { hour: "08:00 (Breakfast)", traffic: 240 },
    { hour: "10:00", traffic: 110 },
    { hour: "12:00 (Lunch)", traffic: 580 },
    { hour: "13:00", traffic: 620 },
    { hour: "15:00", traffic: 150 },
    { hour: "17:00 (Dinner)", traffic: 310 },
    { hour: "19:00", traffic: 410 },
    { hour: "21:00", traffic: 90 },
  ];

  const cafeteriaRankData = [
    { name: "UDSM Main Cafeteria", rating: 4.8, revenue: 1840000 },
    { name: "MUHAS Doctors Mess", rating: 4.9, revenue: 2130000 },
    { name: "UDSM CPAS Annex", rating: 4.2, revenue: 780000 },
    { name: "Cargill Dining Suite", rating: 4.7, revenue: 350000 },
  ];

  const completionRateData = [
    { name: "Success Preparing", value: 98.4, color: "#10b981" },
    { name: "Cancelled Orders", value: 1.1, color: "#ef4444" },
    { name: "Refund Requests", value: 0.5, color: "#f59e0b" },
  ];

  return (
    <div className="space-y-6 animate-fade-in text-xs font-semibold">
      {/* Top row: Summary widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="shadow-soft border-border/60 bg-card">
          <CardHeader className="p-4 pb-2">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Award className="h-4 w-4 text-primary" />
              <span className="text-[10px] uppercase font-black">Top Performing Cafeteria</span>
            </div>
            <CardTitle className="text-lg font-black mt-1">MUHAS Doctors Canteen</CardTitle>
            <CardDescription className="text-[10px]">
              Based on ratings (4.9/5.0) and 99.1% SLA compliance.
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="shadow-soft border-border/60 bg-card">
          <CardHeader className="p-4 pb-2">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="h-4 w-4 text-secondary" />
              <span className="text-[10px] uppercase font-black">Peak Dining Rush Hours</span>
            </div>
            <CardTitle className="text-lg font-black mt-1">12:00 PM – 1:30 PM</CardTitle>
            <CardDescription className="text-[10px]">
              Over 55% of all daily order checkouts transacted.
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="shadow-soft border-border/60 bg-card">
          <CardHeader className="p-4 pb-2">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Activity className="h-4 w-4 text-emerald-500" />
              <span className="text-[10px] uppercase font-black">Average Preparation Time</span>
            </div>
            <CardTitle className="text-lg font-black mt-1">11.8 Minutes</CardTitle>
            <CardDescription className="text-[10px]">
              Avg time from customer checkout to QR pickup.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      {/* Primary Analytics Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graph 1: Weekly Revenue & Orders Trend (Area) */}
        <Card className="shadow-soft border-border bg-card">
          <CardHeader>
            <CardTitle>Weekly Transaction Velocity</CardTitle>
            <CardDescription>
              Daily gross financial revenue against customer ordering count.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={revenueTrendData}
                margin={{ left: -10, right: 10, top: 10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#64CE6C" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#64CE6C" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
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
                <Legend />
                <Area
                  type="monotone"
                  dataKey="Revenue"
                  stroke="#64CE6C"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorRev)"
                  name="Gross Revenue (TZS)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Graph 2: Popular Meals (Bar) */}
        <Card className="shadow-soft border-border bg-card">
          <CardHeader>
            <CardTitle>Popular Meal Classifications</CardTitle>
            <CardDescription>
              Top culinary menu items based on weekly checkout count.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={popularMealsData}
                margin={{ left: -10, right: 10, top: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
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
                  dataKey="sales"
                  name="Plates Sold"
                  fill="#D46140"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Graph 3: Peak Hour Traffic (Area) */}
        <Card className="shadow-soft border-border bg-card">
          <CardHeader>
            <CardTitle>Peak Traffic Distribution</CardTitle>
            <CardDescription>
              Daily customer visit densities per operating interval.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={peakHoursData} margin={{ left: -10, right: 10, top: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis
                  dataKey="hour"
                  stroke="var(--muted-foreground)"
                  fontSize={9}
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
                  dataKey="traffic"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorTraffic)"
                  name="Orders density (Checkout volume)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Graph 4: Completion & Refund Rates (Pie) */}
        <Card className="shadow-soft border-border bg-card">
          <CardHeader>
            <CardTitle>Order Fulfilment SLA Ratios</CardTitle>
            <CardDescription>
              Successful prepare rates versus customer refund or cancel requests.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-80 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={completionRateData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {completionRateData.map((entry, index) => (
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
      </div>
    </div>
  );
}
