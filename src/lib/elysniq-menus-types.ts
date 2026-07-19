export type AvailabilityStatus =
  "always_available" | "scheduled" | "seasonal" | "out_of_stock" | "discontinued" | "hidden";

export type CuisineType =
  | "African"
  | "Asian"
  | "Chinese"
  | "Indian"
  | "Italian"
  | "Mexican"
  | "American"
  | "Mediterranean"
  | "Middle Eastern"
  | "French"
  | "Japanese"
  | "Korean"
  | "Thai"
  | "Custom Cuisine"
  | "None";

export interface MealVariant {
  id: string;
  name:
    | "Small"
    | "Medium"
    | "Large"
    | "Family Size"
    | "Student Size"
    | "Combo Meal"
    | "Custom Size"
    | string;
  price: number;
  preparationTime: number; // in minutes
  calories: number;
  stock: number;
}

export interface MealAddon {
  id: string;
  name: string;
  price: number;
  status: "active" | "inactive";
}

export interface Ingredient {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  supplier: string;
  cost: number;
  allergen: string; // e.g. "Milk", "Eggs", "None"
  availability: "in_stock" | "low_stock" | "out_of_stock";
}

export interface MenuCategory {
  id: string;
  name: string;
  code: string;
  icon: string; // emoji or lucide icon name
  bannerUrl: string;
  description: string;
  assignedCafeteria: string;
  displayOrder: number;
  parentCategory?: string;
  seoTitle?: string;
  seoDescription?: string;
  visibility: "public" | "hidden" | "restricted";
  featured: boolean;
  status: "active" | "inactive" | "archived";
  totalMeals: number;
  createdAt: string;
}

export interface MenuItem {
  id: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  category: string; // category name or id
  vendorId: string;
  vendorName: string;
  cafeteriaId: string;
  cafeteriaName: string;
  sku: string;
  barcode?: string;
  mealCode: string;

  // Images
  primaryImage: string;
  galleryImages: string[];
  videoUrl?: string;
  threeSixtyImageUrl?: string;

  // Pricing
  basePrice: number;
  discountPrice?: number;
  tax: number; // percentage, e.g. 18% for VAT
  serviceCharge: number; // flat TZS or percentage
  costPrice: number;
  profitMargin: number; // calculated, e.g. percentage
  currency: string; // defaults to "TZS"

  // Preparation
  preparationTime: number; // minutes
  cookingTime: number; // minutes
  servingSize: string; // e.g. "1 plate"
  portionSize: string; // e.g. "350g"
  minOrderQuantity: number;
  maxOrderQuantity: number;

  // Nutrition
  calories: number;
  protein: number; // grams
  carbohydrates: number; // grams
  fat: number; // grams
  fiber?: number;
  sugar?: number;
  sodium?: number; // mg
  cholesterol?: number; // mg

  // Dietary
  isVegetarian: boolean;
  isVegan: boolean;
  isHalal: boolean;
  isKosher: boolean;
  isGlutenFree: boolean;
  isDairyFree: boolean;
  isNutFree: boolean;
  isOrganic: boolean;
  isHealthyMeal: boolean;
  cuisine: CuisineType;
  spicyLevel: 0 | 1 | 2 | 3; // 0 = mild, 3 = super hot

  // Ingredients & Instructions
  primaryIngredients: string[];
  optionalIngredients?: string[];
  recipeNotes?: string;
  cookingInstructions?: string;

  // Availability & Stock
  availableDays: string[]; // e.g. ["Monday", "Tuesday", ...]
  availableTimeStart: string; // "08:00"
  availableTimeEnd: string; // "22:00"
  seasonalAvailability?: string; // "All Year", "Ramadan", etc.
  stockQuantity: number;
  lowStockAlert: number;
  availabilityStatus: AvailabilityStatus;

  // Live Stats
  rating: number;
  ordersCount: number;
  status: "active" | "inactive" | "archived" | "pending";
  featured: boolean;
  featuredScheduleStart?: string;
  featuredScheduleEnd?: string;
  priorityOrder?: number;
  joinedDate: string;
  popularityScore: number; // auto-updated score
  isTrending: boolean;

  // Custom arrays
  variants: MealVariant[];
  addons: MealAddon[];
  ingredientsList: Ingredient[];
}

export interface MenuAuditLog {
  id: string;
  action: string;
  details: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: string;
  itemId?: string;
  itemType: "category" | "meal" | "pricing" | "variant" | "ingredient";
}

export interface MenuNotification {
  id: string;
  title: string;
  message: string;
  type: "success" | "warning" | "info" | "error";
  timestamp: string;
  read: boolean;
  vendorId?: string;
}
