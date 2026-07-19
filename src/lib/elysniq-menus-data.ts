import type {
  MenuCategory,
  MenuItem,
  MenuAuditLog,
  MenuNotification,
  MealVariant,
  MealAddon,
  Ingredient,
} from "./elysniq-menus-types";

// Helper keys for localstorage persistence
const STORAGE_KEYS = {
  CATEGORIES: "elysniq_menu_categories",
  ITEMS: "elysniq_menu_items",
  AUDIT_LOGS: "elysniq_menu_audit_logs",
  NOTIFICATIONS: "elysniq_menu_notifications",
};

// Default Categories
export const DEFAULT_CATEGORIES: MenuCategory[] = [
  {
    id: "cat-breakfast",
    name: "Breakfast",
    code: "BREAKFAST",
    icon: "🍳",
    bannerUrl: "https://images.unsplash.com/photo-1533089860891-a7c6f061fd91?w=800&fit=crop&q=80",
    description: "Start your morning with fresh fuel and premium Tanzanian coffee.",
    assignedCafeteria: "Mlimani Central Cafe",
    displayOrder: 1,
    visibility: "public",
    featured: true,
    status: "active",
    totalMeals: 3,
    createdAt: new Date().toISOString(),
  },
  {
    id: "cat-lunch",
    name: "Lunch",
    code: "LUNCH",
    icon: "🍲",
    bannerUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&fit=crop&q=80",
    description: "Hearty, nourishing mid-day meals. Perfect for student power breaks.",
    assignedCafeteria: "Mlimani Central Cafe",
    displayOrder: 2,
    visibility: "public",
    featured: false,
    status: "active",
    totalMeals: 5,
    createdAt: new Date().toISOString(),
  },
  {
    id: "cat-dinner",
    name: "Dinner",
    code: "DINNER",
    icon: "🍽️",
    bannerUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&fit=crop&q=80",
    description: "Relax with a premium selection of evening local and gourmet foods.",
    assignedCafeteria: "Kariakoo Corporate Lounge",
    displayOrder: 3,
    visibility: "public",
    featured: false,
    status: "active",
    totalMeals: 4,
    createdAt: new Date().toISOString(),
  },
  {
    id: "cat-snacks",
    name: "Snacks",
    code: "SNACKS",
    icon: "🍿",
    bannerUrl: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=800&fit=crop&q=80",
    description: "Light bites to keep you going throughout long lectures or workdays.",
    assignedCafeteria: "Mlimani Central Cafe",
    displayOrder: 4,
    visibility: "public",
    featured: false,
    status: "active",
    totalMeals: 2,
    createdAt: new Date().toISOString(),
  },
  {
    id: "cat-fastfood",
    name: "Fast Food",
    code: "FAST_FOOD",
    icon: "🍔",
    bannerUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&fit=crop&q=80",
    description: "Sizzling burgers, golden fries, and quick comfort snacks.",
    assignedCafeteria: "Kariakoo Corporate Lounge",
    displayOrder: 5,
    visibility: "public",
    featured: true,
    status: "active",
    totalMeals: 2,
    createdAt: new Date().toISOString(),
  },
  {
    id: "cat-healthy",
    name: "Healthy Meals",
    code: "HEALTHY",
    icon: "🥗",
    bannerUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&fit=crop&q=80",
    description: "Calorie-counted, vitamin-rich superfoods for clean nutrition.",
    assignedCafeteria: "Muhimbili Wellness Kitchen",
    displayOrder: 6,
    visibility: "public",
    featured: true,
    status: "active",
    totalMeals: 3,
    createdAt: new Date().toISOString(),
  },
  {
    id: "cat-international",
    name: "International Kitchen",
    code: "INTERNATIONAL",
    icon: "🍕",
    bannerUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&fit=crop&q=80",
    description: "Cuisines from across the world - Italian, Asian, Mexican and more.",
    assignedCafeteria: "Kariakoo Corporate Lounge",
    displayOrder: 7,
    visibility: "public",
    featured: true,
    status: "active",
    totalMeals: 4,
    createdAt: new Date().toISOString(),
  },
  {
    id: "cat-vegetarian",
    name: "Vegetarian",
    code: "VEGETARIAN",
    icon: "🥑",
    bannerUrl: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800&fit=crop&q=80",
    description: "Delicious plant-based mains packed with fresh greens.",
    assignedCafeteria: "SUA Green Bowl",
    displayOrder: 8,
    visibility: "public",
    featured: false,
    status: "active",
    totalMeals: 3,
    createdAt: new Date().toISOString(),
  },
  {
    id: "cat-vegan",
    name: "Vegan",
    code: "VEGAN",
    icon: "🌿",
    bannerUrl: "https://images.unsplash.com/photo-1511690656952-34342bb7c2f2?w=800&fit=crop&q=80",
    description: "100% dairy-free, animal-free nutrition crafted with care.",
    assignedCafeteria: "SUA Green Bowl",
    displayOrder: 9,
    visibility: "public",
    featured: false,
    status: "active",
    totalMeals: 2,
    createdAt: new Date().toISOString(),
  },
  {
    id: "cat-desserts",
    name: "Desserts",
    code: "DESSERTS",
    icon: "🍰",
    bannerUrl: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&fit=crop&q=80",
    description: "Sweet treats, delicate cakes, and authentic Tanzanian sweet-buns.",
    assignedCafeteria: "Kariakoo Corporate Lounge",
    displayOrder: 10,
    visibility: "public",
    featured: false,
    status: "active",
    totalMeals: 2,
    createdAt: new Date().toISOString(),
  },
  {
    id: "cat-drinks",
    name: "Drinks",
    code: "DRINKS",
    icon: "🥤",
    bannerUrl: "https://images.unsplash.com/photo-1497534446932-c925b458314e?w=800&fit=crop&q=80",
    description: "Thirst-quenchers, craft sodas, and hydrating tropical juices.",
    assignedCafeteria: "Mlimani Central Cafe",
    displayOrder: 11,
    visibility: "public",
    featured: false,
    status: "active",
    totalMeals: 3,
    createdAt: new Date().toISOString(),
  },
  {
    id: "cat-hotbev",
    name: "Hot Beverages",
    code: "HOT_BEVERAGES",
    icon: "☕",
    bannerUrl: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=800&fit=crop&q=80",
    description: "Freshly brewed Kilimanjaro Tea, African coffee, and hot chocolates.",
    assignedCafeteria: "Kariakoo Corporate Lounge",
    displayOrder: 12,
    visibility: "public",
    featured: false,
    status: "active",
    totalMeals: 2,
    createdAt: new Date().toISOString(),
  },
  {
    id: "cat-coldbev",
    name: "Cold Beverages",
    code: "COLD_BEVERAGES",
    icon: "🍹",
    bannerUrl: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=800&fit=crop&q=80",
    description: "Iced lattes, milkshakes, and fresh sugar-free fruit mocktails.",
    assignedCafeteria: "Mlimani Central Cafe",
    displayOrder: 13,
    visibility: "public",
    featured: false,
    status: "active",
    totalMeals: 1,
    createdAt: new Date().toISOString(),
  },
  {
    id: "cat-bakery",
    name: "Bakery",
    code: "BAKERY",
    icon: "🥐",
    bannerUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&fit=crop&q=80",
    description: "Freshly baked croissants, baguettes, and signature Tanzanian maandazi.",
    assignedCafeteria: "Mlimani Central Cafe",
    displayOrder: 14,
    visibility: "public",
    featured: false,
    status: "active",
    totalMeals: 2,
    createdAt: new Date().toISOString(),
  },
  {
    id: "cat-seafood",
    name: "Seafood",
    code: "SEAFOOD",
    icon: "🐟",
    bannerUrl: "https://images.unsplash.com/photo-1534080564583-6be75777b70a?w=800&fit=crop&q=80",
    description: "Fresh catches from Zanzibar, ocean prawns, and coconut-curry fish.",
    assignedCafeteria: "Mlimani Central Cafe",
    displayOrder: 15,
    visibility: "public",
    featured: true,
    status: "active",
    totalMeals: 1,
    createdAt: new Date().toISOString(),
  },
  {
    id: "cat-grilled",
    name: "Grilled Meals",
    code: "GRILLED",
    icon: "🥩",
    bannerUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&fit=crop&q=80",
    description: "Charcoal-grilled Mishkaki, nyama choma, and flame-grilled chicken wings.",
    assignedCafeteria: "Mlimani Central Cafe",
    displayOrder: 16,
    visibility: "public",
    featured: true,
    status: "active",
    totalMeals: 2,
    createdAt: new Date().toISOString(),
  },
  {
    id: "cat-rice",
    name: "Rice Dishes",
    code: "RICE_DISHES",
    icon: "🍚",
    bannerUrl: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&fit=crop&q=80",
    description: "Aromatic Zanzibari Pilau, Biryani, and standard white savory rice.",
    assignedCafeteria: "Mlimani Central Cafe",
    displayOrder: 17,
    visibility: "public",
    featured: true,
    status: "active",
    totalMeals: 3,
    createdAt: new Date().toISOString(),
  },
  {
    id: "cat-local",
    name: "Local Cuisine",
    code: "LOCAL_CUISINE",
    icon: "🇹🇿",
    bannerUrl: "https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=800&fit=crop&q=80",
    description: "Traditional Ugali, Nyama Choma, Kisamvu, and authentic home-style beans.",
    assignedCafeteria: "Mlimani Central Cafe",
    displayOrder: 18,
    visibility: "public",
    featured: true,
    status: "active",
    totalMeals: 4,
    createdAt: new Date().toISOString(),
  },
  {
    id: "cat-offers",
    name: "Special Offers",
    code: "SPECIAL_OFFERS",
    icon: "🏷️",
    bannerUrl: "https://images.unsplash.com/photo-1526313985330-f3941058765f?w=800&fit=crop&q=80",
    description: "Combos, student-subsidized rates, and midday clearance deals.",
    assignedCafeteria: "Mlimani Central Cafe",
    displayOrder: 19,
    visibility: "public",
    featured: true,
    status: "active",
    totalMeals: 2,
    createdAt: new Date().toISOString(),
  },
];

