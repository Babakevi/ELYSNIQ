import { db } from "@/lib/firebase";
import { collection, doc, getDocs, setDoc, deleteDoc } from "firebase/firestore";
import type {
  Vendor,
  Cafeteria,
  VendorStaff,
  BusinessDocument,
  Settlement,
  VendorAuditLog,
} from "./elysniq-vendors-types";

// --- Seed Data for Local Storage Fallback & Database Initialization ---

export const SEED_VENDORS: Vendor[] = [
  {
    id: "vendor-mlimani",
    businessName: "Mlimani Gourmet Ltd",
    ownerName: "David Ndewiro",
    registrationNumber: "VRN-102938-A",
    taxNumber: "TIN-987-654-321",
    tin: "987-654-321",
    email: "david@mlimanigourmet.co.tz",
    phone: "+255 754 888 999",
    institution: "University of Dar es Salaam",
    country: "Tanzania",
    region: "Dar es Salaam",
    district: "Ubungo",
    city: "Dar es Salaam",
    street: "Mlimani Main Road",
    postalCode: "P.O. Box 35091",
    latitude: -6.7801,
    longitude: 39.2031,
    logoUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=128&h=128&fit=crop&q=80",
    bannerUrl:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=300&fit=crop&q=80",
    description:
      "Premium academic catering and gourmet dining experience for university campuses and student centers.",
    ownerDob: "1980-05-12",
    ownerGender: "Male",
    ownerAddress: "Mikocheni B, Block 4, House 12, Dar es Salaam",
    ownerIdType: "National ID",
    ownerIdNumber: "19800512-11102-00001-22",
    bankName: "CRDB Bank",
    bankBranch: "Mlimani City",
    bankAccountName: "Mlimani Gourmet Limited",
    bankAccountNumber: "0150293847500",
    mobileMoneyNumber: "+255 754 888 999",
    preferredPaymentMethod: "bank",
    settlementFrequency: "daily",
    verificationStatus: "verified",
    status: "active",
    verificationNotes:
      "On-site audit completed on Feb 2, 2026. All licenses validated and food handle certificates verified.",
    joinedDate: "2026-02-02T10:00:00Z",
    updatedAt: "2026-02-02T10:00:00Z",
  },
  {
    id: "vendor-afya",
    businessName: "Afya Healthy Caterers",
    ownerName: "Dr. Maryama Mwinyi",
    registrationNumber: "VRN-204958-B",
    taxNumber: "TIN-456-123-789",
    tin: "456-123-789",
    email: "maryama@afyacaterers.ac.tz",
    phone: "+255 784 111 222",
    institution: "Muhimbili University of Health and Allied Sciences",
    country: "Tanzania",
    region: "Dar es Salaam",
    district: "Ilala",
    city: "Dar es Salaam",
    street: "United Nations Road",
    postalCode: "P.O. Box 65001",
    latitude: -6.8085,
    longitude: 39.2748,
    logoUrl:
      "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=128&h=128&fit=crop&q=80",
    bannerUrl:
      "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800&h=300&fit=crop&q=80",
    description:
      "Nutrient-rich meals tailored for healthcare providers, patients, medical students, and staff members.",
    ownerDob: "1975-11-23",
    ownerGender: "Female",
    ownerAddress: "Upanga West, UN Road, Apt 4C, Dar es Salaam",
    ownerIdType: "Passport",
    ownerIdNumber: "TZ-AB102938",
    bankName: "NMB Bank",
    bankBranch: "Muhimbili Branch",
    bankAccountName: "Afya Healthy Caterers Ltd",
    bankAccountNumber: "22310029384",
    mobileMoneyNumber: "+255 784 111 222",
    preferredPaymentMethod: "bank",
    settlementFrequency: "weekly",
    verificationStatus: "verified",
    status: "active",
    verificationNotes:
      "Verified by Super Admin. Specialized clinical dietitian verification certificate confirmed.",
    joinedDate: "2026-02-15T08:30:00Z",
    updatedAt: "2026-02-15T08:30:00Z",
  },
  {
    id: "vendor-kazi",
    businessName: "Kazi Executive Bites",
    ownerName: "John Karia",
    registrationNumber: "VRN-556102-K",
    taxNumber: "TIN-112-223-334",
    tin: "112-223-334",
    email: "jkaria@kazibites.co.tz",
    phone: "+255 715 333 444",
    institution: "Cargill Tanzania Limited",
    country: "Tanzania",
    region: "Dar es Salaam",
    district: "Temeke",
    city: "Dar es Salaam",
    street: "Bandari Road, Plot 50",
    postalCode: "P.O. Box 1029",
    latitude: -6.8211,
    longitude: 39.2831,
    logoUrl: "https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=128&h=128&fit=crop&q=80",
    bannerUrl:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&h=300&fit=crop&q=80",
    description:
      "Corporate executive dining, buffet setups, and micro-breakroom cafeterias designed for fast-paced commercial facilities.",
    ownerDob: "1988-02-01",
    ownerGender: "Male",
    ownerAddress: "Kigamboni Coastal Estate, Dar es Salaam",
    ownerIdType: "National ID",
    ownerIdNumber: "19880201-11201-00005-10",
    bankName: "Standard Chartered",
    bankBranch: "Main Branch",
    bankAccountName: "Kazi Executive Bites Co.",
    bankAccountNumber: "0108829384700",
    mobileMoneyNumber: "+255 715 333 444",
    preferredPaymentMethod: "mobile_money",
    settlementFrequency: "monthly",
    verificationStatus: "under_review",
    status: "inactive",
    verificationNotes:
      "Under administrative review. Awaiting original tax clearance verification document.",
    joinedDate: "2026-03-01T14:15:00Z",
    updatedAt: "2026-03-01T14:15:00Z",
  },
  {
    id: "vendor-jambo",
    businessName: "Jambo Fast Foods",
    ownerName: "Amani Soko",
    registrationNumber: "VRN-998822-F",
    taxNumber: "TIN-334-445-556",
    tin: "334-445-556",
    email: "amani@jambofoods.com",
    phone: "+255 767 555 444",
    institution: "University of Dar es Salaam",
    country: "Tanzania",
    region: "Dar es Salaam",
    district: "Ubungo",
    city: "Dar es Salaam",
    street: "Ubungo Interchange Lane",
    postalCode: "P.O. Box 4022",
    latitude: -6.7825,
    longitude: 39.2152,
    logoUrl:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=128&h=128&fit=crop&q=80",
    bannerUrl:
      "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=800&h=300&fit=crop&q=80",
    description: "Quick-service meals, traditional bites, and fresh juice kiosks.",
    ownerDob: "1992-09-08",
    ownerGender: "Male",
    ownerAddress: "Sinza Kijiweni, Dar es Salaam",
    ownerIdType: "National ID",
    ownerIdNumber: "19920908-11102-00008-54",
    bankName: "CRDB Bank",
    bankBranch: "Sinza",
    bankAccountName: "Jambo Fast Foods Enterprise",
    bankAccountNumber: "0150992288330",
    mobileMoneyNumber: "+255 767 555 444",
    preferredPaymentMethod: "mobile_money",
    settlementFrequency: "daily",
    verificationStatus: "pending",
    status: "inactive",
    verificationNotes: "Awaiting super administrator verification of uploaded certificates.",
    joinedDate: "2026-07-15T09:00:00Z",
    updatedAt: "2026-07-15T09:00:00Z",
  },
];

