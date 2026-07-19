import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Trash2, ShieldAlert, Check, Leaf, HeartCrack } from "lucide-react";
import { toast } from "sonner";
import type { MenuItem, Ingredient } from "@/lib/elysniq-menus-types";
import { formatTZS } from "@/lib/elysniq-data";

interface IngredientsAndAllergensDrawerProps {
  meal: MenuItem | null;
  onClose: () => void;
  onSave: (updatedMeal: MenuItem) => Promise<void>;
}

const ALLERGEN_LIST = [
  "Milk",
  "Eggs",
  "Fish",
  "Shellfish",
  "Peanuts",
  "Tree Nuts",
  "Soy",
  "Wheat",
  "Sesame",
  "Gluten",
];

export function IngredientsAndAllergensDrawer({
  meal,
  onClose,
  onSave,
}: IngredientsAndAllergensDrawerProps) {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [markedAllergens, setMarkedAllergens] = useState<string[]>([]);

  // Form state for creating an Ingredient
  const [iName, setIName] = useState("");
  const [iQty, setIQty] = useState(1);
  const [iUnit, setIUnit] = useState("kg");
  const [iSupplier, setISupplier] = useState("");
  const [iCost, setICost] = useState(1000);
  const [iAllergen, setIAllergen] = useState("None");
  const [iAvailability, setIAvailability] = useState<"in_stock" | "low_stock" | "out_of_stock">(
    "in_stock",
  );

  // Load existing ingredients and scan allergens
  useEffect(() => {
    if (meal) {
      setIngredients(meal.ingredientsList || []);

      // Determine allergens based on dietary attributes or tags
      const activeAllergenTags: string[] = [];
      if (!meal.isNutFree) activeAllergenTags.push("Peanuts", "Tree Nuts");
      if (meal.isGlutenFree === false) activeAllergenTags.push("Gluten", "Wheat");
      if (meal.isDairyFree === false) activeAllergenTags.push("Milk");

      // Let's also parse if any ingredients explicitly have allergens mapped
      (meal.ingredientsList || []).forEach((ing) => {
        if (ing.allergen !== "None" && !activeAllergenTags.includes(ing.allergen)) {
          activeAllergenTags.push(ing.allergen);
        }
      });

      setMarkedAllergens(activeAllergenTags);
    }
  }, [meal]);

  const handleAddIngredient = () => {
    if (!iName.trim()) {
      toast.error("Please enter ingredient name.");
      return;
    }

    const newIng: Ingredient = {
      id: `ing-${Math.random().toString(36).substring(2, 9)}`,
      name: iName.trim(),
      quantity: Number(iQty),
      unit: iUnit.trim() || "pcs",
      supplier: iSupplier.trim() || "Local Dar Market",
      cost: Number(iCost),
      allergen: iAllergen,
      availability: iAvailability,
    };

    setIngredients([...ingredients, newIng]);

    // Automatically flag allergen if mapped
    if (newIng.allergen !== "None" && !markedAllergens.includes(newIng.allergen)) {
      setMarkedAllergens([...markedAllergens, newIng.allergen]);
    }

    setIName("");
    setISupplier("");
    toast.success(`Ingredient '${newIng.name}' queued.`);
  };

  const handleDeleteIngredient = (id: string) => {
    setIngredients(ingredients.filter((i) => i.id !== id));
  };

  const toggleAllergen = (allg: string) => {
    if (markedAllergens.includes(allg)) {
      setMarkedAllergens(markedAllergens.filter((a) => a !== allg));
    } else {
      setMarkedAllergens([...markedAllergens, allg]);
    }
  };

  const handleCommit = async () => {
    if (!meal) return;

    // Map marked allergens back to dietary settings
    const updated: MenuItem = {
      ...meal,
      ingredientsList: ingredients,
      // Update boolean tags in line with allergens selected
      isNutFree: !markedAllergens.includes("Peanuts") && !markedAllergens.includes("Tree Nuts"),
      isGlutenFree: !markedAllergens.includes("Gluten") && !markedAllergens.includes("Wheat"),
      isDairyFree: !markedAllergens.includes("Milk"),
      // Append string arrays for quick visual labels
      primaryIngredients: ingredients.map((i) => i.name),
    };

    try {
      await onSave(updated);
      toast.success(`Recipe composition and allergen alerts committed for '${meal.name}'.`);
      onClose();
    } catch (err) {
      toast.error("Failed saving recipe details.");
    }
  };

  return (
    <Dialog open={!!meal} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl text-xs font-semibold">
        <DialogHeader className="border-b pb-3">
          <DialogTitle className="flex items-center gap-1.5 font-sans font-black text-foreground">
            <ShieldAlert className="h-5 w-5 text-rose-500" />
            <span>Recipe Ingredients & Healthcare Allergens Manager</span>
          </DialogTitle>
          <DialogDescription>
            Onboard raw ingredients, cost margins, supplier logs, and select present allergens to
            protect student diners with metabolic restrictions.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 py-2 max-h-[440px] overflow-y-auto pr-1">
          {/* COLUMN 1: ADD NEW INGREDIENT FORM */}
          <div className="space-y-4 border-r pr-4 border-border/40">
            <h4 className="font-bold text-foreground text-sm flex items-center gap-1.5">
              <Leaf className="h-4.5 w-4.5 text-primary" /> Onboard Ingredient
            </h4>

            <div className="p-3 bg-muted/40 border rounded-xl space-y-3">
              <div className="space-y-1">
                <Label className="text-[10px] uppercase">Ingredient Name *</Label>
                <Input
                  placeholder="e.g. Premium Sourdough Flour"
                  value={iName}
                  onChange={(e) => setIName(e.target.value)}
                  className="h-8 text-[11px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase">Qty Quantity</Label>
                  <Input
                    type="number"
                    value={iQty}
                    onChange={(e) => setIQty(Number(e.target.value))}
                    className="h-8 text-[11px]"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase">Measurement Unit</Label>
                  <Input
                    placeholder="e.g. kg, liters, bags"
                    value={iUnit}
                    onChange={(e) => setIUnit(e.target.value)}
                    className="h-8 text-[11px]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-[10px] uppercase">Supplier Vendor</Label>
                <Input
                  placeholder="e.g. Kariakoo Millers Ltd"
                  value={iSupplier}
                  onChange={(e) => setISupplier(e.target.value)}
                  className="h-8 text-[11px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase">Cost price (TZS)</Label>
                  <Input
                    type="number"
                    value={iCost}
                    onChange={(e) => setICost(Number(e.target.value))}
                    className="h-8 text-[11px] font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase">Associated Allergen</Label>
                  <select
                    value={iAllergen}
                    onChange={(e) => setIAllergen(e.target.value)}
                    className="w-full h-8 rounded border bg-background px-2 text-[10px] font-bold"
                  >
                    <option value="None">None</option>
                    {ALLERGEN_LIST.map((allg) => (
                      <option key={allg} value={allg}>
                        {allg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-[10px] uppercase">Fulfillment Status</Label>
                <select
                  value={iAvailability}
                  onChange={(e) =>
                    setIAvailability(e.target.value as "in_stock" | "low_stock" | "out_of_stock")
                  }
                  className="w-full h-8 rounded border bg-background px-2 text-[10px] font-bold"
                >
                  <option value="in_stock">In Stock</option>
                  <option value="low_stock">Low Stock (Alert)</option>
                  <option value="out_of_stock">Out of Stock</option>
                </select>
              </div>

              <Button
                onClick={handleAddIngredient}
                size="sm"
                className="w-full h-8 text-[10px] font-bold bg-primary hover:bg-primary-hover text-white gap-1"
              >
                <Plus className="h-3.5 w-3.5" /> Enlist Recipe Item
              </Button>
            </div>
          </div>

          {/* COLUMN 2: ACTIVE INGREDIENTS LIST TABLE */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="font-bold text-foreground text-sm flex items-center gap-1.5">
                <Leaf className="h-4.5 w-4.5 text-emerald-600" /> Active Recipe Components
              </h4>
              <Badge variant="outline" className="font-mono font-bold">
                {ingredients.length} items
              </Badge>
            </div>

            <div className="border rounded-lg overflow-hidden max-h-[180px] overflow-y-auto">
              <Table>
                <TableHeader className="bg-muted/40 text-[9px] uppercase tracking-wider">
                  <TableRow>
                    <TableHead>Component Details</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead className="text-right">Unit Cost</TableHead>
                    <TableHead className="text-right"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="text-[11px]">
                  {ingredients.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-6">
                        No recipe items on file. Primary text descriptions will represent
                        ingredients.
                      </TableCell>
                    </TableRow>
                  ) : (
                    ingredients.map((ing) => (
                      <TableRow key={ing.id}>
                        <TableCell className="font-bold text-foreground">
                          {ing.name}
                          <div className="text-[9px] text-muted-foreground">
                            Qty: {ing.quantity} {ing.unit}
                            {ing.allergen !== "None" && (
                              <span className="text-rose-600 font-bold ml-1.5">
                                • Alert: {ing.allergen}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-[10px]">
                          {ing.supplier}
                        </TableCell>
                        <TableCell className="text-right font-bold text-foreground">
                          {formatTZS(ing.cost)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteIngredient(ing.id)}
                            className="h-6 w-6 text-rose-500 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* HEALTHY ALLERGEN CHECKS PANEL */}
            <div className="border-t pt-4 space-y-3">
              <h4 className="font-bold text-foreground text-sm flex items-center gap-1.5">
                <HeartCrack className="h-4.5 w-4.5 text-rose-600" /> Medical Allergen Warnings
                (Manual override toggles)
              </h4>
              <p className="text-[10px] text-muted-foreground">
                Marking an allergen will automatically label the meal card and flag alerts for
                compromised student diners.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {ALLERGEN_LIST.map((allg) => {
                  const selected = markedAllergens.includes(allg);
                  return (
                    <button
                      key={allg}
                      type="button"
                      onClick={() => toggleAllergen(allg)}
                      className={`h-8 rounded-lg text-[10px] font-bold border transition-all ${
                        selected
                          ? "bg-rose-50 text-rose-700 border-rose-300 ring-1 ring-rose-300"
                          : "bg-background text-muted-foreground border-border hover:bg-muted/40"
                      }`}
                    >
                      {allg}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="bg-muted/10 p-3 -m-6 mt-4 border-t border-border/30 rounded-b-lg">
          <Button variant="ghost" onClick={onClose} className="font-semibold text-xs">
            Cancel
          </Button>
          <Button
            onClick={handleCommit}
            className="bg-primary hover:bg-primary-hover text-white font-bold text-xs gap-1"
          >
            <Check className="h-4 w-4" /> Save Specifications
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
