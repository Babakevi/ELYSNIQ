export type InstitutionType =
  | "University"
  | "College"
  | "School"
  | "Hospital"
  | "Company"
  | "Government Office"
  | "NGO"
  | "Hotel"
  | "Restaurant Group"
  | "Private Organization"
  | "Custom";

export interface Institution {
  id: string;
  name: string;
  code: string;
  registrationNumber: string;
  type: InstitutionType;
  customType?: string;
  taxNumber?: string;
  email: string;
  phone: string;
  website: string;
  logoUrl?: string;
  bannerUrl?: string;
  country: string;
  region: string;
  district?: string;
  city: string;
  postalCode?: string;
  address: string;
  latitude: number;
  longitude: number;
  primaryContactName: string;
  primaryContactEmail: string;
  primaryContactPhone: string;
  timezone: string;
  currency: string;
  language: string;
  academicYear?: string;
  fiscalYear: string;
  status: "active" | "inactive" | "pending_approval";
  features: {
    onlineOrdering: boolean;
    promotions: boolean;
    qrPickup: boolean;
    wallet: boolean;
    loyalty: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Campus {
  id: string;
  institutionId: string;
  name: string;
  code: string;
  type: string; // e.g., "Main Campus", "Branch", "Satellite"
  description?: string;
  address: string;
  latitude: number;
  longitude: number;
  phone: string;
  email: string;
  managerId?: string;
  managerName?: string;
  openingHours: string;
  closingHours: string;
  status: "active" | "inactive";
  createdAt: string;
}

export interface Building {
  id: string;
  institutionId: string;
  campusId: string;
  name: string;
  code: string;
  description?: string;
  floors: number;
  address?: string;
  managerId?: string;
  managerName?: string;
  status: "active" | "inactive";
  createdAt: string;
}

export interface Department {
  id: string;
  institutionId: string;
  campusId?: string;
  buildingId?: string;
  name: string;
  code: string;
  description?: string;
  headId?: string;
  headName?: string;
  phone?: string;
  email?: string;
  budgetCenter?: string;
  status: "active" | "inactive";
  createdAt: string;
}

export interface Office {
  id: string;
  institutionId: string;
  campusId: string;
  buildingId: string;
  departmentId?: string;
  name: string;
  code: string;
  type: string; // e.g., "Conference Room", "Faculty Office", "Laboratory", "Billing Desk"
  floorNumber: number;
  capacity: number;
  phone?: string;
  email?: string;
  managerId?: string;
  managerName?: string;
  status: "active" | "inactive";
  createdAt: string;
}

export interface InstitutionAdmin {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  institutionId: string;
  role: string; // e.g., "Primary Administrator", "Operations Manager", "Finance Officer"
  permissions: string[];
  status: "active" | "inactive";
  isPrimary: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  entityId?: string;
  entityType:
    "institution" | "campus" | "building" | "department" | "office" | "admin" | "settings";
  details: string;
  ipAddress?: string;
  timestamp: string;
}
