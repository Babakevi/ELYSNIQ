import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import type { MenuItem } from "@/lib/elysniq-menus-types";
import { formatTZS } from "@/lib/elysniq-data";

interface MenuAnalyticsTabProps {
  items: MenuItem[];
}

const COLORS = [
  "#64CE6C",
  "#D46140",
  "#4A90E2",
  "#7B61FF",
  "#F5A623",
  "#9B51E0",
  "#E15B64",
  "#20B2AA",
];

export function MenuAnalyticsTab({ items }: MenuAnalyticsTabProps) {
  const chartData = useMemo(() => {
    // 1. Most Ordered
    const mostOrdered = [...items]
      .sort((a, b) => b.ordersCount - a.ordersCount)
      .slice(0, 5)
      .map((item) => ({
        name: item.name.substring(0, 15) + "...",
        orders: item.ordersCount,
        rating: item.rating,
      }));

    // 2. Revenue by Category
    const catMap: Record<string, number> = {};
    items.forEach((item) => {
      const price = item.discountPrice || item.basePrice;
      catMap[item.category] = (catMap[item.category] || 0) + item.ordersCount * price;
    });
    const revenueByCategory = Object.entries(catMap).map(([cat, rev]) => ({
      name: cat,
      value: rev,
    }));

    // 3. Prep vs Cooking Time
    const timeComparison = [...items].slice(0, 8).map((item) => ({
      name: item.name.substring(0, 12),
      prep: item.preparationTime,
      cook: item.cookingTime,
    }));

    // 4. Healthy vs Regular Split
    let healthyCount = 0;
    let internationalCount = 0;
    let standardCount = 0;
    items.forEach((item) => {
      if (item.isHealthyMeal) healthyCount++;
      else if (item.cuisine !== "None" && item.cuisine !== "African") internationalCount++;
      else standardCount++;
    });

    const dietarySplit = [
      { name: "Healthy Choice", value: healthyCount },
      { name: "International Kitchen", value: internationalCount },
      { name: "Standard Local", value: standardCount },
    ];

    return {
      mostOrdered,
      revenueByCategory,
      timeComparison,
      dietarySplit,
    };
  }, [items]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CHART 1: MOST POPULAR FOODS (ORDERS vs RATING) */}
        <Card className="border shadow-none bg-background">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-black uppercase text-foreground">
              Most Ordered Food Items
            </CardTitle>
            <CardDescription className="text-xs">
              Aggregate cumulative checkout requests logged across all stations.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData.mostOrdered}
                margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="name" tick={{ fontSize: 9 }} stroke="currentColor" opacity={0.5} />
                <YAxis tick={{ fontSize: 9 }} stroke="currentColor" opacity={0.5} />
                <Tooltip
                  contentStyle={{ fontSize: 11, fontWeight: "bold" }}
                  formatter={(value) => [`${value} Orders`, "Orders"]}
                />
                <Bar dataKey="orders" fill="#64CE6C" radius={[4, 4, 0, 0]} barSize={35} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* CHART 2: REVENUE SHARE BY CATEGORY */}
        <Card className="border shadow-none bg-background">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-black uppercase text-foreground">
              Gross Value Share (Category GMV)
            </CardTitle>
            <CardDescription className="text-xs">
              Value of completed checkouts categorized by dietary segmentations.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="h-full w-full sm:w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData.revenueByCategory}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {chartData.revenueByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ fontSize: 10, fontWeight: "bold" }}
                    formatter={(value) => [formatTZS(Number(value)), "GMV"]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-1.5 w-full sm:w-1/2 text-[10px] font-bold">
              {chartData.revenueByCategory.map((item, idx) => (
                <div key={item.name} className="flex justify-between items-center border-b pb-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                    />
                    <span className="text-muted-foreground truncate max-w-[100px]">
                      {item.name}
                    </span>
                  </div>
                  <span className="text-foreground font-mono">{formatTZS(item.value)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* CHART 3: PREP VS COOKING TIME INDEX */}
        <Card className="border shadow-none bg-background">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-black uppercase text-foreground">
              Preparation vs Cooking Lead Times
            </CardTitle>
            <CardDescription className="text-xs">
              Evaluating average minutes consumed in assembly vs active stove heating cycles.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData.timeComparison}
                margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="name" tick={{ fontSize: 9 }} stroke="currentColor" opacity={0.5} />
                <YAxis
                  label={{ value: "Minutes", angle: -90, position: "insideLeft", fontSize: 9 }}
                  tick={{ fontSize: 9 }}
                  stroke="currentColor"
                  opacity={0.5}
                />
                <Tooltip contentStyle={{ fontSize: 11, fontWeight: "bold" }} />
                <Legend wrapperStyle={{ fontSize: 10, fontWeight: "black" }} />
                <Line
                  type="monotone"
                  dataKey="prep"
                  name="Assembly Prep"
                  stroke="#7B61FF"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="cook"
                  name="Active Heat Cook"
                  stroke="#D46140"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* CHART 4: DIETARY PORTION MIX */}
        <Card className="border shadow-none bg-background">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-black uppercase text-foreground">
              Dietary Platform Mix
            </CardTitle>
            <CardDescription className="text-xs">
              Ratio of certified clinical, international, and traditional menu choices available.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="h-full w-full sm:w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData.dietarySplit}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    labelLine={false}
                    dataKey="value"
                  >
                    {chartData.dietarySplit.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[(index + 3) % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ fontSize: 10, fontWeight: "bold" }}
                    formatter={(value) => [`${value} Meals`, "Volume"]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-1.5 w-full sm:w-1/2 text-[10px] font-bold">
              {chartData.dietarySplit.map((item, idx) => (
                <div key={item.name} className="flex justify-between items-center border-b pb-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: COLORS[(idx + 3) % COLORS.length] }}
                    />
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="text-foreground font-mono">{item.value} meals</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
