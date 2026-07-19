import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  DollarSign,
  Clock,
  Apple,
  UtensilsCrossed,
  FileCode,
  Image as ImageIcon,
  Check,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";
import type { MenuItem, CuisineType, AvailabilityStatus } from "@/lib/elysniq-menus-types";

interface MealCreationWizardProps {
  initialMeal?: MenuItem | null;
  onComplete: (meal: MenuItem) => Promise<void>;
  onCancel: () => void;
  categories: string[];
}

const STEPS = [
  "Basic Info",
  "Media & Files",
  "Pricing",
  "Preparation",
  "Nutrition",
  "Dietary Info",
  "Ingredients",
  "Availability",
];

const WEEK_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function MealCreationWizard({
  initialMeal,
  onComplete,
  onCancel,
  categories,
}: MealCreationWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);

  // --- FORM STATES ---
  // Step 1: Basic
  const [name, setName] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [fullDesc, setFullDesc] = useState("");
  const [category, setCategory] = useState("");
  const [vendorName, setVendorName] = useState("Mlimani Catering Co.");
  const [cafeteriaName, setCafeteriaName] = useState("Mlimani Central Cafe");
  const [sku, setSku] = useState("");
  const [barcode, setBarcode] = useState("");
  const [mealCode, setMealCode] = useState("");

  // Step 2: Images
  const [primaryImage, setPrimaryImage] = useState("");
  const [galleryInput, setGalleryInput] = useState("");
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState("");
  const [threeSixtyImageUrl, setThreeSixtyImageUrl] = useState("");

  // Step 3: Pricing
  const [basePrice, setBasePrice] = useState(5000);
  const [discountPrice, setDiscountPrice] = useState<number | undefined>(undefined);
  const [tax, setTax] = useState(18); // default VAT %
  const [serviceCharge, setServiceCharge] = useState(500);
  const [costPrice, setCostPrice] = useState(2500);
  const [currency, setCurrency] = useState("TZS");

  // Step 4: Prep
  const [prepTime, setPrepTime] = useState(15);
  const [cookingTime, setCookingTime] = useState(10);
  const [servingSize, setServingSize] = useState("1 Plate");
  const [portionSize, setPortionSize] = useState("400g");
  const [minOrder, setMinOrder] = useState(1);
  const [maxOrder, setMaxOrder] = useState(10);

  // Step 5: Nutrition
  const [calories, setCalories] = useState(450);
  const [protein, setProtein] = useState(20);
  const [carbs, setCarbs] = useState(60);
  const [fat, setFat] = useState(15);
  const [fiber, setFiber] = useState(4);
  const [sugar, setSugar] = useState(5);
  const [sodium, setSodium] = useState(320);
  const [cholesterol, setCholesterol] = useState(45);

  // Step 6: Dietary
  const [isVeg, setIsVeg] = useState(false);
  const [isVegan, setIsVegan] = useState(false);
  const [isHalal, setIsHalal] = useState(true);
  const [isKosher, setIsKosher] = useState(false);
  const [isGlutenFree, setIsGlutenFree] = useState(false);
  const [isDairyFree, setIsDairyFree] = useState(false);
  const [isNutFree, setIsNutFree] = useState(true);
  const [isOrganic, setIsOrganic] = useState(false);
  const [isHealthy, setIsHealthy] = useState(false);
  const [cuisine, setCuisine] = useState<CuisineType>("None");
  const [spicyLevel, setSpicyLevel] = useState<0 | 1 | 2 | 3>(0);

  // Step 7: Ingredients
  const [ingInput, setIngInput] = useState("");
  const [primaryIngs, setPrimaryIngs] = useState<string[]>([]);
  const [optIngInput, setOptIngInput] = useState("");
  const [optionalIngs, setOptionalIngs] = useState<string[]>([]);
  const [recipeNotes, setRecipeNotes] = useState("");
  const [cookingInst, setCookingInst] = useState("");

  // Step 8: Availability
  const [selectedDays, setSelectedDays] = useState<string[]>(WEEK_DAYS);
  const [timeStart, setTimeStart] = useState("07:00");
  const [timeEnd, setTimeEnd] = useState("22:00");
  const [seasonal, setSeasonal] = useState("All Year");
  const [stockQty, setStockQty] = useState(100);
  const [lowStockAlert, setLowStockAlert] = useState(15);
  const [availabilityStatus, setAvailabilityStatus] =
    useState<AvailabilityStatus>("always_available");

  // Load existing data if editing
  useEffect(() => {
    if (initialMeal) {
      setName(initialMeal.name);
      setShortDesc(initialMeal.shortDescription);
      setFullDesc(initialMeal.fullDescription);
      setCategory(initialMeal.category);
      setVendorName(initialMeal.vendorName);
      setCafeteriaName(initialMeal.cafeteriaName);
      setSku(initialMeal.sku);
      setBarcode(initialMeal.barcode || "");
      setMealCode(initialMeal.mealCode);
      setPrimaryImage(initialMeal.primaryImage);
      setGalleryImages(initialMeal.galleryImages || []);
      setVideoUrl(initialMeal.videoUrl || "");
      setThreeSixtyImageUrl(initialMeal.threeSixtyImageUrl || "");
      setBasePrice(initialMeal.basePrice);
      setDiscountPrice(initialMeal.discountPrice);
      setTax(initialMeal.tax);
      setServiceCharge(initialMeal.serviceCharge);
      setCostPrice(initialMeal.costPrice);
      setCurrency(initialMeal.currency);
      setPrepTime(initialMeal.preparationTime);
      setCookingTime(initialMeal.cookingTime);
      setServingSize(initialMeal.servingSize);
      setPortionSize(initialMeal.portionSize);
      setMinOrder(initialMeal.minOrderQuantity);
      setMaxOrder(initialMeal.maxOrderQuantity);
      setCalories(initialMeal.calories);
      setProtein(initialMeal.protein);
      setCarbs(initialMeal.carbohydrates);
      setFat(initialMeal.fat);
      setFiber(initialMeal.fiber || 0);
      setSugar(initialMeal.sugar || 0);
      setSodium(initialMeal.sodium || 0);
      setCholesterol(initialMeal.cholesterol || 0);
      setIsVeg(initialMeal.isVegetarian);
      setIsVegan(initialMeal.isVegan);
      setIsHalal(initialMeal.isHalal);
      setIsKosher(initialMeal.isKosher);
      setIsGlutenFree(initialMeal.isGlutenFree);
      setIsDairyFree(initialMeal.isDairyFree);
      setIsNutFree(initialMeal.isNutFree);
      setIsOrganic(initialMeal.isOrganic);
      setIsHealthy(initialMeal.isHealthyMeal);
      setCuisine(initialMeal.cuisine);
      setSpicyLevel(initialMeal.spicyLevel);
      setPrimaryIngs(initialMeal.primaryIngredients || []);
      setOptionalIngs(initialMeal.optionalIngredients || []);
      setRecipeNotes(initialMeal.recipeNotes || "");
      setCookingInst(initialMeal.cookingInstructions || "");
      setSelectedDays(initialMeal.availableDays || WEEK_DAYS);
      setTimeStart(initialMeal.availableTimeStart);
      setTimeEnd(initialMeal.availableTimeEnd);
      setSeasonal(initialMeal.seasonalAvailability || "All Year");
      setStockQty(initialMeal.stockQuantity);
      setLowStockAlert(initialMeal.lowStockAlert);
      setAvailabilityStatus(initialMeal.availabilityStatus);
    } else {
      // Set default category
      if (categories.length > 0) {
        setCategory(categories[0]);
      }
    }
  }, [initialMeal, categories]);

  // Handle SKU & Code generation on name blur
  const handleNameBlur = () => {
    if (!name) return;
    const clean = name
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .substring(0, 4);
    if (!sku) {
      setSku(`E-${clean}-${Math.floor(Math.random() * 900 + 100)}`);
    }
    if (!mealCode) {
      setMealCode(`${clean}-${Math.floor(Math.random() * 90 + 10)}`);
    }
  };

  // Calculations for Step 3: Profit Margin
  const profitMargin = useMemo(() => {
    const finalPrice = discountPrice || basePrice;
    if (finalPrice <= 0 || costPrice <= 0) return 0;
    return Math.round(((finalPrice - costPrice) / finalPrice) * 100);
  }, [basePrice, discountPrice, costPrice]);

  // Stepper navigation guards
  const handleNext = () => {
    if (currentStep === 0 && (!name || !category)) {
      toast.error("Please enter Meal Name and select a Category.");
      return;
    }
    if (currentStep === 1 && !primaryImage) {
      // Fallback
      setPrimaryImage(
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&fit=crop&q=80",
      );
    }
    if (currentStep === STEPS.length - 1) {
      handleFinalizeSubmit();
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(0, prev - 1));
  };

  // Array inputs helper
  const handleAddPrimaryIng = () => {
    if (ingInput.trim() && !primaryIngs.includes(ingInput.trim())) {
      setPrimaryIngs([...primaryIngs, ingInput.trim()]);
      setIngInput("");
    }
  };

  const handleAddOptionalIng = () => {
    if (optIngInput.trim() && !optionalIngs.includes(optIngInput.trim())) {
      setOptionalIngs([...optionalIngs, optIngInput.trim()]);
      setOptIngInput("");
    }
  };

  const toggleDay = (day: string) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter((d) => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const handleFinalizeSubmit = async () => {
    const finalMeal: MenuItem = {
      id: initialMeal?.id || `meal-${Math.random().toString(36).substring(2, 9)}`,
      name: name.trim(),
      shortDescription: shortDesc.trim() || `${name} served fresh.`,
      fullDescription: fullDesc.trim(),
      category,
      vendorId: initialMeal?.vendorId || "v-mlimani-catering",
      vendorName: initialMeal?.vendorName || vendorName,
      cafeteriaId: initialMeal?.cafeteriaId || "caf-1",
      cafeteriaName: initialMeal?.cafeteriaName || cafeteriaName,
      sku: sku.trim() || `E-MEAL-${Math.floor(Math.random() * 9000 + 1000)}`,
      barcode: barcode.trim() ? barcode.trim() : undefined,
      mealCode: mealCode.trim() || `M-${Math.floor(Math.random() * 900 + 100)}`,
      primaryImage:
        primaryImage.trim() ||
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&fit=crop&q=80",
      galleryImages,
      videoUrl: videoUrl.trim() ? videoUrl.trim() : undefined,
      threeSixtyImageUrl: threeSixtyImageUrl.trim() ? threeSixtyImageUrl.trim() : undefined,
      basePrice: Number(basePrice),
      discountPrice: discountPrice ? Number(discountPrice) : undefined,
      tax: Number(tax),
      serviceCharge: Number(serviceCharge),
      costPrice: Number(costPrice),
      profitMargin,
      currency,
      preparationTime: Number(prepTime),
      cookingTime: Number(cookingTime),
      servingSize,
      portionSize,
      minOrderQuantity: Number(minOrder),
      maxOrderQuantity: Number(maxOrder),
      calories: Number(calories),
      protein: Number(protein),
      carbohydrates: Number(carbs),
      fat: Number(fat),
      fiber: Number(fiber),
      sugar: Number(sugar),
      sodium: Number(sodium),
      cholesterol: Number(cholesterol),
      isVegetarian: isVeg,
      isVegan,
      isHalal,
      isKosher,
      isGlutenFree,
      isDairyFree,
      isNutFree,
      isOrganic,
      isHealthyMeal: isHealthy,
      cuisine,
      spicyLevel,
      primaryIngredients: primaryIngs.length > 0 ? primaryIngs : ["Fresh Ingredients"],
      optionalIngredients: optionalIngs,
      recipeNotes: recipeNotes.trim() ? recipeNotes.trim() : undefined,
      cookingInstructions: cookingInst.trim() ? cookingInst.trim() : undefined,
      availableDays: selectedDays,
      availableTimeStart: timeStart,
      availableTimeEnd: timeEnd,
      seasonalAvailability: seasonal,
      stockQuantity: Number(stockQty),
      lowStockAlert: Number(lowStockAlert),
      availabilityStatus,
      rating: initialMeal?.rating || 5.0,
      ordersCount: initialMeal?.ordersCount || 0,
      status: initialMeal?.status || "active",
      featured: initialMeal?.featured || false,
      joinedDate: initialMeal?.joinedDate || new Date().toISOString(),
      popularityScore: initialMeal?.popularityScore || 50,
      isTrending: initialMeal?.isTrending || false,
      variants: initialMeal?.variants || [],
      addons: initialMeal?.addons || [],
      ingredientsList: initialMeal?.ingredientsList || [],
    };

    try {
      await onComplete(finalMeal);
    } catch (err) {
      toast.error("Failed submitting meal wizard details.");
    }
  };

  return (
    <Card className="border shadow-none bg-background">
      <CardContent className="p-6 space-y-6">
        {/* STEP HEADER INDICATOR */}
        <div className="space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="font-black text-primary uppercase tracking-widest">
              {initialMeal ? "Modify Meal" : "Onboard Meal Partner"} — Step {currentStep + 1} of{" "}
              {STEPS.length}
            </span>
            <span className="font-bold text-muted-foreground">{STEPS[currentStep]}</span>
          </div>

          <div className="flex gap-1 h-1.5 bg-muted rounded-full overflow-hidden">
            {STEPS.map((step, idx) => (
              <div
                key={step}
                className={`flex-1 rounded-full transition-all duration-300 ${
                  idx <= currentStep ? "bg-brand-gradient" : "bg-muted"
                }`}
              />
            ))}
          </div>
        </div>

        {/* STEP BODY */}
        <div className="min-h-[300px] py-2">
          {/* STEP 1: BASIC INFORMATION */}
          {currentStep === 0 && (
            <div className="space-y-4 max-w-2xl">
              <div className="space-y-1.5">
                <Label className="text-xs">Meal Name *</Label>
                <Input
                  placeholder="e.g. Traditional Goat Nyama Choma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={handleNameBlur}
                  className="font-bold text-sm h-10"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Menu Category *</Label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-10 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs font-bold"
                  >
                    <option value="">Select category...</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Serving Cafeteria Station</Label>
                  <select
                    value={cafeteriaName}
                    onChange={(e) => setCafeteriaName(e.target.value)}
                    className="w-full h-10 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs font-bold"
                  >
                    <option value="Mlimani Central Cafe">Mlimani Central Cafe</option>
                    <option value="Muhimbili Wellness Kitchen">Muhimbili Wellness Kitchen</option>
                    <option value="Kariakoo Corporate Lounge">Kariakoo Corporate Lounge</option>
                    <option value="SUA Green Bowl">SUA Green Bowl</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Short Headline Description *</Label>
                <Input
                  placeholder="e.g. Sizzling goat ribs seared on traditional acacia charcoal..."
                  value={shortDesc}
                  onChange={(e) => setShortDesc(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Full Rich Culinary Description</Label>
                <textarea
                  placeholder="Provide details about culinary origins, preparation standard, and presentation styling..."
                  value={fullDesc}
                  onChange={(e) => setFullDesc(e.target.value)}
                  className="w-full h-24 rounded-lg border border-border bg-background px-3 py-2 outline-none text-xs font-semibold"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">System SKU Code</Label>
                  <Input
                    placeholder="Auto-generated"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Meal Code</Label>
                  <Input
                    placeholder="Auto-generated"
                    value={mealCode}
                    onChange={(e) => setMealCode(e.target.value)}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">UPC Barcode (Optional)</Label>
                  <Input
                    placeholder="e.g. 620000001"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    className="font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: IMAGES & FILES */}
          {currentStep === 1 && (
            <div className="space-y-4 max-w-2xl">
              <div className="space-y-1.5">
                <Label className="text-xs">Primary Image Web URL *</Label>
                <Input
                  placeholder="https://images.unsplash.com/..."
                  value={primaryImage}
                  onChange={(e) => setPrimaryImage(e.target.value)}
                />
                <p className="text-[10px] text-muted-foreground">
                  Provide a clean Unsplash or CDN graphic.
                </p>
              </div>

              {primaryImage && (
                <div className="h-40 rounded-xl overflow-hidden border w-64 bg-muted">
                  <img
                    src={primaryImage}
                    alt="Cover preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    onError={() =>
                      toast.error("Invalid cover photo URL. Standard placeholder used.")
                    }
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-xs">Gallery Carousel Images</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add extra image URL..."
                    value={galleryInput}
                    onChange={(e) => setGalleryInput(e.target.value)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      if (galleryInput && !galleryImages.includes(galleryInput)) {
                        setGalleryImages([...galleryImages, galleryInput]);
                        setGalleryInput("");
                      }
                    }}
                    className="font-bold text-xs"
                  >
                    Add
                  </Button>
                </div>
                {galleryImages.length > 0 && (
                  <div className="flex gap-2 flex-wrap pt-1">
                    {galleryImages.map((img, idx) => (
                      <div key={idx} className="relative h-14 w-20 rounded border overflow-hidden">
                        <img
                          src={img}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setGalleryImages(galleryImages.filter((_, i) => i !== idx))
                          }
                          className="absolute top-0.5 right-0.5 h-4 w-4 rounded-full bg-red-600 text-white font-black text-[9px] flex items-center justify-center"
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Video Walkthrough URL (Optional)</Label>
                  <Input
                    placeholder="https://youtube.com/embed/..."
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">360-View Panoramic Image (Future Ready)</Label>
                  <Input
                    placeholder="https://elysniq.com/panoramas/..."
                    value={threeSixtyImageUrl}
                    onChange={(e) => setThreeSixtyImageUrl(e.target.value)}
                    disabled
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: PRICING */}
          {currentStep === 2 && (
            <div className="space-y-4 max-w-2xl">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Base Retail Price (TZS) *</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">
                      TZS
                    </span>
                    <Input
                      type="number"
                      value={basePrice}
                      onChange={(e) => setBasePrice(Number(e.target.value))}
                      className="pl-12 font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Discount Price (TZS)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">
                      TZS
                    </span>
                    <Input
                      type="number"
                      placeholder="e.g. 4500"
                      value={discountPrice || ""}
                      onChange={(e) =>
                        setDiscountPrice(e.target.value ? Number(e.target.value) : undefined)
                      }
                      className="pl-12 text-emerald-600 font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Wholesale/Cost Price (TZS)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">
                      TZS
                    </span>
                    <Input
                      type="number"
                      value={costPrice}
                      onChange={(e) => setCostPrice(Number(e.target.value))}
                      className="pl-12 text-rose-600 font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">VAT Tax Rate (%)</Label>
                  <Input
                    type="number"
                    value={tax}
                    onChange={(e) => setTax(Number(e.target.value))}
                    className="font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Service Charge Fee (TZS)</Label>
                  <Input
                    type="number"
                    value={serviceCharge}
                    onChange={(e) => setServiceCharge(Number(e.target.value))}
                    className="font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Trading Currency</Label>
                  <Input
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    disabled
                    className="font-mono font-bold"
                  />
                </div>
              </div>

              {/* PROFIT MARGIN INSIGHT */}
              <div className="p-4 bg-muted/40 rounded-xl border flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-[10px] text-muted-foreground uppercase font-black tracking-wider flex items-center gap-1.5">
                    <DollarSign className="h-4 w-4 text-emerald-500" /> Revenue Integrity
                    Calculation
                  </div>
                  <h4 className="text-sm font-bold text-foreground">Calculated Profit Margin</h4>
                  <p className="text-[11px] text-muted-foreground">
                    Profit margin calculated automatically as:{" "}
                    <code>((Selling Price - Cost Price) / Selling Price) * 100</code>
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-emerald-600">{profitMargin}%</div>
                  <Badge className="bg-emerald-500/10 text-emerald-600 border-none uppercase font-black text-[9px] mt-1">
                    {profitMargin >= 40 ? "Healthy Margin" : "Low Margin"}
                  </Badge>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: PREPARATION */}
          {currentStep === 3 && (
            <div className="space-y-4 max-w-2xl">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Preparation/Assembly Time (Mins) *</Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="number"
                      value={prepTime}
                      onChange={(e) => setPrepTime(Number(e.target.value))}
                      className="pl-9 font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Oven/Cooking Time (Mins)</Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="number"
                      value={cookingTime}
                      onChange={(e) => setCookingTime(Number(e.target.value))}
                      className="pl-9 font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Serving Size Unit</Label>
                  <Input
                    placeholder="e.g. 1 Plate, 1 Bowl, 8 Slices"
                    value={servingSize}
                    onChange={(e) => setServingSize(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Portion Net Weight</Label>
                  <Input
                    placeholder="e.g. 350g, 500ml"
                    value={portionSize}
                    onChange={(e) => setPortionSize(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Minimum Order Qty</Label>
                  <Input
                    type="number"
                    value={minOrder}
                    onChange={(e) => setMinOrder(Number(e.target.value))}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Maximum Order Qty</Label>
                  <Input
                    type="number"
                    value={maxOrder}
                    onChange={(e) => setMaxOrder(Number(e.target.value))}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: NUTRITION */}
          {currentStep === 4 && (
            <div className="space-y-4 max-w-2xl">
              <div className="p-3 bg-teal-500/10 border border-teal-500/20 rounded-xl text-[11px] text-teal-700 font-semibold flex items-center gap-1.5">
                <Apple className="h-4.5 w-4.5 text-teal-600" />
                <span>
                  Nutrition parameters will be visible to students for health and dietary planning
                  on their dashboard.
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Calories (kCal) *</Label>
                  <Input
                    type="number"
                    value={calories}
                    onChange={(e) => setCalories(Number(e.target.value))}
                    className="font-bold"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Protein (g)</Label>
                  <Input
                    type="number"
                    value={protein}
                    onChange={(e) => setProtein(Number(e.target.value))}
                    className="font-bold"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Carbohydrates (g)</Label>
                  <Input
                    type="number"
                    value={carbs}
                    onChange={(e) => setCarbs(Number(e.target.value))}
                    className="font-bold"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Fat (g)</Label>
                  <Input
                    type="number"
                    value={fat}
                    onChange={(e) => setFat(Number(e.target.value))}
                    className="font-bold"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Fiber (g)</Label>
                  <Input
                    type="number"
                    value={fiber}
                    onChange={(e) => setFiber(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Sugar (g)</Label>
                  <Input
                    type="number"
                    value={sugar}
                    onChange={(e) => setSugar(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Sodium (mg)</Label>
                  <Input
                    type="number"
                    value={sodium}
                    onChange={(e) => setSodium(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Cholesterol (mg)</Label>
                  <Input
                    type="number"
                    value={cholesterol}
                    onChange={(e) => setCholesterol(Number(e.target.value))}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: DIETARY INFORMATION */}
          {currentStep === 5 && (
            <div className="space-y-4 max-w-2xl">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Culinary Cuisine Type</Label>
                  <select
                    value={cuisine}
                    onChange={(e) => setCuisine(e.target.value as CuisineType)}
                    className="w-full h-10 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs font-bold"
                  >
                    <option value="None">None (Standard local)</option>
                    <option value="African">African (Traditional)</option>
                    <option value="Asian">Asian</option>
                    <option value="Chinese">Chinese</option>
                    <option value="Indian">Indian</option>
                    <option value="Italian">Italian</option>
                    <option value="Mexican">Mexican</option>
                    <option value="American">American</option>
                    <option value="Mediterranean">Mediterranean</option>
                    <option value="Middle Eastern">Middle Eastern</option>
                    <option value="Japanese">Japanese</option>
                    <option value="Korean">Korean</option>
                    <option value="Thai">Thai</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Spicy Heat Level</Label>
                  <select
                    value={spicyLevel}
                    onChange={(e) => setSpicyLevel(Number(e.target.value) as 0 | 1 | 2 | 3)}
                    className="w-full h-10 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs font-bold"
                  >
                    <option value={0}>Mild (0/3 Spicy)</option>
                    <option value={1}>Medium (1/3 Spicy)</option>
                    <option value={2}>Hot (2/3 Spicy)</option>
                    <option value={3}>Super Heat Fire (3/3 Spicy)</option>
                  </select>
                </div>
              </div>

              <div className="border-t pt-4 space-y-3">
                <Label className="text-xs text-muted-foreground uppercase font-black tracking-wider">
                  Dietary Toggles
                </Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <label className="flex items-center gap-2 cursor-pointer font-bold border rounded-lg p-2.5 hover:bg-muted/30">
                    <input
                      type="checkbox"
                      checked={isVeg}
                      onChange={(e) => setIsVeg(e.target.checked)}
                      className="accent-primary h-4 w-4"
                    />
                    <span>Vegetarian</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-bold border rounded-lg p-2.5 hover:bg-muted/30">
                    <input
                      type="checkbox"
                      checked={isVegan}
                      onChange={(e) => setIsVegan(e.target.checked)}
                      className="accent-primary h-4 w-4"
                    />
                    <span>Vegan</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-bold border rounded-lg p-2.5 hover:bg-muted/30">
                    <input
                      type="checkbox"
                      checked={isHalal}
                      onChange={(e) => setIsHalal(e.target.checked)}
                      className="accent-primary h-4 w-4"
                    />
                    <span>Halal Certified</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-bold border rounded-lg p-2.5 hover:bg-muted/30">
                    <input
                      type="checkbox"
                      checked={isKosher}
                      onChange={(e) => setIsKosher(e.target.checked)}
                      className="accent-primary h-4 w-4"
                    />
                    <span>Kosher Certified</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-bold border rounded-lg p-2.5 hover:bg-muted/30">
                    <input
                      type="checkbox"
                      checked={isGlutenFree}
                      onChange={(e) => setIsGlutenFree(e.target.checked)}
                      className="accent-primary h-4 w-4"
                    />
                    <span>Gluten Free</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-bold border rounded-lg p-2.5 hover:bg-muted/30">
                    <input
                      type="checkbox"
                      checked={isDairyFree}
                      onChange={(e) => setIsDairyFree(e.target.checked)}
                      className="accent-primary h-4 w-4"
                    />
                    <span>Dairy Free</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-bold border rounded-lg p-2.5 hover:bg-muted/30">
                    <input
                      type="checkbox"
                      checked={isNutFree}
                      onChange={(e) => setIsNutFree(e.target.checked)}
                      className="accent-primary h-4 w-4"
                    />
                    <span>Nut Free</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-bold border rounded-lg p-2.5 hover:bg-muted/30">
                    <input
                      type="checkbox"
                      checked={isOrganic}
                      onChange={(e) => setIsOrganic(e.target.checked)}
                      className="accent-primary h-4 w-4"
                    />
                    <span>100% Organic</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-bold border rounded-lg p-2.5 hover:bg-muted/30 bg-emerald-50/20 border-emerald-500/20">
                    <input
                      type="checkbox"
                      checked={isHealthy}
                      onChange={(e) => setIsHealthy(e.target.checked)}
                      className="accent-primary h-4 w-4"
                    />
                    <span className="text-emerald-700">Healthy Choice Badge</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* STEP 7: INGREDIENTS & RECIPES */}
          {currentStep === 6 && (
            <div className="space-y-4 max-w-2xl">
              {/* Primary Ings */}
              <div className="space-y-2">
                <Label className="text-xs">Primary Ingredients (For food allergy screening)</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Type ingredient (e.g. Premium Basmati Rice) and press Add..."
                    value={ingInput}
                    onChange={(e) => setIngInput(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === "Enter" && (e.preventDefault(), handleAddPrimaryIng())
                    }
                  />
                  <Button type="button" variant="outline" onClick={handleAddPrimaryIng}>
                    Add
                  </Button>
                </div>
                {primaryIngs.length > 0 && (
                  <div className="flex gap-1.5 flex-wrap pt-1">
                    {primaryIngs.map((ing) => (
                      <Badge
                        key={ing}
                        className="bg-primary/10 text-primary border-none text-[10px] font-bold px-2 py-0.5 gap-1"
                      >
                        {ing}
                        <button
                          type="button"
                          onClick={() => setPrimaryIngs(primaryIngs.filter((i) => i !== ing))}
                          className="hover:text-red-500 font-black"
                        >
                          &times;
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Optional */}
              <div className="space-y-2">
                <Label className="text-xs">Optional Ingredients / Add-on elements</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Type optional element..."
                    value={optIngInput}
                    onChange={(e) => setOptIngInput(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === "Enter" && (e.preventDefault(), handleAddOptionalIng())
                    }
                  />
                  <Button type="button" variant="outline" onClick={handleAddOptionalIng}>
                    Add
                  </Button>
                </div>
                {optionalIngs.length > 0 && (
                  <div className="flex gap-1.5 flex-wrap pt-1">
                    {optionalIngs.map((ing) => (
                      <Badge
                        key={ing}
                        className="bg-blue-500/10 text-blue-600 border-none text-[10px] font-bold px-2 py-0.5 gap-1"
                      >
                        {ing}
                        <button
                          type="button"
                          onClick={() => setOptionalIngs(optionalIngs.filter((i) => i !== ing))}
                          className="hover:text-red-500 font-black"
                        >
                          &times;
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Culinary Recipe Notes</Label>
                <textarea
                  placeholder="Keep rice covered during final steam phase..."
                  value={recipeNotes}
                  onChange={(e) => setRecipeNotes(e.target.value)}
                  className="w-full h-16 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs font-semibold"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Fulfillment / Cooking Instructions</Label>
                <textarea
                  placeholder="1. Sear beef cubes. 2. Infuse basmati spices. 3. Boil for 15 mins..."
                  value={cookingInst}
                  onChange={(e) => setCookingInst(e.target.value)}
                  className="w-full h-20 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs font-semibold"
                />
              </div>
            </div>
          )}

          {/* STEP 8: AVAILABILITY & INVENTORY */}
          {currentStep === 7 && (
            <div className="space-y-4 max-w-2xl">
              <div className="space-y-2">
                <Label className="text-xs">Weekly Fulfillable Days</Label>
                <div className="flex flex-wrap gap-1.5">
                  {WEEK_DAYS.map((day) => {
                    const active = selectedDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day)}
                        className={`h-8 px-3 rounded-lg text-[11px] font-bold border transition-colors ${
                          active
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-background text-muted-foreground border-border hover:bg-muted/40"
                        }`}
                      >
                        {day.substring(0, 3)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Available Hours Start *</Label>
                  <Input
                    type="time"
                    value={timeStart}
                    onChange={(e) => setTimeStart(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Available Hours End *</Label>
                  <Input type="time" value={timeEnd} onChange={(e) => setTimeEnd(e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Stock Level Quantity *</Label>
                  <Input
                    type="number"
                    value={stockQty}
                    onChange={(e) => setStockQty(Number(e.target.value))}
                    className="font-bold font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Low Stock Trigger Limit *</Label>
                  <Input
                    type="number"
                    value={lowStockAlert}
                    onChange={(e) => setLowStockAlert(Number(e.target.value))}
                    className="font-bold font-mono text-rose-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Availability Scheduling Mode</Label>
                  <select
                    value={availabilityStatus}
                    onChange={(e) => setAvailabilityStatus(e.target.value as AvailabilityStatus)}
                    className="w-full h-10 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs font-bold"
                  >
                    <option value="always_available">Always Available</option>
                    <option value="scheduled">Scheduled hours only</option>
                    <option value="seasonal">Seasonal promotions</option>
                    <option value="out_of_stock">Out of Stock</option>
                    <option value="discontinued">Discontinued permanently</option>
                    <option value="hidden">Hidden from menus</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Seasonal/Period Label (Optional)</Label>
                <Input
                  placeholder="e.g. Ramadan Special, Summer Harvest"
                  value={seasonal}
                  onChange={(e) => setSeasonal(e.target.value)}
                />
              </div>
            </div>
          )}
        </div>

        {/* STEP FOOTER CONTROL ACTIONS */}
        <div className="border-t pt-4 flex justify-between items-center bg-muted/10 -mx-6 -mb-6 p-4 rounded-b-xl border-border/30">
          <Button variant="ghost" onClick={onCancel} className="font-bold text-xs h-10">
            Cancel
          </Button>

          <div className="flex items-center gap-2">
            {currentStep > 0 && (
              <Button
                variant="outline"
                onClick={handlePrev}
                className="font-bold text-xs h-10 gap-1 border-border"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
            )}

            <Button
              onClick={handleNext}
              className="bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs h-10 gap-1 shadow"
            >
              {currentStep === STEPS.length - 1 ? (
                <>
                  <Check className="h-4 w-4" /> Finish Onboarding
                </>
              ) : (
                <>
                  Next <ChevronRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