// Helper to generate some default ingredients
const createDefaultIngredients = (mealId: string): Ingredient[] => [
  {
    id: `ing-${mealId}-1`,
    name: "Premium Long Grain Basmati Rice",
    quantity: 120,
    unit: "kg",
    supplier: "Ubungo Grain Wholesalers Ltd",
    cost: 2500,
    allergen: "None",
    availability: "in_stock",
  },
  {
    id: `ing-${mealId}-2`,
    name: "Zanzibar Spice Infusion Pods (Cardamom & Cloves)",
    quantity: 5,
    unit: "packs",
    supplier: "Stone Town Spice Bazaar",
    cost: 12000,
    allergen: "None",
    availability: "in_stock",
  },
  {
    id: `ing-${mealId}-3`,
    name: "Fresh Sunflower Cooking Oil",
    quantity: 20,
    unit: "liters",
    supplier: "Mlimani Supermarket Supply",
    cost: 4500,
    allergen: "None",
    availability: "in_stock",
  },
];

// Helper to generate variants
const createDefaultVariants = (basePrice: number): MealVariant[] => [
  {
    id: "var-1",
    name: "Student Size",
    price: basePrice - 1500,
    preparationTime: 10,
    calories: 450,
    stock: 150,
  },
  {
    id: "var-2",
    name: "Medium Size",
    price: basePrice,
    preparationTime: 12,
    calories: 680,
    stock: 90,
  },
  {
    id: "var-3",
    name: "Family Size",
    price: basePrice + 6000,
    preparationTime: 18,
    calories: 1500,
    stock: 35,
  },
];

