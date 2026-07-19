export interface Vendor {
  id: string;
  businessName: string;
  ownerName: string;
  registrationNumber: string;
  taxNumber: string;
  tin: string;
  email: string;
  phone: string;
  institution: string; // Associated Educational or Enterprise tenant
  country: string;
  region: string;
  district: string;
  city: string;
  street: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  logoUrl: string;
  bannerUrl: string;
  description: string;

  // Owner Details
  ownerDob: string;
  ownerGender: string;
  ownerAddress: string;
  ownerIdType: string;
  ownerIdNumber: string;

  // Financial Info
  bankName: string;
  bankBranch: string;
  bankAccountName: string;
  bankAccountNumber: string;
  mobileMoneyNumber: string;
  preferredPaymentMethod: "bank" | "mobile_money";
  settlementFrequency: "daily" | "weekly" | "monthly";

  // System status
  verificationStatus: "pending" | "under_review" | "verified" | "rejected" | "suspended";
  status: "active" | "inactive" | "suspended";
  verificationNotes: string;
  joinedDate: string;
  updatedAt: string;
}

export interface Cafeteria {
  id: string;
  vendorId: string;
  vendorName: string;
  logoUrl: string;
  bannerUrl: string;
  name: string;
  description: string;
  institution: string;
  campus: string;
  building: string;
  floor: string;
  location: string;
  latitude: number;
  longitude: number;
  phone: string;
  email: string;
  website: string;
  openingTime: string;
  closingTime: string;
  operatingDays: string[];
  maxDailyOrders: number;
  estPrepTime: number; // in minutes
  seatingCapacity: number;
  pickupLocation: string;

  // Feature flags
  qrPickupEnabled: boolean;
  healthyMealsEnabled: boolean;
  internationalKitchenEnabled: boolean;
  deliveryEnabled: boolean;
  status: "active" | "inactive";

  // Metrics
  ordersToday: number;
  revenueToday: number;
  rating: number;

  // Settings
  orderingHoursStart: string;
  orderingHoursEnd: string;
  taxRate: number; // Percentage
  serviceCharge: number; // Flat fee or Percentage
  paymentMethods: string[];
  holidaySchedule: string;
  notificationSettings: {
    email: boolean;
    sms: boolean;
    push: boolean;
  };
  printerSettings: {
    autoPrint: boolean;
    ipAddress: string;
    paperWidth: string;
  };
  kitchenDisplaySettings: {
    autoLayout: boolean;
    theme: string;
  };
}

export interface VendorStaff {
  id: string;
  vendorId: string;
  cafeteriaId: string;
  cafeteriaName: string;
  name: string;
  role: "manager" | "kitchen_staff" | "cashier" | "supervisor" | "support_staff";
  phone: string;
  email: string;
  status: "active" | "inactive";
  photoUrl: string;
}

export interface BusinessDocument {
  id: string;
  vendorId: string;
  name:
    | "business_license"
    | "tin_certificate"
    | "tax_clearance"
    | "bank_confirmation"
    | "owner_id"
    | "health_certificate"
    | "food_handling_certificate"
    | "insurance_certificate";
  fileUrl: string;
  status: "pending" | "verified" | "rejected";
  expiryDate: string;
  uploadedAt: string;
}

export interface Settlement {
  id: string; // e.g. SET-100293
  vendorId: string;
  vendorName: string;
  bankName: string;
  bankAccountNumber: string;
  amount: number;
  commission: number;
  netAmount: number;
  paymentMethod: "bank_transfer" | "mobile_money";
  settlementDate: string;
  status: "pending" | "processing" | "completed" | "failed" | "cancelled";
  remarks: string;
}

export interface VendorAuditLog {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  action: string;
  details: string;
  vendorId: string;
}