export const SEED_CAFETERIAS: Cafeteria[] = [
  {
    id: "cafe-mlimani-main",
    vendorId: "vendor-mlimani",
    vendorName: "Mlimani Gourmet Ltd",
    logoUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=128&h=128&fit=crop&q=80",
    bannerUrl:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=300&fit=crop&q=80",
    name: "UDSM Mlimani Central Cafeteria",
    description:
      "The primary dining hall of UDSM serving hot lunches, traditional swahili delicacies, and international cuisine.",
    institution: "University of Dar es Salaam",
    campus: "Mlimani Campus",
    building: "Student Activity Center (COET)",
    floor: "Ground Floor",
    location: "Adjacent to COET Lecture Theatre A",
    latitude: -6.7801,
    longitude: 39.2031,
    phone: "+255 754 888 991",
    email: "coet-cafe@mlimanigourmet.co.tz",
    website: "https://mlimanigourmet.co.tz/coet",
    openingTime: "07:00",
    closingTime: "21:30",
    operatingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    maxDailyOrders: 1500,
    estPrepTime: 12,
    seatingCapacity: 350,
    pickupLocation: "Counter A (Pre-ordered pick-up)",
    qrPickupEnabled: true,
    healthyMealsEnabled: true,
    internationalKitchenEnabled: true,
    deliveryEnabled: false,
    status: "active",
    ordersToday: 245,
    revenueToday: 1840000,
    rating: 4.8,
    orderingHoursStart: "07:00",
    orderingHoursEnd: "21:00",
    taxRate: 18,
    serviceCharge: 1500,
    paymentMethods: ["credit_card", "mobile_money", "wallet"],
    holidaySchedule: "Closed on National Public Holidays",
    notificationSettings: { email: true, sms: true, push: true },
    printerSettings: { autoPrint: true, ipAddress: "192.168.1.150", paperWidth: "80mm" },
    kitchenDisplaySettings: { autoLayout: true, theme: "dark" },
  },
  {
    id: "cafe-mlimani-science",
    vendorId: "vendor-mlimani",
    vendorName: "Mlimani Gourmet Ltd",
    logoUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=128&h=128&fit=crop&q=80",
    bannerUrl:
      "https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=800&h=300&fit=crop&q=80",
    name: "UDSM College of Science Annex",
    description:
      "A fast pick-up kiosk catering to students and faculty in the Science blocks with snacks, quick meals, and coffee.",
    institution: "University of Dar es Salaam",
    campus: "Mlimani Campus",
    building: "College of Pure and Applied Sciences (CoNAS)",
    floor: "First Floor Corridor",
    location: "Near Science Laboratories",
    latitude: -6.782,
    longitude: 39.2055,
    phone: "+255 754 888 992",
    email: "science-cafe@mlimanigourmet.co.tz",
    website: "https://mlimanigourmet.co.tz/science",
    openingTime: "08:00",
    closingTime: "18:00",
    operatingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    maxDailyOrders: 500,
    estPrepTime: 8,
    seatingCapacity: 45,
    pickupLocation: "Kiosk Counter",
    qrPickupEnabled: true,
    healthyMealsEnabled: false,
    internationalKitchenEnabled: false,
    deliveryEnabled: true,
    status: "active",
    ordersToday: 112,
    revenueToday: 780000,
    rating: 4.2,
    orderingHoursStart: "08:00",
    orderingHoursEnd: "17:30",
    taxRate: 18,
    serviceCharge: 500,
    paymentMethods: ["mobile_money", "wallet"],
    holidaySchedule: "Closed during semester breaks & holidays",
    notificationSettings: { email: false, sms: false, push: true },
    printerSettings: { autoPrint: false, ipAddress: "192.168.1.151", paperWidth: "58mm" },
    kitchenDisplaySettings: { autoLayout: false, theme: "light" },
  },
  {
    id: "cafe-muhas-doctors",
    vendorId: "vendor-afya",
    vendorName: "Afya Healthy Caterers",
    logoUrl:
      "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=128&h=128&fit=crop&q=80",
    bannerUrl:
      "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800&h=300&fit=crop&q=80",
    name: "MUHAS Doctors Mess & Canteen",
    description:
      "Highly sanitary healthy-choice food station focused on nutritious high-energy meals for busy medical professionals.",
    institution: "Muhimbili University of Health and Allied Sciences",
    campus: "Upanga Campus",
    building: "Academic Block G",
    floor: "Ground Floor",
    location: "Doctors Lounge Section C",
    latitude: -6.8085,
    longitude: 39.2748,
    phone: "+255 784 111 223",
    email: "doctors-mess@afyacaterers.ac.tz",
    website: "https://afyacaterers.ac.tz/muhas-mess",
    openingTime: "06:00",
    closingTime: "23:00",
    operatingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    maxDailyOrders: 1000,
    estPrepTime: 15,
    seatingCapacity: 120,
    pickupLocation: "Mess Ward Counter",
    qrPickupEnabled: true,
    healthyMealsEnabled: true,
    internationalKitchenEnabled: true,
    deliveryEnabled: true,
    status: "active",
    ordersToday: 189,
    revenueToday: 2130000,
    rating: 4.9,
    orderingHoursStart: "06:00",
    orderingHoursEnd: "22:30",
    taxRate: 18,
    serviceCharge: 1800,
    paymentMethods: ["credit_card", "mobile_money", "wallet"],
    holidaySchedule: "Always open (24/7 Ward-Delivery fallback)",
    notificationSettings: { email: true, sms: false, push: true },
    printerSettings: { autoPrint: true, ipAddress: "192.168.2.100", paperWidth: "80mm" },
    kitchenDisplaySettings: { autoLayout: true, theme: "dark" },
  },
  {
    id: "cafe-cargill-exec",
    vendorId: "vendor-kazi",
    vendorName: "Kazi Executive Bites",
    logoUrl: "https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=128&h=128&fit=crop&q=80",
    bannerUrl:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&h=300&fit=crop&q=80",
    name: "Cargill Corporate Dining Suite",
    description:
      "Premium executive lounge with custom order options, corporate accounts, and automated settlement tracking.",
    institution: "Cargill Tanzania Limited",
    campus: "Dar es Salaam Port Facility",
    building: "Headquarters Block B",
    floor: "Top Terrace",
    location: "Executive Dining Wing",
    latitude: -6.8211,
    longitude: 39.2831,
    phone: "+255 715 333 445",
    email: "cargill-suite@kazibites.co.tz",
    website: "https://kazibites.co.tz/cargill",
    openingTime: "07:30",
    closingTime: "17:00",
    operatingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    maxDailyOrders: 200,
    estPrepTime: 20,
    seatingCapacity: 60,
    pickupLocation: "Table Service / Executive Portal",
    qrPickupEnabled: false,
    healthyMealsEnabled: true,
    internationalKitchenEnabled: true,
    deliveryEnabled: true,
    status: "inactive",
    ordersToday: 0,
    revenueToday: 0,
    rating: 4.7,
    orderingHoursStart: "07:30",
    orderingHoursEnd: "16:00",
    taxRate: 18,
    serviceCharge: 3000,
    paymentMethods: ["credit_card", "mobile_money"],
    holidaySchedule: "Closed on corporate holidays",
    notificationSettings: { email: true, sms: true, push: false },
    printerSettings: { autoPrint: true, ipAddress: "10.0.10.45", paperWidth: "80mm" },
    kitchenDisplaySettings: { autoLayout: true, theme: "light" },
  },
];