// Helper to generate addons
const createDefaultAddons = (): MealAddon[] => [
  { id: "add-1", name: "Extra Organic Cheese Slice", price: 1500, status: "active" },
  { id: "add-2", name: "Golden Crispy French Fries", price: 3000, status: "active" },
  { id: "add-3", name: "Spicy Shredded Grilled Chicken", price: 4000, status: "active" },
  { id: "add-4", name: "Zesty Garlic Aioli Sauce Extra", price: 1000, status: "active" },
];

// Default Menu Items
export const DEFAULT_MENU_ITEMS: MenuItem[] = [
  {
    id: "meal-1",
    name: "Authentic Zanzibari Pilau",
    shortDescription:
      "Fragrant, rich beef pilau boiled with certified cloves, cinnamon, and cardamoms.",
    fullDescription:
      "A legendary coastal masterpiece. Our basmati rice is slowly roasted with premium cuts of tender Tanzanian grass-fed beef and a proprietary, hand-ground Stone Town spice blend including whole black peppercorns, cumin seed, cinnamon bark, and fresh garlic.",
    category: "Rice Dishes",
    vendorId: "v-mlimani-catering",
    vendorName: "Mlimani Catering Co.",
    cafeteriaId: "caf-1",
    cafeteriaName: "Mlimani Central Cafe",
    sku: "E-PIL-BE-01",
    barcode: "620009900112",
    mealCode: "PIL-01",
    primaryImage:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&fit=crop&q=80",
    galleryImages: [
      "https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=600&fit=crop&q=80",
    ],
    basePrice: 8500,
    discountPrice: 7500,
    tax: 18,
    serviceCharge: 500,
    costPrice: 4200,
    profitMargin: 51,
    currency: "TZS",
    preparationTime: 15,
    cookingTime: 25,
    servingSize: "1 Large Plate",
    portionSize: "450g",
    minOrderQuantity: 1,
    maxOrderQuantity: 10,
    calories: 720,
    protein: 34,
    carbohydrates: 92,
    fat: 22,
    fiber: 4,
    sugar: 2,
    sodium: 480,
    isVegetarian: false,
    isVegan: false,
    isHalal: true,
    isKosher: false,
    isGlutenFree: true,
    isDairyFree: true,
    isNutFree: true,
    isOrganic: false,
    isHealthyMeal: false,
    cuisine: "African",
    spicyLevel: 1,
    primaryIngredients: ["Basmati Rice", "Beef Cubes", "Cumin", "Cardamom", "Garlic", "Ginger"],
    optionalIngredients: ["Kachumbari salad on side", "Spicy pepper sauce"],
    recipeNotes:
      "Keep rice covered with a clean damp cloth during the final steam phase for perfect individual grains.",
    cookingInstructions:
      "Brown onions heavily. Add ginger, garlic, and dry ground Pilau masala. Sear beef cubes until tender, add water and steam basmati until cooked.",
    availableDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    availableTimeStart: "11:30",
    availableTimeEnd: "21:30",
    stockQuantity: 45,
    lowStockAlert: 10,
    availabilityStatus: "always_available",
    rating: 4.8,
    ordersCount: 3820,
    status: "active",
    featured: true,
    priorityOrder: 1,
    joinedDate: "2026-01-10T08:00:00Z",
    popularityScore: 92,
    isTrending: true,
    variants: createDefaultVariants(8500),
    addons: createDefaultAddons(),
    ingredientsList: createDefaultIngredients("meal-1"),
  },
  {
    id: "meal-2",
    name: "Keto Garden Avocado Salmon",
    shortDescription:
      "Pan-seared Atlantic salmon fillet on organic avocado puree, packed with healthy fats.",
    fullDescription:
      "A medically customized meal designed in collaboration with Muhimbili's nutritional wellness panel. Rich in Omega-3 fatty acids, containing absolutely zero processed sugars or carbs. Served alongside steam-blanched leafy greens.",
    category: "Healthy Meals",
    vendorId: "v-muhimbili-wellness",
    vendorName: "Muhimbili Wellness Kitchen",
    cafeteriaId: "caf-2",
    cafeteriaName: "Muhimbili Wellness Kitchen",
    sku: "E-KETO-SAL-02",
    barcode: "620009900115",
    mealCode: "KETO-02",
    primaryImage:
      "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600&fit=crop&q=80",
    galleryImages: [],
    basePrice: 18000,
    tax: 18,
    serviceCharge: 1000,
    costPrice: 9500,
    profitMargin: 47,
    currency: "TZS",
    preparationTime: 12,
    cookingTime: 15,
    servingSize: "1 Fillet Piece",
    portionSize: "320g",
    minOrderQuantity: 1,
    maxOrderQuantity: 4,
    calories: 420,
    protein: 38,
    carbohydrates: 6,
    fat: 28,
    fiber: 8,
    sugar: 1,
    sodium: 340,
    isVegetarian: false,
    isVegan: false,
    isHalal: true,
    isKosher: true,
    isGlutenFree: true,
    isDairyFree: true,
    isNutFree: true,
    isOrganic: true,
    isHealthyMeal: true,
    cuisine: "Mediterranean",
    spicyLevel: 0,
    primaryIngredients: [
      "Atlantic Salmon",
      "Hass Avocado",
      "Organic Olive Oil",
      "Fresh Lemon",
      "Asparagus",
    ],
    optionalIngredients: ["Poached egg", "Sriracha drizzle"],
    recipeNotes: "Salmon must be dry-patted thoroughly before searing to ensure glass-crisp skin.",
    cookingInstructions:
      "Sear salmon skin-side down for 5 mins on cast iron. Puree avocado with lemon juice and salt. Serve on hot asparagus.",
    availableDays: ["Monday", "Wednesday", "Friday"],
    availableTimeStart: "11:00",
    availableTimeEnd: "19:00",
    stockQuantity: 4, // triggers low stock!
    lowStockAlert: 8,
    availabilityStatus: "always_available",
    rating: 4.9,
    ordersCount: 840,
    status: "active",
    featured: true,
    priorityOrder: 2,
    joinedDate: "2026-03-12T09:00:00Z",
    popularityScore: 89,
    isTrending: true,
    variants: [
      {
        id: "var-s1",
        name: "Student Size",
        price: 14000,
        preparationTime: 12,
        calories: 350,
        stock: 20,
      },
      {
        id: "var-s2",
        name: "Medium Size",
        price: 18000,
        preparationTime: 12,
        calories: 420,
        stock: 4,
      },
    ],
    addons: [],
    ingredientsList: [],
  },
  {
    id: "meal-3",
    name: "Classic Italian Pepperoni Pizza",
    shortDescription:
      "Wood-fired sourdough crust topped with genuine mozzarella, beef pepperoni, and marinara.",
    fullDescription:
      "Authentic Neapolitan standard pizza. The dough is slow-fermented for 48 hours, hand-stretched, topped with organic marinara sauce, imported dairy mozzarella, and cured spicy beef pepperoni slices before baking in our 450-degree clay oven.",
    category: "International Kitchen",
    vendorId: "v-kariakoo-lounge",
    vendorName: "Kariakoo Corporate Lounge",
    cafeteriaId: "caf-3",
    cafeteriaName: "Kariakoo Corporate Lounge",
    sku: "E-PIZ-PEP-03",
    barcode: "620009900121",
    mealCode: "PIZ-03",
    primaryImage:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&fit=crop&q=80",
    galleryImages: [],
    basePrice: 15000,
    discountPrice: 13500,
    tax: 18,
    serviceCharge: 500,
    costPrice: 6500,
    profitMargin: 56,
    currency: "TZS",
    preparationTime: 10,
    cookingTime: 8,
    servingSize: "1 Regular Pizza (8 Slices)",
    portionSize: "550g",
    minOrderQuantity: 1,
    maxOrderQuantity: 15,
    calories: 1250,
    protein: 48,
    carbohydrates: 145,
    fat: 39,
    fiber: 5,
    sugar: 8,
    sodium: 920,
    isVegetarian: false,
    isVegan: false,
    isHalal: true,
    isKosher: false,
    isGlutenFree: false,
    isDairyFree: false,
    isNutFree: true,
    isOrganic: false,
    isHealthyMeal: false,
    cuisine: "Italian",
    spicyLevel: 1,
    primaryIngredients: [
      "Sourdough Base",
      "Marinara Tomato Paste",
      "Mozzarella Cheese",
      "Beef Pepperoni Slices",
    ],
    recipeNotes:
      "Never roll sourdough with a rolling pin; always stretch with knuckles to protect bubble structures.",
    cookingInstructions:
      "Stretch base, ladle marinara, scatter mozzarella and pepperoni. Bake in clay oven for 3-4 minutes spinning continuously.",
    availableDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    availableTimeStart: "10:00",
    availableTimeEnd: "23:00",
    stockQuantity: 120,
    lowStockAlert: 15,
    availabilityStatus: "always_available",
    rating: 4.7,
    ordersCount: 2210,
    status: "active",
    featured: false,
    joinedDate: "2026-02-18T10:00:00Z",
    popularityScore: 85,
    isTrending: false,
    variants: [
      {
        id: "v-p1",
        name: "Medium Size",
        price: 15000,
        preparationTime: 10,
        calories: 1250,
        stock: 120,
      },
      {
        id: "v-p2",
        name: "Family Size",
        price: 24000,
        preparationTime: 12,
        calories: 2100,
        stock: 40,
      },
    ],
    addons: createDefaultAddons(),
    ingredientsList: [],
  },
];

