// Mock data + shared types for ELYSNIQ. Currency is Tanzania Shillings (TZS).

export const formatTZS = (amount: number) =>
  new Intl.NumberFormat("en-TZ", {
    style: "currency",
    currency: "TZS",
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace("TZS", "TZS ");

export type Role = "customer" | "vendor" | "institution" | "admin" | "kitchen" | "cashier";

export interface RoleInfo {
  id: Role;
  title: string;
  tagline: string;
  path: string;
}

export const ROLES: RoleInfo[] = [
  {
    id: "customer",
    title: "Customer",
    tagline: "Order meals from your cafeteria",
    path: "/customer",
  },
  { id: "vendor", title: "Vendor", tagline: "Run your cafeterias & menus", path: "/vendor" },
  {
    id: "institution",
    title: "Institution",
    tagline: "Oversee cafeteria services",
    path: "/institution",
  },
  { id: "kitchen", title: "Kitchen", tagline: "Prepare & fulfill orders", path: "/kitchen" },
  { id: "cashier", title: "Cashier", tagline: "Confirm payments & pickups", path: "/cashier" },
  { id: "admin", title: "Administrator", tagline: "Manage the entire platform", path: "/admin" },
];

export interface Cafeteria {
  id: string;
  name: string;
  institution: string;
  rating: number;
  eta: string;
  categories: string[];
  cover: string;
}

export interface Meal {
  id: string;
  name: string;
  cafeteriaId: string;
  category: string;
  price: number;
  rating: number;
  description: string;
  tags: string[];
  emoji: string;
}

export const CAFETERIAS: Cafeteria[] = [
  {
    id: "caf-1",
    name: "Mlimani Central Cafe",
    institution: "University of Dar es Salaam",
    rating: 4.8,
    eta: "10–15 min",
    categories: ["Local", "Healthy", "Breakfast"],
    cover: "linear-gradient(135deg,#64CE6C,#3aa876)",
  },
  {
    id: "caf-2",
    name: "Muhimbili Wellness Kitchen",
    institution: "Muhimbili National Hospital",
    rating: 4.6,
    eta: "12–18 min",
    categories: ["Healthy", "Vegetarian"],
    cover: "linear-gradient(135deg,#D46140,#e8894a)",
  },
  {
    id: "caf-3",
    name: "Kariakoo Corporate Lounge",
    institution: "Vodacom Tower",
    rating: 4.7,
    eta: "8–12 min",
    categories: ["International", "Coffee"],
    cover: "linear-gradient(135deg,#4a90e2,#64CE6C)",
  },
  {
    id: "caf-4",
    name: "SUA Green Bowl",
    institution: "Sokoine University",
    rating: 4.5,
    eta: "15–20 min",
    categories: ["Healthy", "Vegan"],
    cover: "linear-gradient(135deg,#7b61ff,#D46140)",
  },
];

export const MEALS: Meal[] = [
  {
    id: "m1",
    name: "Ugali & Nyama Choma",
    cafeteriaId: "caf-1",
    category: "Local",
    price: 8500,
    rating: 4.9,
    description: "Grilled beef with maize meal and kachumbari.",
    tags: ["Popular"],
    emoji: "🥩",
  },
  {
    id: "m2",
    name: "Pilau ya Kuku",
    cafeteriaId: "caf-1",
    category: "Local",
    price: 7500,
    rating: 4.7,
    description: "Spiced rice with tender chicken.",
    tags: ["Chef's pick"],
    emoji: "🍛",
  },
  {
    id: "m3",
    name: "Green Power Bowl",
    cafeteriaId: "caf-2",
    category: "Healthy",
    price: 9200,
    rating: 4.6,
    description: "Quinoa, avocado, kale & grilled halloumi.",
    tags: ["Healthy"],
    emoji: "🥗",
  },
  {
    id: "m4",
    name: "Fresh Passion Juice",
    cafeteriaId: "caf-2",
    category: "Drinks",
    price: 3500,
    rating: 4.8,
    description: "Cold-pressed passion fruit.",
    tags: [],
    emoji: "🥤",
  },
  {
    id: "m5",
    name: "Chapati Wrap",
    cafeteriaId: "caf-3",
    category: "International",
    price: 6000,
    rating: 4.5,
    description: "Chapati filled with beans & veggies.",
    tags: ["Vegetarian"],
    emoji: "🌯",
  },
  {
    id: "m6",
    name: "Espresso Doppio",
    cafeteriaId: "caf-3",
    category: "Coffee",
    price: 4500,
    rating: 4.7,
    description: "Double shot of Kilimanjaro roast.",
    tags: [],
    emoji: "☕",
  },
  {
    id: "m7",
    name: "Vegan Buddha Plate",
    cafeteriaId: "caf-4",
    category: "Vegan",
    price: 11000,
    rating: 4.4,
    description: "Lentils, brown rice, roasted veg.",
    tags: ["Vegan"],
    emoji: "🥙",
  },
  {
    id: "m8",
    name: "Mandazi Basket",
    cafeteriaId: "caf-4",
    category: "Breakfast",
    price: 2500,
    rating: 4.6,
    description: "Fluffy cardamom donuts, 4 pieces.",
    tags: [],
    emoji: "🍩",
  },
];

export interface Order {
  id: string;
  code: string;
  customer: string;
  cafeteria: string;
  items: number;
  total: number;
  status: "pending" | "preparing" | "ready" | "completed" | "paid";
  time: string;
}

export const ORDERS: Order[] = [
  {
    id: "o1",
    code: "#ELY-4821",
    customer: "Amina J.",
    cafeteria: "Mlimani Central",
    items: 3,
    total: 19500,
    status: "preparing",
    time: "2 min ago",
  },
  {
    id: "o2",
    code: "#ELY-4822",
    customer: "David M.",
    cafeteria: "Muhimbili Wellness",
    items: 1,
    total: 9200,
    status: "ready",
    time: "5 min ago",
  },
  {
    id: "o3",
    code: "#ELY-4823",
    customer: "Grace K.",
    cafeteria: "Kariakoo Lounge",
    items: 2,
    total: 10500,
    status: "pending",
    time: "just now",
  },
  {
    id: "o4",
    code: "#ELY-4820",
    customer: "Joseph N.",
    cafeteria: "SUA Green Bowl",
    items: 4,
    total: 27000,
    status: "completed",
    time: "18 min ago",
  },
  {
    id: "o5",
    code: "#ELY-4819",
    customer: "Fatma H.",
    cafeteria: "Mlimani Central",
    items: 2,
    total: 15000,
    status: "paid",
    time: "22 min ago",
  },
];