export const SEED_STAFF: VendorStaff[] = [
  {
    id: "staff-1",
    vendorId: "vendor-mlimani",
    cafeteriaId: "cafe-mlimani-main",
    cafeteriaName: "UDSM Mlimani Central Cafeteria",
    name: "John Mtanzania",
    role: "manager",
    phone: "+255 754 555 111",
    email: "j.mtanzania@mlimanigourmet.co.tz",
    status: "active",
    photoUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=128&h=128&fit=crop&q=80",
  },
  {
    id: "staff-2",
    vendorId: "vendor-mlimani",
    cafeteriaId: "cafe-mlimani-main",
    cafeteriaName: "UDSM Mlimani Central Cafeteria",
    name: "Rehema Khalfan",
    role: "cashier",
    phone: "+255 754 555 222",
    email: "rehema@mlimanigourmet.co.tz",
    status: "active",
    photoUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=128&h=128&fit=crop&q=80",
  },
  {
    id: "staff-3",
    vendorId: "vendor-mlimani",
    cafeteriaId: "cafe-mlimani-science",
    cafeteriaName: "UDSM College of Science Annex",
    name: "Zuberi Juma",
    role: "kitchen_staff",
    phone: "+255 754 555 333",
    email: "zuberi@mlimanigourmet.co.tz",
    status: "active",
    photoUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=128&h=128&fit=crop&q=80",
  },
  {
    id: "staff-4",
    vendorId: "vendor-afya",
    cafeteriaId: "cafe-muhas-doctors",
    cafeteriaName: "MUHAS Doctors Mess & Canteen",
    name: "Ester Malima",
    role: "manager",
    phone: "+255 784 999 111",
    email: "ester.m@afyacaterers.ac.tz",
    status: "active",
    photoUrl:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=128&h=128&fit=crop&q=80",
  },
  {
    id: "staff-5",
    vendorId: "vendor-afya",
    cafeteriaId: "cafe-muhas-doctors",
    cafeteriaName: "MUHAS Doctors Mess & Canteen",
    name: "Kassim Mwinyi",
    role: "supervisor",
    phone: "+255 784 999 222",
    email: "kassim@afyacaterers.ac.tz",
    status: "active",
    photoUrl:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=128&h=128&fit=crop&q=80",
  },
];