// Initial Audit Logs Seed
const DEFAULT_AUDIT_LOGS: MenuAuditLog[] = [
  {
    id: "log-1",
    action: "CATEGORY_CREATED",
    details: "Created category 'Rice Dishes' and mapped to Mlimani Central Cafe.",
    timestamp: "2026-07-18T10:00:00Z",
    userId: "super-admin-usr",
    userName: "Super Administrator",
    userRole: "super_admin",
    itemType: "category",
  },
  {
    id: "log-2",
    action: "MEAL_CREATED",
    details: "Onboarded and saved 'Authentic Zanzibari Pilau' with complete dietary profiles.",
    timestamp: "2026-07-18T11:15:00Z",
    userId: "v-mlimani-catering",
    userName: "Mlimani Catering Co.",
    userRole: "vendor",
    itemId: "meal-1",
    itemType: "meal",
  },
  {
    id: "log-3",
    action: "PRICING_CHANGED",
    details: "Updated base price of 'Classic Italian Pepperoni Pizza' to TZS 15,000.",
    timestamp: "2026-07-18T14:40:00Z",
    userId: "v-kariakoo-lounge",
    userName: "Kariakoo Corporate Lounge",
    userRole: "vendor",
    itemId: "meal-3",
    itemType: "pricing",
  },
];

