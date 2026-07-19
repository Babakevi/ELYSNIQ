import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Search,
  Plus,
  Edit,
  Copy,
  Archive,
  Trash2,
  SlidersHorizontal,
  Eye,
  Tag,
  AlertTriangle,
  Flame,
  Check,
  TrendingUp,
  FileSpreadsheet,
  X,
  FileUp,
  Award,
} from "lucide-react";
import { toast } from "sonner";
import type { MenuItem, AvailabilityStatus, CuisineType } from "@/lib/elysniq-menus-types";
import { formatTZS } from "@/lib/elysniq-data";

interface MenuItemTabProps {
  items: MenuItem[];
  categories: string[];
  onSaveItem: (item: MenuItem) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
  onTriggerEditWizard: (item: MenuItem) => void;
  onTriggerCreateWizard: () => void;
  onManageVariants: (item: MenuItem) => void;
  onManageIngredients: (item: MenuItem) => void;
  isSuperAdmin: boolean;
}

export function MenuItemTab({
  items,
  categories,
  onSaveItem,
  onDeleteItem,
  onTriggerEditWizard,
  onTriggerCreateWizard,
  onManageVariants,
  onManageIngredients,
  isSuperAdmin,
}: MenuItemTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [viewingMeal, setViewingMeal] = useState<MenuItem | null>(null);

  // Advanced Filters States
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState("");
  const [selectedAvailability, setSelectedAvailability] = useState("");
  const [filterHealthyOnly, setFilterHealthyOnly] = useState(false);
  const [filterFeaturedOnly, setFilterFeaturedOnly] = useState(false);
  const [filterVegOnly, setFilterVegOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(25000);
  const [maxPrep, setMaxPrep] = useState(40);

  // Import State
  const [showImport, setShowImport] = useState(false);
  const [csvContent, setCsvContent] = useState("");

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // 1. General Search query (supports Name, Category, SKU, Barcode, Ingredients, Cuisine)
      const query = searchQuery.toLowerCase().trim();
      const matchSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.sku.toLowerCase().includes(query) ||
        (item.barcode && item.barcode.includes(query)) ||
        item.cuisine.toLowerCase().includes(query) ||
        item.primaryIngredients.some((i) => i.toLowerCase().includes(query)) ||
        item.vendorName.toLowerCase().includes(query);

      // 2. Select Category Filter
      const matchCategory = !selectedCategory || item.category === selectedCategory;

      // 3. Cuisine Filter
      const matchCuisine = !selectedCuisine || item.cuisine === selectedCuisine;

      // 4. Availability Filter
      const matchAvailability =
        !selectedAvailability || item.availabilityStatus === selectedAvailability;

      // 5. Dietary Checks
      const matchHealthy = !filterHealthyOnly || item.isHealthyMeal;
      const matchFeatured = !filterFeaturedOnly || item.featured;
      const matchVeg = !filterVegOnly || item.isVegetarian || item.isVegan;

      // 6. Sliding price & prep indices
      const actualPrice = item.discountPrice || item.basePrice;
      const matchPrice = actualPrice <= maxPrice;
      const matchPrepTime = item.preparationTime <= maxPrep;

      return (
        matchSearch &&
        matchCategory &&
        matchCuisine &&
        matchAvailability &&
        matchHealthy &&
        matchFeatured &&
        matchVeg &&
        matchPrice &&
        matchPrepTime
      );
    });
  }, [
    items,
    searchQuery,
    selectedCategory,
    selectedCuisine,
    selectedAvailability,
    filterHealthyOnly,
    filterFeaturedOnly,
    filterVegOnly,
    maxPrice,
    maxPrep,
  ]);

  const handleDuplicate = async (item: MenuItem) => {
    const copy: MenuItem = {
      ...item,
      id: `meal-${Math.random().toString(36).substring(2, 9)}`,
      name: `${item.name} (Copy)`,
      sku: `${item.sku}-COPY`,
      mealCode: `${item.mealCode}C`,
      ordersCount: 0,
      rating: 5.0,
      joinedDate: new Date().toISOString(),
    };
    try {
      await onSaveItem(copy);
      toast.success(`Duplicated item '${item.name}' successfully.`);
    } catch (err) {
      toast.error("Failed duplicating menu item.");
    }
  };

  // Archive Item
  const handleArchive = async (item: MenuItem) => {
    const updated: MenuItem = {
      ...item,
      status: "archived",
    };
    try {
      await onSaveItem(updated);
      toast.success(`Archived '${item.name}' successfully.`);
    } catch (err) {
      toast.error("Failed archiving.");
    }
  };

  // Toggle Featured Spots
  const handleToggleFeatured = async (item: MenuItem) => {
    const updated: MenuItem = {
      ...item,
      featured: !item.featured,
    };
    try {
      await onSaveItem(updated);
      toast.success(
        `Featured status ${updated.featured ? "ACTIVATED" : "DEACTIVATED"} for '${item.name}'.`,
      );
    } catch (err) {
      toast.error("Failed toggling featured spotlight.");
    }
  };

  // CSV Import Action
  const handleCSVImportSubmit = async () => {
    if (!csvContent.trim()) {
      toast.error("Please enter comma-separated values.");
      return;
    }

    try {
      // Simple parse of CSV rows
      const lines = csvContent.trim().split("\n");
      let added = 0;
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].split(",");
        if (line.length >= 3) {
          const mName = line[0]?.trim();
          const mCategory = line[1]?.trim();
          const mPrice = Number(line[2]?.trim()) || 5000;

          if (mName && mCategory) {
            const newItem: MenuItem = {
              id: `meal-${Math.random().toString(36).substring(2, 9)}`,
              name: mName,
              shortDescription: `${mName} imported successfully.`,
              fullDescription: "",
              category: mCategory,
              vendorId: "v-mlimani-catering",
              vendorName: "Mlimani Catering Co.",
              cafeteriaId: "caf-1",
              cafeteriaName: "Mlimani Central Cafe",
              sku: `E-IMP-${Math.floor(Math.random() * 9000 + 1000)}`,
              mealCode: `IMP-${Math.floor(Math.random() * 90 + 10)}`,
              primaryImage:
                "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&fit=crop&q=80",
              galleryImages: [],
              basePrice: mPrice,
              tax: 18,
              serviceCharge: 500,
              costPrice: Math.round(mPrice * 0.5),
              profitMargin: 50,
              currency: "TZS",
              preparationTime: 15,
              cookingTime: 10,
              servingSize: "1 Portion",
              portionSize: "350g",
              minOrderQuantity: 1,
              maxOrderQuantity: 10,
              calories: 450,
              protein: 20,
              carbohydrates: 60,
              fat: 15,
              isVegetarian: false,
              isVegan: false,
              isHalal: true,
              isKosher: false,
              isGlutenFree: false,
              isDairyFree: false,
              isNutFree: true,
              isOrganic: false,
              isHealthyMeal: false,
              cuisine: "None",
              spicyLevel: 0,
              primaryIngredients: ["Fresh Assembly"],
              availableDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
              availableTimeStart: "08:00",
              availableTimeEnd: "22:00",
              stockQuantity: 100,
              lowStockAlert: 10,
              availabilityStatus: "always_available",
              rating: 5.0,
              ordersCount: 0,
              status: "active",
              featured: false,
              joinedDate: new Date().toISOString(),
              popularityScore: 50,
              isTrending: false,
              variants: [],
              addons: [],
              ingredientsList: [],
            };
            await onSaveItem(newItem);
            added++;
          }
        }
      }
      toast.success(`Import completed successfully. Loaded ${added} menu items.`);
      setShowImport(false);
      setCsvContent("");
    } catch (err) {
      toast.error("Error formatting and importing CSV.");
    }
  };

  return (
    <div className="space-y-4">
      {/* FILTER & CONTROL HEADER */}
      <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search items by SKU, ingredients, cuisines..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10 border-border bg-background text-xs font-semibold"
          />
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className={`h-10 text-xs font-black gap-1.5 border-border ${
              showFilters ? "bg-muted text-foreground" : ""
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </Button>

          <Button
            variant="outline"
            onClick={() => setShowImport(true)}
            className="h-10 text-xs font-black gap-1.5 border-border"
          >
            <FileUp className="h-4 w-4 text-emerald-600" /> Bulk Import
          </Button>

          {isSuperAdmin && (
            <Button
              onClick={onTriggerCreateWizard}
              className="bg-brand-gradient text-primary-foreground font-black text-xs h-10 gap-1.5 shadow-sm"
            >
              <Plus className="h-4.5 w-4.5" /> Onboard Food Item
            </Button>
          )}
        </div>
      </div>

      {/* EXPANDABLE ADVANCED FILTERS PANEL */}
      {showFilters && (
        <Card className="border shadow-none bg-muted/30 p-4 rounded-xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs font-bold">
            {/* Category */}
            <div className="space-y-1">
              <Label className="text-[10px] uppercase">Category</Label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full h-9 rounded-lg border border-border bg-background px-3 text-xs"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Cuisine */}
            <div className="space-y-1">
              <Label className="text-[10px] uppercase">Cuisine Region</Label>
              <select
                value={selectedCuisine}
                onChange={(e) => setSelectedCuisine(e.target.value)}
                className="w-full h-9 rounded-lg border border-border bg-background px-3 text-xs"
              >
                <option value="">All Cuisines</option>
                <option value="African">African</option>
                <option value="Italian">Italian</option>
                <option value="Asian">Asian</option>
                <option value="Mediterranean">Mediterranean</option>
              </select>
            </div>

            {/* Availability */}
            <div className="space-y-1">
              <Label className="text-[10px] uppercase">Availability State</Label>
              <select
                value={selectedAvailability}
                onChange={(e) => setSelectedAvailability(e.target.value)}
                className="w-full h-9 rounded-lg border border-border bg-background px-3 text-xs"
              >
                <option value="">All States</option>
                <option value="always_available">Always Available</option>
                <option value="out_of_stock">Out of Stock</option>
                <option value="discontinued">Discontinued</option>
              </select>
            </div>

            {/* Dietary Tags */}
            <div className="space-y-3 pt-3 flex flex-col">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filterHealthyOnly}
                  onChange={(e) => setFilterHealthyOnly(e.target.checked)}
                  className="accent-primary h-4.5 w-4.5 rounded"
                />
                <span>Certified Healthy Badges</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filterFeaturedOnly}
                  onChange={(e) => setFilterFeaturedOnly(e.target.checked)}
                  className="accent-primary h-4.5 w-4.5 rounded"
                />
                <span>Featured Spotlights</span>
              </label>
            </div>

            {/* Price Sliding Filter */}
            <div className="space-y-1 sm:col-span-2">
              <div className="flex justify-between items-center text-[10px] uppercase">
                <span>Maximum Retail Price</span>
                <span className="font-bold text-primary font-mono">{formatTZS(maxPrice)}</span>
              </div>
              <input
                type="range"
                min={2000}
                max={30000}
                step={1000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full h-1 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>

            {/* Prep Sliding Filter */}
            <div className="space-y-1 sm:col-span-2">
              <div className="flex justify-between items-center text-[10px] uppercase">
                <span>Maximum Preparation Time</span>
                <span className="font-bold text-primary font-mono">{maxPrep} Mins</span>
              </div>
              <input
                type="range"
                min={5}
                max={60}
                step={5}
                value={maxPrep}
                onChange={(e) => setMaxPrep(Number(e.target.value))}
                className="w-full h-1 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
              />
            </div>
          </div>
        </Card>
      )}

      {/* ITEMS DATA TABLE */}
      <Card className="border shadow-none overflow-hidden bg-background">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/40 text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                <TableRow>
                  <TableHead className="w-20">Meal Image</TableHead>
                  <TableHead>Food Details</TableHead>
                  <TableHead>Station / Vendor</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-center">Lead Time</TableHead>
                  <TableHead className="text-center">Energy</TableHead>
                  <TableHead className="text-center">Availability</TableHead>
                  <TableHead>Popularity</TableHead>
                  <TableHead className="text-right w-36">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="text-xs font-semibold">
                {filteredItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-32 text-center text-muted-foreground">
                      No food items on record matching the search queries.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredItems.map((item) => {
                    const isLowStock =
                      item.stockQuantity <= item.lowStockAlert &&
                      item.availabilityStatus === "always_available";
                    return (
                      <TableRow key={item.id} className="hover:bg-muted/30">
                        {/* Image */}
                        <TableCell className="p-3">
                          <img
                            src={item.primaryImage}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-14 h-11 rounded-lg object-cover border bg-muted"
                          />
                        </TableCell>

                        {/* Details */}
                        <TableCell className="p-3 space-y-0.5 max-w-[220px]">
                          <div className="font-bold text-foreground text-sm flex items-center gap-1">
                            {item.name}
                            {item.isTrending && (
                              <Flame
                                className="h-4 w-4 text-orange-500 fill-orange-500 shrink-0"
                                title="Trending Item"
                              />
                            )}
                          </div>
                          <div className="flex gap-1.5 items-center flex-wrap pt-0.5">
                            <Badge variant="outline" className="text-[9px] font-bold py-0">
                              {item.category}
                            </Badge>
                            {item.cuisine !== "None" && (
                              <Badge className="bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 border-none text-[9px] font-bold py-0">
                                {item.cuisine}
                              </Badge>
                            )}
                            {item.isHealthyMeal && (
                              <Badge className="bg-teal-500/10 text-teal-600 border-none text-[9px] font-bold py-0 flex items-center gap-0.5">
                                <Award className="h-3 w-3" /> Healthy
                              </Badge>
                            )}
                          </div>
                          <div className="font-mono text-[9px] text-muted-foreground pt-0.5">
                            SKU: {item.sku}
                          </div>
                        </TableCell>

                        {/* Vendor */}
                        <TableCell className="p-3 space-y-0.5">
                          <div className="text-foreground">{item.cafeteriaName}</div>
                          <div className="text-[10px] text-muted-foreground font-medium">
                            {item.vendorName}
                          </div>
                        </TableCell>

                        {/* Price */}
                        <TableCell className="p-3 text-right">
                          {item.discountPrice ? (
                            <div className="space-y-0.5">
                              <div className="font-bold text-emerald-600">
                                {formatTZS(item.discountPrice)}
                              </div>
                              <div className="text-[10px] text-muted-foreground line-through font-medium">
                                {formatTZS(item.basePrice)}
                              </div>
                            </div>
                          ) : (
                            <div className="font-bold text-foreground">
                              {formatTZS(item.basePrice)}
                            </div>
                          )}
                        </TableCell>

                        {/* Prep */}
                        <TableCell className="p-3 text-center font-mono font-bold text-muted-foreground">
                          {item.preparationTime}m
                        </TableCell>

                        {/* Calories */}
                        <TableCell className="p-3 text-center font-mono text-muted-foreground">
                          {item.calories} cal
                        </TableCell>

                        {/* Availability */}
                        <TableCell className="p-3 text-center">
                          <div className="flex flex-col items-center gap-1">
                            <Badge
                              className={`border-none px-2 py-0.5 text-[9px] font-black uppercase ${
                                item.availabilityStatus === "always_available"
                                  ? "bg-emerald-500/10 text-emerald-600"
                                  : "bg-rose-500/10 text-rose-600"
                              }`}
                            >
                              {item.availabilityStatus.replace("_", " ")}
                            </Badge>
                            <span
                              className={`text-[9px] font-mono font-bold ${
                                isLowStock
                                  ? "text-rose-500 font-black animate-pulse"
                                  : "text-muted-foreground"
                              }`}
                            >
                              Qty: {item.stockQuantity}
                            </span>
                          </div>
                        </TableCell>

                        {/* Popularity */}
                        <TableCell className="p-3 space-y-0.5">
                          <div className="flex items-center gap-1 font-mono font-bold">
                            <span>{item.rating} ⭐</span>
                          </div>
                          <div className="text-[10px] text-muted-foreground font-medium">
                            {item.ordersCount} orders
                          </div>
                        </TableCell>

                        {/* Actions */}
                        <TableCell className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setViewingMeal(item)}
                              title="Details Screen Preview"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {isSuperAdmin && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => onTriggerEditWizard(item)}
                                  title="Edit full parameters"
                                  className="h-8 w-8 text-primary hover:bg-primary/5"
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDuplicate(item)}
                                  title="Duplicate Item"
                                  className="h-8 w-8 text-blue-500 hover:bg-blue-50"
                                >
                                  <Copy className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => onManageVariants(item)}
                                  title="Manage customized variants/add-ons"
                                  className="h-8 w-8 text-indigo-500 hover:bg-indigo-50"
                                >
                                  <Tag className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => onManageIngredients(item)}
                                  title="Manage recipe formulas & allergen alerts"
                                  className="h-8 w-8 text-emerald-500 hover:bg-emerald-50"
                                >
                                  <Award className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleToggleFeatured(item)}
                                  title={
                                    item.featured
                                      ? "Unfeature homepage"
                                      : "Feature spotlight banner"
                                  }
                                  className={`h-8 w-8 ${
                                    item.featured
                                      ? "text-yellow-600 hover:bg-yellow-50"
                                      : "text-zinc-400"
                                  }`}
                                >
                                  <TrendingUp className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleArchive(item)}
                                  title="Archive Item"
                                  className="h-8 w-8 text-zinc-500 hover:bg-zinc-100"
                                >
                                  <Archive className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    if (confirm(`Permanently delete meal item '${item.name}'?`)) {
                                      onDeleteItem(item.id);
                                    }
                                  }}
                                  title="Permanent Delete"
                                  className="h-8 w-8 text-rose-500 hover:bg-rose-50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* MODAL: LIVE PREVIEW MODAL */}
      <Dialog open={!!viewingMeal} onOpenChange={() => setViewingMeal(null)}>
        <DialogContent className="max-w-xl text-xs font-semibold">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-1 text-sm font-sans font-black">
              <span>🍔</span> <span>{viewingMeal?.name} Culinary Card</span>
            </DialogTitle>
            <DialogDescription>
              Detailed nutritional audit, pricing metrics, and supplier warnings.
            </DialogDescription>
          </DialogHeader>

          {viewingMeal && (
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
              <div className="relative h-44 rounded-xl overflow-hidden border">
                <img
                  src={viewingMeal.primaryImage}
                  alt={viewingMeal.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover filter brightness-90"
                />
                <div className="absolute top-3 left-3 flex gap-1 flex-wrap">
                  {viewingMeal.isHealthyMeal && (
                    <Badge className="bg-teal-600 text-white border-none font-bold text-[9px] uppercase">
                      Healthy Badge
                    </Badge>
                  )}
                  {viewingMeal.cuisine !== "None" && (
                    <Badge className="bg-blue-600 text-white border-none font-bold text-[9px] uppercase">
                      {viewingMeal.cuisine} Cuisine
                    </Badge>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <div className="text-[10px] text-muted-foreground uppercase">
                    Base Retail Price
                  </div>
                  <div className="text-foreground font-black text-sm mt-0.5">
                    {formatTZS(viewingMeal.basePrice)}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] text-muted-foreground uppercase">
                    Discount Promo Price
                  </div>
                  <div className="text-emerald-600 font-black text-sm mt-0.5">
                    {viewingMeal.discountPrice ? formatTZS(viewingMeal.discountPrice) : "None"}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] text-muted-foreground uppercase">
                    Revenue Profit Margin
                  </div>
                  <div className="text-emerald-600 font-black text-sm mt-0.5">
                    {viewingMeal.profitMargin}%
                  </div>
                </div>

                <div>
                  <div className="text-[10px] text-muted-foreground uppercase">Calories</div>
                  <div className="text-foreground font-bold mt-0.5">
                    {viewingMeal.calories} kCal
                  </div>
                </div>

                <div>
                  <div className="text-[10px] text-muted-foreground uppercase">
                    Fulfillment Station
                  </div>
                  <div className="text-foreground font-bold mt-0.5">
                    {viewingMeal.cafeteriaName}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] text-muted-foreground uppercase">
                    Low Stock Trigger
                  </div>
                  <div className="text-rose-500 font-bold mt-0.5">
                    {viewingMeal.lowStockAlert} portions
                  </div>
                </div>
              </div>

              <div className="border-t pt-3 space-y-1">
                <div className="text-[10px] text-muted-foreground uppercase">
                  Short Headline Description
                </div>
                <p className="text-[11px] leading-relaxed text-foreground font-medium">
                  {viewingMeal.shortDescription}
                </p>
              </div>

              <div className="border-t pt-3 space-y-1.5">
                <div className="text-[10px] text-muted-foreground uppercase">
                  Primary Ingredients tag-list
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  {viewingMeal.primaryIngredients.map((ing) => (
                    <Badge key={ing} variant="secondary" className="font-bold text-[10px]">
                      {ing}
                    </Badge>
                  ))}
                </div>
              </div>

              {viewingMeal.variants.length > 0 && (
                <div className="border-t pt-3 space-y-1.5">
                  <div className="text-[10px] text-muted-foreground uppercase">
                    Available Custom Sizes
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
                    {viewingMeal.variants.map((v) => (
                      <div
                        key={v.id}
                        className="border p-2 rounded flex justify-between bg-muted/20"
                      >
                        <span>{v.name}</span>
                        <span className="text-primary font-mono">{formatTZS(v.price)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="bg-muted/10 p-3 -m-6 mt-4 border-t border-border/30 rounded-b-lg">
            <Button
              onClick={() => setViewingMeal(null)}
              className="bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs"
            >
              Dismiss Preview
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MODAL: BULK CSV IMPORT */}
      <Dialog open={showImport} onOpenChange={() => setShowImport(false)}>
        <DialogContent className="max-w-md text-xs font-semibold">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-1 text-sm font-sans font-black">
              <FileSpreadsheet className="h-5 w-5 text-emerald-600" />{" "}
              <span>Bulk Spreadsheet Onboarding</span>
            </DialogTitle>
            <DialogDescription>
              Copy/paste structured comma-separated rows here to onboard items instantly in bulk.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="text-[10px] text-muted-foreground font-mono bg-muted/60 p-2.5 rounded-lg border">
              Format:
              <br />
              <code>Meal Name, Category, Price</code>
              <br />
              Example:
              <br />
              <code>Grilled Tuna Skewer, Seafood, 12000</code>
            </div>

            <textarea
              placeholder="Paste rows here..."
              value={csvContent}
              onChange={(e) => setCsvContent(e.target.value)}
              className="w-full h-32 rounded-lg border border-border bg-background px-3 py-2 outline-none text-xs font-mono"
            />
          </div>

          <DialogFooter className="bg-muted/10 p-3 -m-6 mt-4 border-t border-border/30 rounded-b-lg">
            <Button
              variant="ghost"
              onClick={() => setShowImport(false)}
              className="font-semibold text-xs"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCSVImportSubmit}
              className="bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs"
            >
              Upload and Parse
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