export const SEED_DOCUMENTS: BusinessDocument[] = [
  // Mlimani Gourmet Ltd Documents (verified)
  {
    id: "doc-mlimani-1",
    vendorId: "vendor-mlimani",
    name: "business_license",
    fileUrl: "https://example.com/docs/mlimani_license.pdf",
    status: "verified",
    expiryDate: "2027-02-02",
    uploadedAt: "2026-02-02T10:00:00Z",
  },
  {
    id: "doc-mlimani-2",
    vendorId: "vendor-mlimani",
    name: "tin_certificate",
    fileUrl: "https://example.com/docs/mlimani_tin.pdf",
    status: "verified",
    expiryDate: "2030-01-01",
    uploadedAt: "2026-02-02T10:00:00Z",
  },
  {
    id: "doc-mlimani-3",
    vendorId: "vendor-mlimani",
    name: "tax_clearance",
    fileUrl: "https://example.com/docs/mlimani_tax_clear.pdf",
    status: "verified",
    expiryDate: "2026-12-31",
    uploadedAt: "2026-02-02T10:00:00Z",
  },
  {
    id: "doc-mlimani-4",
    vendorId: "vendor-mlimani",
    name: "food_handling_certificate",
    fileUrl: "https://example.com/docs/mlimani_food_handling.pdf",
    status: "verified",
    expiryDate: "2026-08-02", // Expiring soon!
    uploadedAt: "2026-02-02T10:00:00Z",
  },
  // Afya Healthy Caterers Documents (verified)
  {
    id: "doc-afya-1",
    vendorId: "vendor-afya",
    name: "business_license",
    fileUrl: "https://example.com/docs/afya_license.pdf",
    status: "verified",
    expiryDate: "2027-02-15",
    uploadedAt: "2026-02-15T08:30:00Z",
  },
  {
    id: "doc-afya-2",
    vendorId: "vendor-afya",
    name: "tin_certificate",
    fileUrl: "https://example.com/docs/afya_tin.pdf",
    status: "verified",
    expiryDate: "2031-01-01",
    uploadedAt: "2026-02-15T08:30:00Z",
  },
  // Kazi Executive Bites Documents (under_review)
  {
    id: "doc-kazi-1",
    vendorId: "vendor-kazi",
    name: "business_license",
    fileUrl: "https://example.com/docs/kazi_license.pdf",
    status: "verified",
    expiryDate: "2027-03-01",
    uploadedAt: "2026-03-01T14:15:00Z",
  },
  {
    id: "doc-kazi-2",
    vendorId: "vendor-kazi",
    name: "tin_certificate",
    fileUrl: "https://example.com/docs/kazi_tin.pdf",
    status: "verified",
    expiryDate: "2032-01-01",
    uploadedAt: "2026-03-01T14:15:00Z",
  },
  {
    id: "doc-kazi-3",
    vendorId: "vendor-kazi",
    name: "tax_clearance",
    fileUrl: "https://example.com/docs/kazi_tax_clearance_pending.pdf",
    status: "pending", // Pending review
    expiryDate: "2026-12-31",
    uploadedAt: "2026-03-01T14:15:00Z",
  },
  // Jambo Fast Foods Documents (pending)
  {
    id: "doc-jambo-1",
    vendorId: "vendor-jambo",
    name: "business_license",
    fileUrl: "https://example.com/docs/jambo_license.pdf",
    status: "pending",
    expiryDate: "2027-07-15",
    uploadedAt: "2026-07-15T09:00:00Z",
  },
  {
    id: "doc-jambo-2",
    vendorId: "vendor-jambo",
    name: "tin_certificate",
    fileUrl: "https://example.com/docs/jambo_tin.pdf",
    status: "pending",
    expiryDate: "2033-01-01",
    uploadedAt: "2026-07-15T09:00:00Z",
  },
];