// Initial Notifications Seed
const DEFAULT_NOTIFICATIONS: MenuNotification[] = [
  {
    id: "notif-1",
    title: "Meal Approval Successful",
    message:
      "Your new meal 'Keto Garden Avocado Salmon' has been verified and activated by the Super Admin.",
    type: "success",
    timestamp: "2026-07-18T09:00:00Z",
    read: false,
    vendorId: "v-muhimbili-wellness",
  },
  {
    id: "notif-2",
    title: "Critical Low Stock Alert",
    message: "'Keto Garden Avocado Salmon' is below threshold. Current stock is 4 portions.",
    type: "warning",
    timestamp: "2026-07-18T16:30:00Z",
    read: false,
    vendorId: "v-muhimbili-wellness",
  },
];

// --- DATABASE LAYER OPERATIONS (LOCAL STORAGE SYNC) ---

export const getCategories = async (): Promise<MenuCategory[]> => {
  if (typeof window === "undefined") return DEFAULT_CATEGORIES;
  const stored = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
  if (!stored) {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
    return DEFAULT_CATEGORIES;
  }
  return JSON.parse(stored);
};

export const saveCategory = async (
  cat: MenuCategory,
  actor: { id: string; name: string; role: string },
): Promise<MenuCategory> => {
  const categories = await getCategories();
  const existingIndex = categories.findIndex((c) => c.id === cat.id);
  const isNew = existingIndex === -1;

  if (isNew) {
    categories.push(cat);
  } else {
    categories[existingIndex] = { ...cat };
  }

  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));

  // Log action
  await addAuditLog(
    isNew ? "CATEGORY_CREATED" : "CATEGORY_UPDATED",
    `${isNew ? "Created" : "Updated"} category '${cat.name}' (${cat.code}).`,
    cat.id,
    "category",
    actor,
  );

  return cat;
};

