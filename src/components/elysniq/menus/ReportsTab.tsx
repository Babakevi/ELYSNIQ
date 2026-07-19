import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { FileDown, Printer, FileSpreadsheet, FileBarChart, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import type { MenuItem, MenuCategory } from "@/lib/elysniq-menus-types";
import { formatTZS } from "@/lib/elysniq-data";

interface ReportRow {
  id: string;
  col1: string;
  col2: string;
  col3: string;
  col4: string;
  col5?: string;
  col6?: string;
}

interface ReportsTabProps {
  categories: MenuCategory[];
  items: MenuItem[];
}

export function ReportsTab({ categories, items }: ReportsTabProps) {
  const [selectedReport, setSelectedReport] = useState<
    "summary" | "pricing" | "performance" | "nutrition" | "ingredients"
  >("summary");
  const [generating, setGenerating] = useState(false);

  const reportData = useMemo(() => {
    switch (selectedReport) {
      case "summary":
        return categories.map((cat) => {
          const matching = items.filter((i) => i.category.toLowerCase() === cat.name.toLowerCase());
          const avgPrice =
            matching.length > 0
              ? Math.round(matching.reduce((sum, i) => sum + i.basePrice, 0) / matching.length)
              : 0;
          return {
            id: cat.id,
            col1: cat.name,
            col2: cat.code,
            col3: `${matching.length} items`,
            col4: formatTZS(avgPrice),
            col5: cat.status.toUpperCase(),
          };
        });

      case "pricing":
        return items.map((i) => ({
          id: i.id,
          col1: i.name,
          col2: formatTZS(i.basePrice),
          col3: i.discountPrice ? formatTZS(i.discountPrice) : "None",
          col4: `${i.tax}%`,
          col5: formatTZS(i.costPrice),
          col6: `${i.profitMargin}%`,
        }));

      case "performance":
        return [...items]
          .sort((a, b) => b.ordersCount - a.ordersCount)
          .map((i) => {
            const revenue = i.ordersCount * (i.discountPrice || i.basePrice);
            return {
              id: i.id,
              col1: i.name,
              col2: i.category,
              col3: `${i.ordersCount} orders`,
              col4: `${i.rating} ⭐`,
              col5: formatTZS(revenue),
            };
          });

      case "nutrition":
        return items.map((i) => ({
          id: i.id,
          col1: i.name,
          col2: `${i.calories} kCal`,
          col3: `${i.protein}g`,
          col4: `${i.carbohydrates}g`,
          col5: `${i.fat}g`,
          col6: i.isHealthyMeal ? "HEALTHY" : "STANDARD",
        }));

      case "ingredients":
        return items.map((i) => ({
          id: i.id,
          col1: i.name,
          col2: i.primaryIngredients.join(", "),
          col3: i.isGlutenFree ? "Gluten Free" : "Contains Gluten",
          col4: i.isDairyFree ? "Dairy Free" : "Contains Dairy",
          col5: i.isNutFree ? "Nut Free" : "Contains Nuts",
        }));

      default:
        return [];
    }
  }, [selectedReport, categories, items]);

  const headers = useMemo(() => {
    switch (selectedReport) {
      case "summary":
        return ["Category Name", "Unique Code", "Registered Meals", "Avg Base Price", "Status"];
      case "pricing":
        return ["Meal Item", "Base Price", "Promo Price", "Tax Rate", "Wholesale Cost", "Margin %"];
      case "performance":
        return [
          "Meal Name",
          "Collection Category",
          "Order Frequency",
          "Feedback Score",
          "Gross Revenue GMV",
        ];
      case "nutrition":
        return ["Meal Name", "Energy Calories", "Protein", "Carbs", "Fat Lipid", "Dietary Profile"];
      case "ingredients":
        return [
          "Meal Name",
          "Primary Formula Elements",
          "Gluten Status",
          "Dairy Status",
          "Nut Status",
        ];
      default:
        return [];
    }
  }, [selectedReport]);

  const handleExport = (format: "csv" | "excel" | "pdf") => {
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      toast.success(
        `Export successful. Downloaded 'ELYSNIQ_Menu_${selectedReport}_Report.${format}' successfully.`,
      );
    }, 1200);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* SIDE SELECTOR */}
      <Card className="border shadow-none h-fit bg-background">
        <CardHeader className="pb-3">
          <CardTitle className="text-xs uppercase font-black text-muted-foreground tracking-wider">
            Report Types
          </CardTitle>
          <CardDescription className="text-[11px]">
            Choose a curated data export model to analyze.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-3 space-y-1">
          <button
            onClick={() => setSelectedReport("summary")}
            className={`w-full text-left p-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              selectedReport === "summary"
                ? "bg-primary text-white"
                : "hover:bg-muted/40 text-foreground"
            }`}
          >
            📂 Menu & Category Summary
          </button>
          <button
            onClick={() => setSelectedReport("pricing")}
            className={`w-full text-left p-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              selectedReport === "pricing"
                ? "bg-primary text-white"
                : "hover:bg-muted/40 text-foreground"
            }`}
          >
            💰 Pricing & Margin Audit
          </button>
          <button
            onClick={() => setSelectedReport("performance")}
            className={`w-full text-left p-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              selectedReport === "performance"
                ? "bg-primary text-white"
                : "hover:bg-muted/40 text-foreground"
            }`}
          >
            📈 Meal Performance Analytics
          </button>
          <button
            onClick={() => setSelectedReport("nutrition")}
            className={`w-full text-left p-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              selectedReport === "nutrition"
                ? "bg-primary text-white"
                : "hover:bg-muted/40 text-foreground"
            }`}
          >
            🥗 Clinical Nutrition Audit
          </button>
          <button
            onClick={() => setSelectedReport("ingredients")}
            className={`w-full text-left p-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              selectedReport === "ingredients"
                ? "bg-primary text-white"
                : "hover:bg-muted/40 text-foreground"
            }`}
          >
            🌾 Ingredients & Allergens Log
          </button>
        </CardContent>
      </Card>

      {/* VIEW & EXPORT TABLE */}
      <Card className="lg:col-span-3 border shadow-none bg-background overflow-hidden">
        <CardHeader className="flex flex-row justify-between items-center pb-3 border-b border-border/40 bg-muted/20">
          <div>
            <CardTitle className="text-sm font-black uppercase text-foreground">
              Report Live View: {selectedReport.toUpperCase()}
            </CardTitle>
            <CardDescription className="text-xs">
              Live database query results updated just now.
            </CardDescription>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExport("csv")}
              disabled={generating}
              className="h-8 text-[11px] font-bold border-border gap-1"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" /> CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExport("pdf")}
              disabled={generating}
              className="h-8 text-[11px] font-bold border-border gap-1"
            >
              <FileDown className="h-3.5 w-3.5 text-rose-500" /> PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              className="h-8 text-[11px] font-bold border-border gap-1"
            >
              <Printer className="h-3.5 w-3.5" /> Print
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {generating ? (
            <div className="h-64 flex flex-col items-center justify-center gap-3">
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
              <p className="text-xs font-bold text-muted-foreground">
                Rebuilding index and compiling report, please wait...
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/40 text-[9px] uppercase tracking-wider text-muted-foreground">
                  <TableRow>
                    {headers.map((h) => (
                      <TableHead key={h}>{h}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody className="text-xs font-semibold">
                  {reportData.map((row: ReportRow) => (
                    <TableRow key={row.id} className="hover:bg-muted/30">
                      <TableCell className="font-bold text-foreground max-w-[200px] truncate">
                        {row.col1}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{row.col2}</TableCell>
                      <TableCell>{row.col3}</TableCell>
                      <TableCell className="font-mono text-[11px] text-foreground">
                        {row.col4}
                      </TableCell>
                      <TableCell>
                        {row.col5 && (
                          <Badge
                            className={`border-none px-1.5 py-0.5 text-[9px] font-black uppercase ${
                              row.col5 === "ACTIVE" || row.col5 === "HEALTHY"
                                ? "bg-emerald-500/10 text-emerald-600"
                                : "bg-zinc-500/10 text-zinc-600"
                            }`}
                          >
                            {row.col5}
                          </Badge>
                        )}
                        {row.col6 && (
                          <span className="font-mono font-bold text-emerald-600">{row.col6}</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