export const SEED_SETTLEMENTS: Settlement[] = [
  {
    id: "SET-10293",
    vendorId: "vendor-mlimani",
    vendorName: "Mlimani Gourmet Ltd",
    bankName: "CRDB Bank",
    bankAccountNumber: "0150293847500",
    amount: 5400000,
    commission: 540000, // 10%
    netAmount: 4860000,
    paymentMethod: "bank_transfer",
    settlementDate: "2026-07-10T12:00:00Z",
    status: "completed",
    remarks: "Standard weekly payout complete via CRDB Interbank transfer.",
  },
  {
    id: "SET-10294",
    vendorId: "vendor-afya",
    vendorName: "Afya Healthy Caterers",
    bankName: "NMB Bank",
    bankAccountNumber: "22310029384",
    amount: 3200000,
    commission: 320000, // 10%
    netAmount: 2880000,
    paymentMethod: "bank_transfer",
    settlementDate: "2026-07-12T10:30:00Z",
    status: "completed",
    remarks: "Standard weekly payout complete via NMB Interbank transfer.",
  },
  {
    id: "SET-10295",
    vendorId: "vendor-mlimani",
    vendorName: "Mlimani Gourmet Ltd",
    bankName: "CRDB Bank",
    bankAccountNumber: "0150293847500",
    amount: 1840000,
    commission: 184000,
    netAmount: 1656000,
    paymentMethod: "bank_transfer",
    settlementDate: "2026-07-18T16:00:00Z",
    status: "pending",
    remarks: "Pending administrator authorization for daily settlement cycle.",
  },
  {
    id: "SET-10296",
    vendorId: "vendor-afya",
    vendorName: "Afya Healthy Caterers",
    bankName: "NMB Bank",
    bankAccountNumber: "22310029384",
    amount: 2130000,
    commission: 213000,
    netAmount: 1917000,
    paymentMethod: "bank_transfer",
    settlementDate: "2026-07-18T16:30:00Z",
    status: "processing",
    remarks: "Settlement processing in clearing bank queue.",
  },
  {
    id: "SET-10297",
    vendorId: "vendor-kazi",
    vendorName: "Kazi Executive Bites",
    bankName: "Standard Chartered",
    bankAccountNumber: "0108829384700",
    amount: 850000,
    commission: 85000,
    netAmount: 765000,
    paymentMethod: "mobile_money",
    settlementDate: "2026-07-15T11:00:00Z",
    status: "failed",
    remarks:
      "Transfer failed: KYC validation failure on mobile wallet. Requiring vendor profile verification.",
  },
];