export const deleteCategory = async (
  id: string,
  actor: { id: string; name: string; role: string },
): Promise<void> => {
  const categories = await getCategories();
  const cat = categories.find((c) => c.id === id);
  if (!cat) return;

  const filtered = categories.filter((c) => c.id !== id);
  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(filtered));

  await addAuditLog("CATEGORY_DELETED", `Deleted category '${cat.name}'.`, id, "category", actor);
};

export const getMenuItems = async (): Promise<MenuItem[]> => {
  if (typeof window === "undefined") return DEFAULT_MENU_ITEMS;
  const stored = localStorage.getItem(STORAGE_KEYS.ITEMS);
  if (!stored) {
    localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(DEFAULT_MENU_ITEMS));
    return DEFAULT_MENU_ITEMS;
  }
  return JSON.parse(stored);
};

export const saveMenuItem = async (
  item: MenuItem,
  actor: { id: string; name: string; role: string },
): Promise<MenuItem> => {
  const items = await getMenuItems();
  const existingIndex = items.findIndex((i) => i.id === item.id);
  const isNew = existingIndex === -1;

  // Let's run a small automatic calculations suite before saving!
  const updatedItem = { ...item };

  // 1. Calculate profit margin percentage
  if (updatedItem.basePrice > 0 && updatedItem.costPrice > 0) {
    const finalSellingPrice = updatedItem.discountPrice || updatedItem.basePrice;
    updatedItem.profitMargin = Math.round(
      ((finalSellingPrice - updatedItem.costPrice) / finalSellingPrice) * 100,
    );
  }

  // 2. Adjust popularity score and trending highlights automatically if ordered often
  updatedItem.popularityScore = Math.min(
    100,
    Math.floor(updatedItem.ordersCount / 50 + updatedItem.rating * 10),
  );
  updatedItem.isTrending = updatedItem.popularityScore > 80;

  // 3. Trigger Low stock flag notifications
  if (
    updatedItem.stockQuantity <= updatedItem.lowStockAlert &&
    updatedItem.availabilityStatus === "always_available"
  ) {
    await addNotification(
      "Critical Low Stock Alert",
      `Meal '${updatedItem.name}' is running low! Current inventory is ${updatedItem.stockQuantity} portions left.`,
      "warning",
      updatedItem.vendorId,
    );
  }

  if (isNew) {
    items.push(updatedItem);
  } else {
    // Check if price changed
    const previous = items[existingIndex];
    if (
      previous.basePrice !== updatedItem.basePrice ||
      previous.discountPrice !== updatedItem.discountPrice
    ) {
      await addAuditLog(
        "PRICING_CHANGED",
        `Altered base price for '${updatedItem.name}' to ${updatedItem.basePrice} TZS (previously ${previous.basePrice} TZS).`,
        updatedItem.id,
        "pricing",
        actor,
      );
    }
    items[existingIndex] = updatedItem;
  }

  localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));

  await addAuditLog(
    isNew ? "MEAL_CREATED" : "MEAL_UPDATED",
    `${isNew ? "Registered" : "Modified"} menu item '${updatedItem.name}' in '${updatedItem.category}'.`,
    updatedItem.id,
    "meal",
    actor,
  );

  // Sync category counts
  await syncCategoryMealCounts();

  return updatedItem;
};

