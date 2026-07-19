import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  TrendingDown,
  LayoutGrid,
  Utensils,
  CheckCircle2,
  XCircle,
  Heart,
  Globe2,
  Star,
  DollarSign,
  AlertTriangle,
  Clock,
  Sparkles,
  ShoppingBag,
  Timer,
} from "lucide-react";
import { formatTZS } from "@/lib/elysniq-data";
import type { MenuItem, MenuCategory } from "@/lib/elysniq-menus-types";
import { AreaChart, Area, ResponsiveContainer } from "recharts";

interface MenuDashboardTabProps {
  categories: MenuCategory[];
  items: MenuItem[];
  onTabChange: (value: string) => void;
}

export function MenuDashboardTab({ categories, items, onTabChange }: MenuDashboardTabProps) {
  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleTimeString());

  const stats = useMemo(() => {
    const totalCategories = categories.length;
    const totalItems = items.length;
    const available = items.filter(
      (i) => i.availabilityStatus === "always_available" && i.status === "active",
    ).length;
    const unavailable = items.filter(
      (i) => i.availabilityStatus === "out_of_stock" || i.status === "inactive",
    ).length;
    const healthy = items.filter((i) => i.isHealthyMeal).length;
    const international = items.filter(
      (i) => i.cuisine !== "None" && i.cuisine !== "African",
    ).length;
    const featured = items.filter((i) => i.featured).length;

    // Sum orders & revenue
    const todayOrders = items.reduce((sum, i) => sum + Math.floor(i.ordersCount * 0.05), 0); // Simulated today as 5% of all-time
    const todayRevenue = items.reduce(
      (sum, i) => sum + Math.floor(i.ordersCount * 0.05) * (i.discountPrice || i.basePrice),
      0,
    );

    // Average rating
    const activeWithRating = items.filter((i) => i.rating > 0);
    const avgRating =
      activeWithRating.length > 0
        ? (
            activeWithRating.reduce((sum, i) => sum + i.rating, 0) / activeWithRating.length
          ).toFixed(1)
        : "0.0";

    const lowStock = items.filter((i) => i.stockQuantity <= i.lowStockAlert).length;

    // Popularity calculations
    let mostPopularMeal = "N/A";
    let maxOrders = -1;
    items.forEach((i) => {
      if (i.ordersCount > maxOrders) {
        maxOrders = i.ordersCount;
        mostPopularMeal = i.name;
      }
    });

    // Most ordered category
    const catOrdersMap: Record<string, number> = {};
    items.forEach((i) => {
      catOrdersMap[i.category] = (catOrdersMap[i.category] || 0) + i.ordersCount;
    });
    let mostOrderedCat = "N/A";
    let maxCatOrders = -1;
    Object.entries(catOrdersMap).forEach(([cat, oCount]) => {
      if (oCount > maxCatOrders) {
        maxCatOrders = oCount;
        mostOrderedCat = cat;
      }
    });

    // Avg preparation time
    const avgPrep =
      items.length > 0
        ? Math.round(items.reduce((sum, i) => sum + i.preparationTime, 0) / items.length)
        : 0;

    return {
      totalCategories,
      totalItems,
      available,
      unavailable,
      healthy,
      international,
      featured,
      todayOrders,
      todayRevenue,
      avgRating,
      lowStock,
      mostPopularMeal,
      mostOrderedCat,
      avgPrep,
    };
  }, [categories, items]);

  // Mini simulated sparkline data arrays
  const sparklineData1 = [
    { v: 40 },
    { v: 45 },
    { v: 42 },
    { v: 50 },
    { v: 48 },
    { v: 62 },
    { v: 70 },
  ];
  const sparklineData2 = [
    { v: 12 },
    { v: 18 },
    { v: 24 },
    { v: 21 },
    { v: 35 },
    { v: 40 },
    { v: 45 },
  ];
  const sparklineData3 = [
    { v: 80 },
    { v: 75 },
    { v: 72 },
    { v: 85 },
    { v: 92 },
    { v: 96 },
    { v: 110 },
  ];
  const sparklineData4 = [
    { v: 5 },
    { v: 8 },
    { v: 12 },
    { v: 10 },
    { v: 15 },
    { v: 14 },
    { v: 18 },
  ];

  return (
    <div className="space-y-6">
      {/* INTRO HERO BANNER */}
      <div className="relative rounded-2xl overflow-hidden bg-brand-gradient p-6 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-md">
        <div className="space-y-2 max-w-xl">
          <Badge className="bg-white/20 text-white hover:bg-white/30 border-none px-2.5 py-1 text-[10px] font-black uppercase tracking-wider">
            Super Admin Terminal Active
          </Badge>
          <h2 className="text-2xl font-black font-sans leading-none">
            Global Menu & Dietary Systems
          </h2>
          <p className="text-xs text-white/90 font-medium leading-relaxed">
            Monitor and publish menus across all Tanzanian partner institutions, verify regulatory
            healthcare guidelines, update price indices instantly, and track multi-tenant
            marketplace sales KPIs.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onTabChange("categories")}
            className="px-4 py-2 bg-white/10 hover:bg-white/25 rounded-xl text-xs font-bold transition-all border border-white/15"
          >
            Create Category
          </button>
          <button
            onClick={() => onTabChange("directory")}
            className="px-4 py-2 bg-white text-emerald-700 hover:bg-emerald-50 rounded-xl text-xs font-bold transition-all shadow-sm"
          >
            Manage Food Items
          </button>
        </div>
      </div>

      {/* PRIMARY STATS GRID */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {/* Total Categories */}
        <Card className="border shadow-none bg-background/50 backdrop-blur-sm">
          <CardContent className="p-4 space-y-3">
            <div className="flex justify-between items-start">
              <div className="p-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
                <LayoutGrid className="h-5 w-5" />
              </div>
              <span className="flex items-center gap-0.5 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                <TrendingUp className="h-3 w-3" /> +12%
              </span>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">
                Total Categories
              </div>
              <div className="text-2xl font-black text-foreground mt-0.5">
                {stats.totalCategories}
              </div>
            </div>
            <div className="flex justify-between items-center text-[10px] text-muted-foreground pt-1 border-t border-border/40">
              <span>Active Collections</span>
              <span className="font-bold text-foreground">100% Active</span>
            </div>
          </CardContent>
        </Card>

        {/* Total Menu Items */}
        <Card className="border shadow-none bg-background/50 backdrop-blur-sm">
          <CardContent className="p-4 space-y-3">
            <div className="flex justify-between items-start">
              <div className="p-2.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl">
                <Utensils className="h-5 w-5" />
              </div>
              <span className="flex items-center gap-0.5 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                <TrendingUp className="h-3 w-3" /> +18%
              </span>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">
                Total Food Items
              </div>
              <div className="text-2xl font-black text-foreground mt-0.5">{stats.totalItems}</div>
            </div>
            <div className="flex justify-between items-center text-[10px] text-muted-foreground pt-1 border-t border-border/40">
              <span>All Vendors combined</span>
              <span className="font-bold text-foreground">SLA Composed</span>
            </div>
          </CardContent>
        </Card>

        {/* Available Meals */}
        <Card className="border shadow-none bg-background/50 backdrop-blur-sm">
          <CardContent className="p-4 space-y-3">
            <div className="flex justify-between items-start">
              <div className="p-2.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <span className="flex items-center gap-0.5 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                <TrendingUp className="h-3 w-3" /> 94% Live
              </span>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">
                Available Meals
              </div>
              <div className="text-2xl font-black text-foreground mt-0.5">{stats.available}</div>
            </div>
            <div className="flex justify-between items-center text-[10px] text-muted-foreground pt-1 border-t border-border/40">
              <span>Serving now</span>
              <span className="font-bold text-emerald-600">Online</span>
            </div>
          </CardContent>
        </Card>

        {/* Unavailable/Archived Meals */}
        <Card className="border shadow-none bg-background/50 backdrop-blur-sm">
          <CardContent className="p-4 space-y-3">
            <div className="flex justify-between items-start">
              <div className="p-2.5 bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-xl">
                <XCircle className="h-5 w-5" />
              </div>
              <span className="flex items-center gap-0.5 text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">
                <TrendingDown className="h-3 w-3" /> -5%
              </span>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">
                Unavailable Meals
              </div>
              <div className="text-2xl font-black text-foreground mt-0.5">{stats.unavailable}</div>
            </div>
            <div className="flex justify-between items-center text-[10px] text-muted-foreground pt-1 border-t border-border/40">
              <span>Out of stock or paused</span>
              <span className="font-bold text-rose-500">Action Needed</span>
            </div>
          </CardContent>
        </Card>

        {/* Healthy Meals */}
        <Card className="border shadow-none bg-background/50 backdrop-blur-sm">
          <CardContent className="p-4 space-y-3">
            <div className="flex justify-between items-start">
              <div className="p-2.5 bg-teal-500/10 text-teal-600 dark:text-teal-400 rounded-xl">
                <Heart className="h-5 w-5" />
              </div>
              <span className="flex items-center gap-0.5 text-[10px] font-bold text-teal-600 bg-teal-50 px-1.5 py-0.5 rounded">
                Healthy Badge
              </span>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">
                Healthy Diet Meals
              </div>
              <div className="text-2xl font-black text-foreground mt-0.5">{stats.healthy}</div>
            </div>
            <div className="flex justify-between items-center text-[10px] text-muted-foreground pt-1 border-t border-border/40">
              <span>Low-cal & organic certified</span>
              <span className="font-bold text-teal-600">Vetted</span>
            </div>
          </CardContent>
        </Card>

        {/* International Cuisine */}
        <Card className="border shadow-none bg-background/50 backdrop-blur-sm">
          <CardContent className="p-4 space-y-3">
            <div className="flex justify-between items-start">
              <div className="p-2.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl">
                <Globe2 className="h-5 w-5" />
              </div>
              <span className="flex items-center gap-0.5 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                12 Cuisines
              </span>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">
                International Kitchen
              </div>
              <div className="text-2xl font-black text-foreground mt-0.5">
                {stats.international}
              </div>
            </div>
            <div className="flex justify-between items-center text-[10px] text-muted-foreground pt-1 border-t border-border/40">
              <span>Asian, Italian, Mexican</span>
              <span className="font-bold text-blue-600">Global Ready</span>
            </div>
          </CardContent>
        </Card>

        {/* Featured Meals */}
        <Card className="border shadow-none bg-background/50 backdrop-blur-sm">
          <CardContent className="p-4 space-y-3">
            <div className="flex justify-between items-start">
              <div className="p-2.5 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 rounded-xl">
                <Sparkles className="h-5 w-5" />
              </div>
              <span className="flex items-center gap-0.5 text-[10px] font-bold text-yellow-600 bg-yellow-50 px-1.5 py-0.5 rounded">
                Active Promo
              </span>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">
                Featured Spotlights
              </div>
              <div className="text-2xl font-black text-foreground mt-0.5">{stats.featured}</div>
            </div>
            <div className="flex justify-between items-center text-[10px] text-muted-foreground pt-1 border-t border-border/40">
              <span>Prioritized banners</span>
              <span className="font-bold text-yellow-600">Homepage Live</span>
            </div>
          </CardContent>
        </Card>

        {/* Average Meal Rating */}
        <Card className="border shadow-none bg-background/50 backdrop-blur-sm">
          <CardContent className="p-4 space-y-3">
            <div className="flex justify-between items-start">
              <div className="p-2.5 bg-orange-500/10 text-orange-600 dark:text-orange-400 rounded-xl">
                <Star className="h-5 w-5 text-amber-500 fill-amber-500" />
              </div>
              <span className="flex items-center gap-0.5 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                Top Rated
              </span>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">
                Average Meal Rating
              </div>
              <div className="text-2xl font-black text-foreground mt-0.5">
                {stats.avgRating}{" "}
                <span className="text-xs font-semibold text-muted-foreground">/ 5.0</span>
              </div>
            </div>
            <div className="flex justify-between items-center text-[10px] text-muted-foreground pt-1 border-t border-border/40">
              <span>Customer feedback score</span>
              <span className="font-bold text-orange-500">Outstanding</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* SECONDARY REAL-TIME METRICS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Today's Orders with Sparkline */}
        <Card className="border shadow-none bg-background/50 backdrop-blur-sm">
          <CardContent className="p-4 space-y-3">
            <div className="flex justify-between items-center">
              <div>
                <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">
                  Today's Orders
                </div>
                <div className="text-2xl font-black text-foreground mt-0.5">
                  {stats.todayOrders}
                </div>
              </div>
              <div className="h-8 w-20">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sparklineData1}>
                    <defs>
                      <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="v"
                      stroke="#10b981"
                      strokeWidth={1.5}
                      fillOpacity={1}
                      fill="url(#colorOrders)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="text-[10px] text-muted-foreground pt-1 border-t border-border/40 flex justify-between items-center">
              <span>Active student checkouts</span>
              <span className="text-emerald-500 font-bold">+15% vs yesterday</span>
            </div>
          </CardContent>
        </Card>

        {/* Today's Revenue with Sparkline */}
        <Card className="border shadow-none bg-background/50 backdrop-blur-sm">
          <CardContent className="p-4 space-y-3">
            <div className="flex justify-between items-center">
              <div>
                <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">
                  Today's Gross GMV
                </div>
                <div className="text-2xl font-black text-foreground mt-0.5 truncate max-w-[150px]">
                  {formatTZS(stats.todayRevenue)}
                </div>
              </div>
              <div className="h-8 w-20">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sparklineData3}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#64CE6C" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#64CE6C" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="v"
                      stroke="#64CE6C"
                      strokeWidth={1.5}
                      fillOpacity={1}
                      fill="url(#colorRev)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="text-[10px] text-muted-foreground pt-1 border-t border-border/40 flex justify-between items-center">
              <span>Completed payments</span>
              <span className="text-emerald-500 font-bold">+21.4% GMV</span>
            </div>
          </CardContent>
        </Card>

        {/* Low Stock Alert Count */}
        <Card className="border shadow-none bg-background/50 backdrop-blur-sm">
          <CardContent className="p-4 space-y-3">
            <div className="flex justify-between items-center">
              <div>
                <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">
                  Low Stock Alert
                </div>
                <div className="text-2xl font-black text-rose-500 mt-0.5">{stats.lowStock}</div>
              </div>
              <div className="p-2.5 bg-rose-500/10 text-rose-600 rounded-xl">
                <AlertTriangle className="h-5 w-5" />
              </div>
            </div>
            <div className="text-[10px] text-muted-foreground pt-1 border-t border-border/40 flex justify-between items-center">
              <span>Threshold exceeded</span>
              <span
                className={
                  stats.lowStock > 0
                    ? "text-rose-500 font-bold animate-pulse"
                    : "text-muted-foreground"
                }
              >
                {stats.lowStock > 0 ? "Requires restock" : "Inventory healthy"}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Average preparation time */}
        <Card className="border shadow-none bg-background/50 backdrop-blur-sm">
          <CardContent className="p-4 space-y-3">
            <div className="flex justify-between items-center">
              <div>
                <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">
                  Avg Prep Time
                </div>
                <div className="text-2xl font-black text-foreground mt-0.5">
                  {stats.avgPrep}{" "}
                  <span className="text-xs font-semibold text-muted-foreground">mins</span>
                </div>
              </div>
              <div className="p-2.5 bg-teal-500/10 text-teal-600 rounded-xl">
                <Timer className="h-5 w-5" />
              </div>
            </div>
            <div className="text-[10px] text-muted-foreground pt-1 border-t border-border/40 flex justify-between items-center">
              <span>Express standard met</span>
              <span className="text-teal-600 font-bold">12.5 mins target</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* HIGHLIGHTED HERO METRICS PANEL */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Most Ordered Category */}
        <div className="p-5 bg-muted/40 border rounded-2xl flex items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Leaderboard Collection
            </div>
            <h4 className="text-lg font-black text-foreground">{stats.mostOrderedCat}</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Highest recurring checkout volume this month across institutions. Driven primarily by
              lunch hours.
            </p>
          </div>
          <div className="h-16 w-16 shrink-0 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center font-bold text-2xl border border-emerald-500/20">
            🥇
          </div>
        </div>

        {/* Most Popular Meal */}
        <div className="p-5 bg-muted/40 border rounded-2xl flex items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-orange-500" /> Bestselling Menu Item
            </div>
            <h4 className="text-lg font-black text-foreground line-clamp-1">
              {stats.mostPopularMeal}
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Highest overall customer satisfaction rating with over 3,000 orders registered.
            </p>
          </div>
          <div className="h-16 w-16 shrink-0 bg-orange-500/10 text-orange-600 dark:text-orange-400 rounded-2xl flex items-center justify-center font-bold text-2xl border border-orange-500/20">
            🔥
          </div>
        </div>
      </div>
    </div>
  );
}