export const SEED_AUDIT_LOGS: VendorAuditLog[] = [
  {
    id: "log-v-1",
    timestamp: "2026-07-15T09:15:00Z",
    actorId: "super-admin-usr",
    actorName: "Super Administrator",
    actorRole: "super_admin",
    action: "VENDOR_REGISTRATION",
    details: "New vendor Jambo Fast Foods registered online. Undergoing automatic validation.",
    vendorId: "vendor-jambo",
  },
  {
    id: "log-v-2",
    timestamp: "2026-07-10T12:05:00Z",
    actorId: "super-admin-usr",
    actorName: "Super Administrator",
    actorRole: "super_admin",
    action: "SETTLEMENT_APPROVAL",
    details:
      "Super Admin authorized settlement SET-10293 of TZS 5,400,000 for Mlimani Gourmet Ltd.",
    vendorId: "vendor-mlimani",
  },
  {
    id: "log-v-3",
    timestamp: "2026-07-02T11:00:00Z",
    actorId: "super-admin-usr",
    actorName: "Super Administrator",
    actorRole: "super_admin",
    action: "CAFETERIA_UPDATE",
    details:
      "Mlimani Gourmet updated settings for UDSM Mlimani Central Cafeteria (Ordering Hours: 07:00 - 21:00).",
    vendorId: "vendor-mlimani",
  },
];

// --- Core Browser Local Storage Keys ---

const KEYS = {
  VENDORS: "elysniq_vendors",
  CAFETERIAS: "elysniq_cafeterias",
  STAFF: "elysniq_vendor_staff",
  DOCUMENTS: "elysniq_business_documents",
  SETTLEMENTS: "elysniq_settlements",
  AUDIT_LOGS: "elysniq_vendor_audit_logs",
};

// --- Local Storage Helpers ---

function readLocal<T>(key: string, seed: T[]): T[] {
  try {
    const val = localStorage.getItem(key);
    if (val) return JSON.parse(val) as T[];
  } catch (err) {
    console.error(`Error reading key ${key} from localStorage:`, err);
  }
  return seed;
}

function writeLocal<T>(key: string, data: T[]) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error(`Error writing key ${key} to localStorage:`, err);
  }
}

// --- General Firestore Loader with Local Storage Fallback ---

export async function syncCollectionData<T>(
  storageKey: string,
  seedData: T[],
  firestoreColl: string,
): Promise<T[]> {
  if (db) {
    try {
      const snap = await getDocs(collection(db, firestoreColl));
      if (!snap.empty) {
        const list: T[] = [];
        snap.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() } as T);
        });
        writeLocal(storageKey, list);
        return list;
      } else {
        // Seeding database with initial seeds
        console.log(`Firestore ${firestoreColl} collection is empty. Seeding default entries...`);
        for (const item of seedData) {
          const typedItem = item as Record<string, unknown>;
          await setDoc(doc(db, firestoreColl, typedItem.id as string), typedItem);
        }
        writeLocal(storageKey, seedData);
        return seedData;
      }
    } catch (err) {
      console.warn(
        `Firestore read failed for ${firestoreColl}, falling back to localStorage:`,
        err,
      );
    }
  }

  // Fallback
  const cached = readLocal<T[]>(storageKey, []);
  if (cached.length === 0) {
    writeLocal(storageKey, seedData);
    return seedData;
  }
  return cached;
}

// --- Exported CRUD APIs ---

// 1. Audit Logs
export async function getVendorAuditLogs(): Promise<VendorAuditLog[]> {
  return syncCollectionData<VendorAuditLog>(KEYS.AUDIT_LOGS, SEED_AUDIT_LOGS, "vendor_audit_logs");
}