export const deleteMenuItem = async (
  id: string,
  actor: { id: string; name: string; role: string },
): Promise<void> => {
  const items = await getMenuItems();
  const meal = items.find((i) => i.id === id);
  if (!meal) return;

  const filtered = items.filter((i) => i.id !== id);
  localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(filtered));

  await addAuditLog(
    "MEAL_DELETED",
    `Removed meal '${meal.name}' from active menus permanently.`,
    id,
    "meal",
    actor,
  );

  await syncCategoryMealCounts();
};

export const syncCategoryMealCounts = async (): Promise<void> => {
  const categories = await getCategories();
  const items = await getMenuItems();

  const updatedCategories = categories.map((cat) => {
    const matchingMealsCount = items.filter(
      (item) => item.category.toLowerCase() === cat.name.toLowerCase() && item.status === "active",
    ).length;
    return { ...cat, totalMeals: matchingMealsCount };
  });

  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(updatedCategories));
};

// --- AUDIT LOGS OPERATIONS ---

export const getAuditLogs = async (): Promise<MenuAuditLog[]> => {
  if (typeof window === "undefined") return DEFAULT_AUDIT_LOGS;
  const stored = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
  if (!stored) {
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(DEFAULT_AUDIT_LOGS));
    return DEFAULT_AUDIT_LOGS;
  }
  return JSON.parse(stored);
};

