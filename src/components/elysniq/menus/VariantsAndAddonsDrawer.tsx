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
import { Plus, Trash2, Edit2, Check, Scale, UtensilsCrossed, Sparkles } from "lucide-react";
import { toast } from "sonner";
import type { MenuItem, MealVariant, MealAddon } from "@/lib/elysniq-menus-types";
import { formatTZS } from "@/lib/elysniq-data";

interface VariantsAndAddonsDrawerProps {
  meal: MenuItem | null;
  onClose: () => void;
  onSave: (updatedMeal: MenuItem) => Promise<void>;
}

const DEFAULT_VARIANT_NAMES = [
  "Small",
  "Medium",
  "Large",
  "Family Size",
  "Student Size",
  "Combo Meal",
  "Custom Size",
];

export function VariantsAndAddonsDrawer({ meal, onClose, onSave }: VariantsAndAddonsDrawerProps) {
  const [variants, setVariants] = useState<MealVariant[]>([]);
  const [addons, setAddons] = useState<MealAddon[]>([]);

  // Form states for creating a new Variant
  const [vName, setVName] = useState("Medium");
  const [vCustomName, setVCustomName] = useState("");
  const [vPrice, setVPrice] = useState(0);
  const [vPrepTime, setVPrepTime] = useState(15);
  const [vCalories, setVCalories] = useState(450);
  const [vStock, setVStock] = useState(100);

  // Form states for creating a new Add-on
  const [aName, setAName] = useState("");
  const [aPrice, setAPrice] = useState(1500);

  // Load existing variants & addons
  useEffect(() => {
    if (meal) {
      setVariants(meal.variants || []);
      setAddons(meal.addons || []);
      setVPrice(meal.basePrice);
      setVPrepTime(meal.preparationTime);
      setVCalories(meal.calories);
    }
  }, [meal]);

  const handleAddVariant = () => {
    const finalName = vName === "Custom Size" ? vCustomName.trim() : vName;
    if (!finalName) {
      toast.error("Please enter a custom variant size name.");
      return;
    }

    const newVar: MealVariant = {
      id: `var-${Math.random().toString(36).substring(2, 9)}`,
      name: finalName,
      price: Number(vPrice),
      preparationTime: Number(vPrepTime),
      calories: Number(vCalories),
      stock: Number(vStock),
    };

    setVariants([...variants, newVar]);
    setVCustomName("");
    toast.success(`Variant size '${finalName}' added to queue.`);
  };

  const handleDeleteVariant = (id: string) => {
    setVariants(variants.filter((v) => v.id !== id));
  };

  const handleAddAddon = () => {
    if (!aName.trim()) {
      toast.error("Enter add-on name (e.g. Extra Avocado)");
      return;
    }

    const newAddon: MealAddon = {
      id: `add-${Math.random().toString(36).substring(2, 9)}`,
      name: aName.trim(),
      price: Number(aPrice),
      status: "active",
    };

    setAddons([...addons, newAddon]);
    setAName("");
    toast.success(`Add-on option '${newAddon.name}' added to queue.`);
  };

  const handleDeleteAddon = (id: string) => {
    setAddons(addons.filter((a) => a.id !== id));
  };

  const handleCommit = async () => {
    if (!meal) return;
    const updated: MenuItem = {
      ...meal,
      variants,
      addons,
    };
    try {
      await onSave(updated);
      toast.success(`Variants and add-on parameters committed for '${meal.name}'.`);
      onClose();
    } catch (err) {
      toast.error("Failed saving sizes & add-on choices.");
    }
  };

  return (
    <Dialog open={!!meal} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl text-xs font-semibold">
        <DialogHeader className="border-b pb-3">
          <DialogTitle className="flex items-center gap-1.5 font-sans font-black text-foreground">
            <UtensilsCrossed className="h-5 w-5 text-primary" />
            <span>Manage Sizes, Combos & Add-ons</span>
          </DialogTitle>
          <DialogDescription>
            Configure multiple pricing tiers, preparation variables, and optional side items for{" "}
            <span className="font-bold text-foreground">"{meal?.name}"</span>.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-2 max-h-[440px] overflow-y-auto pr-1">
          {/* LEFT: SIZES & VARIANTS PANEL */}
          <div className="space-y-4 border-r pr-4 border-border/40">
            <h4 className="font-bold text-foreground text-sm flex items-center gap-1.5">
              <Scale className="h-4.5 w-4.5 text-primary" /> Size Varieties & Combos
            </h4>

            {/* Quick Create Variant Form */}
            <div className="p-3 bg-muted/40 rounded-xl space-y-3 border">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase">Size Model</Label>
                  <select
                    value={vName}
                    onChange={(e) => setVName(e.target.value)}
                    className="w-full h-8 rounded border bg-background px-2 text-[11px] font-bold"
                  >
                    {DEFAULT_VARIANT_NAMES.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
                {vName === "Custom Size" && (
                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase">Custom Size Name</Label>
                    <Input
                      placeholder="e.g. Jumbo Tub"
                      value={vCustomName}
                      onChange={(e) => setVCustomName(e.target.value)}
                      className="h-8 text-[11px]"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase">Price (TZS)</Label>
                  <Input
                    type="number"
                    value={vPrice}
                    onChange={(e) => setVPrice(Number(e.target.value))}
                    className="h-8 text-[11px] font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase">Prep Time (Mins)</Label>
                  <Input
                    type="number"
                    value={vPrepTime}
                    onChange={(e) => setVPrepTime(Number(e.target.value))}
                    className="h-8 text-[11px]"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase">Calories (kCal)</Label>
                  <Input
                    type="number"
                    value={vCalories}
                    onChange={(e) => setVCalories(Number(e.target.value))}
                    className="h-8 text-[11px]"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase">Stock Available</Label>
                  <Input
                    type="number"
                    value={vStock}
                    onChange={(e) => setVStock(Number(e.target.value))}
                    className="h-8 text-[11px]"
                  />
                </div>
              </div>

              <Button
                onClick={handleAddVariant}
                size="sm"
                className="w-full h-8 text-[10px] font-bold bg-primary hover:bg-primary-hover text-white gap-1"
              >
                <Plus className="h-3.5 w-3.5" /> Enlist Variant Size
              </Button>
            </div>

            {/* List Tiers */}
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/40 text-[9px] uppercase tracking-wider">
                  <TableRow>
                    <TableHead>Size Name</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-center">Stock</TableHead>
                    <TableHead className="text-right"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="text-[11px]">
                  {variants.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-4">
                        Only the base selling size is registered.
                      </TableCell>
                    </TableRow>
                  ) : (
                    variants.map((v) => (
                      <TableRow key={v.id}>
                        <TableCell className="font-bold text-foreground">
                          {v.name}
                          <div className="text-[9px] text-muted-foreground font-mono">
                            {v.preparationTime}m • {v.calories}cal
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-bold text-primary">
                          {formatTZS(v.price)}
                        </TableCell>
                        <TableCell className="text-center font-mono">{v.stock}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteVariant(v.id)}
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
          </div>

          {/* RIGHT: COMPLEMENTARY ADD-ONS PANEL */}
          <div className="space-y-4">
            <h4 className="font-bold text-foreground text-sm flex items-center gap-1.5">
              <Sparkles className="h-4.5 w-4.5 text-primary" /> Optional Meal Add-on Upgrades
            </h4>

            {/* Create Add-on form */}
            <div className="p-3 bg-muted/40 rounded-xl space-y-3 border">
              <div className="space-y-1">
                <Label className="text-[10px] uppercase">Add-on Item Name</Label>
                <Input
                  placeholder="e.g. Extra Creamy Cheese Dip"
                  value={aName}
                  onChange={(e) => setAName(e.target.value)}
                  className="h-8 text-[11px]"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-[10px] uppercase">Add-on Price (TZS)</Label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">
                    TZS
                  </span>
                  <Input
                    type="number"
                    value={aPrice}
                    onChange={(e) => setAPrice(Number(e.target.value))}
                    className="h-8 text-[11px] pl-10 font-bold"
                  />
                </div>
              </div>

              <Button
                onClick={handleAddAddon}
                size="sm"
                className="w-full h-8 text-[10px] font-bold bg-primary hover:bg-primary-hover text-white gap-1"
              >
                <Plus className="h-3.5 w-3.5" /> Enlist Extra Side Choice
              </Button>
            </div>

            {/* List add-ons */}
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/40 text-[9px] uppercase tracking-wider">
                  <TableRow>
                    <TableHead>Extra Component</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="text-[11px]">
                  {addons.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center text-muted-foreground py-4">
                        No customized extras or side add-ons registered.
                      </TableCell>
                    </TableRow>
                  ) : (
                    addons.map((a) => (
                      <TableRow key={a.id}>
                        <TableCell className="font-bold text-foreground">{a.name}</TableCell>
                        <TableCell className="text-right font-bold text-emerald-600">
                          +{formatTZS(a.price)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteAddon(a.id)}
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
            <Check className="h-4 w-4" /> Commit Configurations
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