export async function addVendorAuditLog(
  action: string,
  details: string,
  vendorId: string,
  actor: { id: string; name: string; role: string },
) {
  const newLog: VendorAuditLog = {
    id: `log-${Math.random().toString(36).substring(2, 11)}`,
    timestamp: new Date().toISOString(),
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action,
    details,
    vendorId,
  };

  if (db) {
    try {
      await setDoc(doc(db, "vendor_audit_logs", newLog.id), newLog);
    } catch (err) {
      console.error("Firestore save audit log error:", err);
    }
  }

  const logs = await getVendorAuditLogs();
  writeLocal(KEYS.AUDIT_LOGS, [newLog, ...logs]);
}

// 2. Vendors
export async function getVendors(): Promise<Vendor[]> {
  return syncCollectionData<Vendor>(KEYS.VENDORS, SEED_VENDORS, "vendors");
}

export async function saveVendor(
  vendor: Vendor,
  actor: { id: string; name: string; role: string },
): Promise<Vendor> {
  if (db) {
    try {
      await setDoc(doc(db, "vendors", vendor.id), vendor);
    } catch (err) {
      console.error("Firestore saveVendor error:", err);
    }
  }

  const list = await getVendors();
  const index = list.findIndex((x) => x.id === vendor.id);
  const isUpdate = index >= 0;

  if (isUpdate) {
    list[index] = vendor;
  } else {
    list.push(vendor);
  }

  writeLocal(KEYS.VENDORS, list);

  // Add Audit Log
  await addVendorAuditLog(
    isUpdate ? "VENDOR_UPDATE" : "VENDOR_ONBOARDING",
    `${isUpdate ? "Updated" : "Onboarded"} vendor business ${vendor.businessName} (Owner: ${vendor.ownerName}).`,
    vendor.id,
    actor,
  );

  return vendor;
}

export async function deleteVendor(
  vendorId: string,
  actor: { id: string; name: string; role: string },
): Promise<boolean> {
  const list = await getVendors();
  const vendor = list.find((v) => v.id === vendorId);
  if (!vendor) return false;

  if (db) {
    try {
      await deleteDoc(doc(db, "vendors", vendorId));
    } catch (err) {
      console.error("Firestore deleteVendor error:", err);
    }
  }

  const updated = list.filter((v) => v.id !== vendorId);
  writeLocal(KEYS.VENDORS, updated);

  // Add Audit Log
  await addVendorAuditLog(
    "VENDOR_DELETE",
    `Permanently deleted vendor business ${vendor.businessName} from the system.`,
    vendorId,
    actor,
  );

  return true;
}

// 3. Cafeterias
export async function getCafeterias(): Promise<Cafeteria[]> {
  return syncCollectionData<Cafeteria>(KEYS.CAFETERIAS, SEED_CAFETERIAS, "cafeterias");
}

export async function saveCafeteria(
  cafe: Cafeteria,
  actor: { id: string; name: string; role: string },
): Promise<Cafeteria> {
  if (db) {
    try {
      await setDoc(doc(db, "cafeterias", cafe.id), cafe);
    } catch (err) {
      console.error("Firestore saveCafeteria error:", err);
    }
  }

  const list = await getCafeterias();
  const index = list.findIndex((x) => x.id === cafe.id);
  const isUpdate = index >= 0;

  if (isUpdate) {
    list[index] = cafe;
  } else {
    list.push(cafe);
  }

  writeLocal(KEYS.CAFETERIAS, list);

  // Add Audit Log
  await addVendorAuditLog(
    isUpdate ? "CAFETERIA_UPDATE" : "CAFETERIA_CREATE",
    `${isUpdate ? "Updated" : "Registered"} cafeteria ${cafe.name} assigned to ${cafe.institution}.`,
    cafe.vendorId,
    actor,
  );

  return cafe;
}

export async function deleteCafeteria(
  cafeId: string,
  vendorId: string,
  actor: { id: string; name: string; role: string },
): Promise<boolean> {
  const list = await getCafeterias();
  const cafe = list.find((c) => c.id === cafeId);
  if (!cafe) return false;

  if (db) {
    try {
      await deleteDoc(doc(db, "cafeterias", cafeId));
    } catch (err) {
      console.error("Firestore deleteCafeteria error:", err);
    }
  }

  const updated = list.filter((c) => c.id !== cafeId);
  writeLocal(KEYS.CAFETERIAS, updated);

  // Add Audit Log
  await addVendorAuditLog(
    "CAFETERIA_DELETE",
    `Permanently deleted cafeteria ${cafe.name} from institution ${cafe.institution}.`,
    vendorId,
    actor,
  );

  return true;
}