export const addAuditLog = async (
  action: string,
  details: string,
  itemId: string | undefined,
  itemType: "category" | "meal" | "pricing" | "variant" | "ingredient",
  actor: { id: string; name: string; role: string },
): Promise<MenuAuditLog> => {
  const logs = await getAuditLogs();
  const newLog: MenuAuditLog = {
    id: `log-${Math.random().toString(36).substring(2, 9)}`,
    action,
    details,
    timestamp: new Date().toISOString(),
    userId: actor.id,
    userName: actor.name,
    userRole: actor.role,
    itemId,
    itemType,
  };
  logs.unshift(newLog); // Prepend so new shows first
  localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(logs));
  return newLog;
};

// --- NOTIFICATIONS OPERATIONS ---

export const getNotifications = async (): Promise<MenuNotification[]> => {
  if (typeof window === "undefined") return DEFAULT_NOTIFICATIONS;
  const stored = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
  if (!stored) {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(DEFAULT_NOTIFICATIONS));
    return DEFAULT_NOTIFICATIONS;
  }
  return JSON.parse(stored);
};

export const addNotification = async (
  title: string,
  message: string,
  type: "success" | "warning" | "info" | "error",
  vendorId?: string,
): Promise<MenuNotification> => {
  const notifs = await getNotifications();
  const newNotif: MenuNotification = {
    id: `notif-${Math.random().toString(36).substring(2, 9)}`,
    title,
    message,
    type,
    timestamp: new Date().toISOString(),
    read: false,
    vendorId,
  };
  notifs.unshift(newNotif);
  localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifs));
  return newNotif;
};

export const markNotificationRead = async (id: string): Promise<void> => {
  const notifs = await getNotifications();
  const updated = notifs.map((n) => (n.id === id ? { ...n, read: true } : n));
  localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(updated));
};