// 4. Staff
export async function getVendorStaff(): Promise<VendorStaff[]> {
  return syncCollectionData<VendorStaff>(KEYS.STAFF, SEED_STAFF, "vendor_staff");
}

export async function saveVendorStaff(
  staff: VendorStaff,
  actor: { id: string; name: string; role: string },
): Promise<VendorStaff> {
  if (db) {
    try {
      await setDoc(doc(db, "vendor_staff", staff.id), staff);
    } catch (err) {
      console.error("Firestore saveVendorStaff error:", err);
    }
  }

  const list = await getVendorStaff();
  const index = list.findIndex((x) => x.id === staff.id);
  const isUpdate = index >= 0;

  if (isUpdate) {
    list[index] = staff;
  } else {
    list.push(staff);
  }

  writeLocal(KEYS.STAFF, list);

  // Add Audit Log
  await addVendorAuditLog(
    isUpdate ? "STAFF_UPDATE" : "STAFF_HIRE",
    `${isUpdate ? "Updated details of" : "Assigned"} staff member ${staff.name} as ${staff.role.toUpperCase()} for cafeteria ${staff.cafeteriaName}.`,
    staff.vendorId,
    actor,
  );

  return staff;
}

export async function deleteVendorStaff(
  staffId: string,
  vendorId: string,
  actor: { id: string; name: string; role: string },
): Promise<boolean> {
  const list = await getVendorStaff();
  const staff = list.find((s) => s.id === staffId);
  if (!staff) return false;

  if (db) {
    try {
      await deleteDoc(doc(db, "vendor_staff", staffId));
    } catch (err) {
      console.error("Firestore deleteVendorStaff error:", err);
    }
  }

  const updated = list.filter((s) => s.id !== staffId);
  writeLocal(KEYS.STAFF, updated);

  // Add Audit Log
  await addVendorAuditLog(
    "STAFF_TERMINATE",
    `Deassigned staff member ${staff.name} from cafeteria ${staff.cafeteriaName}.`,
    vendorId,
    actor,
  );

  return true;
}

// 5. Business Documents
export async function getBusinessDocuments(): Promise<BusinessDocument[]> {
  return syncCollectionData<BusinessDocument>(KEYS.DOCUMENTS, SEED_DOCUMENTS, "business_documents");
}

export async function saveBusinessDocument(
  docItem: BusinessDocument,
  actor: { id: string; name: string; role: string },
): Promise<BusinessDocument> {
  if (db) {
    try {
      await setDoc(doc(db, "business_documents", docItem.id), docItem);
    } catch (err) {
      console.error("Firestore saveBusinessDocument error:", err);
    }
  }

  const list = await getBusinessDocuments();
  const index = list.findIndex((x) => x.id === docItem.id);
  const isUpdate = index >= 0;

  if (isUpdate) {
    list[index] = docItem;
  } else {
    list.push(docItem);
  }

  writeLocal(KEYS.DOCUMENTS, list);

  // Add Audit Log
  await addVendorAuditLog(
    isUpdate ? "DOCUMENT_VERIFY" : "DOCUMENT_UPLOAD",
    `${isUpdate ? "Updated status to " + docItem.status.toUpperCase() + " for" : "Uploaded new"} business document of type ${docItem.name.replace("_", " ").toUpperCase()}.`,
    docItem.vendorId,
    actor,
  );

  return docItem;
}

// 6. Settlements
export async function getSettlements(): Promise<Settlement[]> {
  return syncCollectionData<Settlement>(KEYS.SETTLEMENTS, SEED_SETTLEMENTS, "settlements");
}

export async function saveSettlement(
  settlement: Settlement,
  actor: { id: string; name: string; role: string },
): Promise<Settlement> {
  if (db) {
    try {
      await setDoc(doc(db, "settlements", settlement.id), settlement);
    } catch (err) {
      console.error("Firestore saveSettlement error:", err);
    }
  }

  const list = await getSettlements();
  const index = list.findIndex((x) => x.id === settlement.id);
  const isUpdate = index >= 0;

  if (isUpdate) {
    list[index] = settlement;
  } else {
    list.push(settlement);
  }

  writeLocal(KEYS.SETTLEMENTS, list);

  // Add Audit Log
  await addVendorAuditLog(
    isUpdate ? "SETTLEMENT_STATUS_CHANGE" : "SETTLEMENT_INITIATED",
    `${isUpdate ? "Updated payout cycle status to " + settlement.status.toUpperCase() : "Initiated new payout cycle"} for TZS ${settlement.netAmount.toLocaleString()} to ${settlement.vendorName}.`,
    settlement.vendorId,
    actor,
  );

  return settlement;
}
