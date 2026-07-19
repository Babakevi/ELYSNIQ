import { db } from "@/lib/firebase";
import { collection, doc, getDocs, setDoc, deleteDoc, updateDoc } from "firebase/firestore";
import type {
  Institution,
  Campus,
  Building,
  Department,
  Office,
  InstitutionAdmin,
  AuditLog,
} from "./elysniq-institutions-types";

// --- Seed Data for Local Storage Fallback & Database Initialization ---

export const SEED_INSTITUTIONS: Institution[] = [
  {
    id: "inst-udsm",
    name: "University of Dar es Salaam",
    code: "UDSM",
    registrationNumber: "UDSM/REG/1961/001",
    type: "University",
    taxNumber: "999-111-222",
    email: "info@udsm.ac.tz",
    phone: "+255 22 241 0500",
    website: "https://www.udsm.ac.tz",
    logoUrl:
      "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=128&h=128&fit=crop&q=80",
    bannerUrl:
      "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&h=300&fit=crop&q=80",
    country: "Tanzania",
    region: "Dar es Salaam",
    district: "Ubungo",
    city: "Dar es Salaam",
    postalCode: "P.O. Box 35091",
    address: "Mlimani Campus, Ubungo Road",
    latitude: -6.7801,
    longitude: 39.2031,
    primaryContactName: "Prof. William Anangisye",
    primaryContactEmail: "vc@udsm.ac.tz",
    primaryContactPhone: "+255 754 111 222",
    timezone: "Africa/Dar_es_Salaam",
    currency: "TZS",
    language: "en",
    academicYear: "2025/2026",
    fiscalYear: "July - June",
    status: "active",
    features: {
      onlineOrdering: true,
      promotions: true,
      qrPickup: true,
      wallet: true,
      loyalty: true,
    },
    createdAt: new Date("2025-01-10").toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "inst-muhas",
    name: "Muhimbili University of Health and Allied Sciences",
    code: "MUHAS",
    registrationNumber: "MUHAS/REG/2007/002",
    type: "Hospital",
    taxNumber: "888-222-333",
    email: "info@muhas.ac.tz",
    phone: "+255 22 215 0302",
    website: "https://www.muhas.ac.tz",
    logoUrl:
      "https://images.unsplash.com/photo-1516549655169-df83a0774514?w=128&h=128&fit=crop&q=80",
    bannerUrl:
      "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&h=300&fit=crop&q=80",
    country: "Tanzania",
    region: "Dar es Salaam",
    district: "Ilala",
    city: "Dar es Salaam",
    postalCode: "P.O. Box 65001",
    address: "Upanga, United Nations Road",
    latitude: -6.8085,
    longitude: 39.2748,
    primaryContactName: "Prof. Apollinary Kamuhabwa",
    primaryContactEmail: "vc@muhas.ac.tz",
    primaryContactPhone: "+255 765 333 444",
    timezone: "Africa/Dar_es_Salaam",
    currency: "TZS",
    language: "en",
    academicYear: "2025/2026",
    fiscalYear: "July - June",
    status: "active",
    features: {
      onlineOrdering: true,
      promotions: false,
      qrPickup: true,
      wallet: true,
      loyalty: false,
    },
    createdAt: new Date("2025-02-15").toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "inst-cargill",
    name: "Cargill Tanzania Limited",
    code: "CARGILL",
    registrationNumber: "CARGILL/CO/2012/990",
    type: "Company",
    taxNumber: "777-444-555",
    email: "tanzania_sales@cargill.com",
    phone: "+255 22 211 4455",
    website: "https://www.cargill.com",
    logoUrl: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=128&h=128&fit=crop&q=80",
    bannerUrl:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&h=300&fit=crop&q=80",
    country: "Tanzania",
    region: "Dar es Salaam",
    district: "Kinondoni",
    city: "Dar es Salaam",
    postalCode: "P.O. Box 10203",
    address: "8th Floor, Golden Jubilee Towers, Ohio Street",
    latitude: -6.8122,
    longitude: 39.2891,
    primaryContactName: "Sarah Mwakipesile",
    primaryContactEmail: "sarah_mwakipesile@cargill.com",
    primaryContactPhone: "+255 688 999 888",
    timezone: "Africa/Dar_es_Salaam",
    currency: "TZS",
    language: "en",
    academicYear: undefined,
    fiscalYear: "January - December",
    status: "active",
    features: {
      onlineOrdering: true,
      promotions: true,
      qrPickup: true,
      wallet: true,
      loyalty: true,
    },
    createdAt: new Date("2025-03-01").toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const SEED_CAMPUSES: Campus[] = [
  {
    id: "camp-udsm-mlimani",
    institutionId: "inst-udsm",
    name: "Mlimani Main Campus",
    code: "MLIMANI",
    type: "Main Campus",
    description: "The main headquarter campus of UDSM located at Mlimani, Ubungo.",
    address: "Ubungo Road, Dar es Salaam",
    latitude: -6.7801,
    longitude: 39.2031,
    phone: "+255 22 241 0500",
    email: "mlimani@udsm.ac.tz",
    managerId: "mgr-anangisye",
    managerName: "Prof. William Anangisye",
    openingHours: "07:30",
    closingHours: "22:00",
    status: "active",
    createdAt: new Date("2025-01-10").toISOString(),
  },
  {
    id: "camp-udsm-duce",
    institutionId: "inst-udsm",
    name: "Dar es Salaam University College of Education",
    code: "DUCE",
    type: "Branch",
    description:
      "UDSM constituent college specializing in teacher education, located in Chang'ombe.",
    address: "Chang'ombe Road, Temeke",
    latitude: -6.8392,
    longitude: 39.2741,
    phone: "+255 22 285 0993",
    email: "principal@duce.ac.tz",
    managerId: "mgr-duce",
    managerName: "Prof. Stephen Maluka",
    openingHours: "08:00",
    closingHours: "21:00",
    status: "active",
    createdAt: new Date("2025-01-12").toISOString(),
  },
  {
    id: "camp-muhas-upanga",
    institutionId: "inst-muhas",
    name: "Upanga Campus",
    code: "UPANGA",
    type: "Main Campus",
    description: "The historical main medical campus inside Upanga, Dar es Salaam.",
    address: "United Nations Road, Upanga",
    latitude: -6.8085,
    longitude: 39.2748,
    phone: "+255 22 215 0302",
    email: "upanga@muhas.ac.tz",
    managerId: "mgr-kamuhabwa",
    managerName: "Prof. Apollinary Kamuhabwa",
    openingHours: "06:00",
    closingHours: "23:00",
    status: "active",
    createdAt: new Date("2025-02-15").toISOString(),
  },
  {
    id: "camp-muhas-mloganzila",
    institutionId: "inst-muhas",
    name: "Mloganzila Campus",
    code: "MLOGANZILA",
    type: "Branch",
    description: "The ultra-modern hospital and academic branch in Kibamba district.",
    address: "Kisarawe Road, Mloganzila",
    latitude: -6.8204,
    longitude: 39.0652,
    phone: "+255 22 215 2211",
    email: "mloganzila@muhas.ac.tz",
    managerId: "mgr-mlog",
    managerName: "Dr. Elias Mashala",
    openingHours: "00:00",
    closingHours: "23:59",
    status: "active",
    createdAt: new Date("2025-02-20").toISOString(),
  },
];

export const SEED_BUILDINGS: Building[] = [
  {
    id: "bld-udsm-coict",
    institutionId: "inst-udsm",
    campusId: "camp-udsm-mlimani",
    name: "College of ICT (COICT) Block B",
    code: "COICT-B",
    description:
      "Primary academic building hosting IT, computer engineering, and food security research tech.",
    floors: 4,
    address: "Kijitonyama, Sayansi Road",
    managerId: "bld-mgr-coict",
    managerName: "Dr. Honest Kimaro",
    status: "active",
    createdAt: new Date("2025-01-10").toISOString(),
  },
  {
    id: "bld-udsm-library",
    institutionId: "inst-udsm",
    campusId: "camp-udsm-mlimani",
    name: "Dr. Wilbert Chagula Library Block",
    code: "CHAGULA-LIB",
    description: "Multistory centralized resource building with over 5,000 capacity.",
    floors: 5,
    address: "Library Road, Mlimani",
    managerId: "bld-mgr-lib",
    managerName: "Evelyn Mushi",
    status: "active",
    createdAt: new Date("2025-01-15").toISOString(),
  },
  {
    id: "bld-muhas-hosp",
    institutionId: "inst-muhas",
    campusId: "camp-muhas-upanga",
    name: "Muhimbili National Hospital Tower A",
    code: "MNH-TA",
    description: "Critical clinical operations and laboratory center.",
    floors: 8,
    address: "Central Wing, Upanga",
    managerId: "bld-mgr-mnh",
    managerName: "Prof. Mohamed Janabi",
    status: "active",
    createdAt: new Date("2025-02-15").toISOString(),
  },
];

export const SEED_DEPARTMENTS: Department[] = [
  {
    id: "dept-udsm-ict",
    institutionId: "inst-udsm",
    campusId: "camp-udsm-mlimani",
    buildingId: "bld-udsm-coict",
    name: "Information and Communication Technology (ICT)",
    code: "ICT-DEPT",
    description:
      "Handles networking, platform configuration, server installations, and smart campus cards.",
    headId: "head-ict",
    headName: "Dr. Joseph Mtebe",
    phone: "+255 713 555 666",
    email: "icthead@udsm.ac.tz",
    budgetCenter: "BC-UDSM-ICT",
    status: "active",
    createdAt: new Date("2025-01-10").toISOString(),
  },
  {
    id: "dept-udsm-finance",
    institutionId: "inst-udsm",
    campusId: "camp-udsm-mlimani",
    buildingId: "bld-udsm-library",
    name: "Finance & Accounts",
    code: "FIN-DEPT",
    description:
      "Coordinates academic student wallets, vendor disbursements, and platform accounting.",
    headId: "head-fin",
    headName: "Charles Lyimo",
    phone: "+255 754 888 999",
    email: "finance@udsm.ac.tz",
    budgetCenter: "BC-UDSM-FIN",
    status: "active",
    createdAt: new Date("2025-01-11").toISOString(),
  },
  {
    id: "dept-muhas-med",
    institutionId: "inst-muhas",
    campusId: "camp-muhas-upanga",
    buildingId: "bld-muhas-hosp",
    name: "Medical Services & Clinical Research",
    code: "MED-DEPT",
    description:
      "Oversees diet planning, nutritional catering, medical staff schedules, and clinical tests.",
    headId: "head-med",
    headName: "Dr. Beatrice Temba",
    phone: "+255 784 123 456",
    email: "medicalservices@muhas.ac.tz",
    budgetCenter: "BC-MUHAS-MED",
    status: "active",
    createdAt: new Date("2025-02-15").toISOString(),
  },
];

export const SEED_OFFICES: Office[] = [
  {
    id: "off-udsm-lab",
    institutionId: "inst-udsm",
    campusId: "camp-udsm-mlimani",
    buildingId: "bld-udsm-coict",
    departmentId: "dept-udsm-ict",
    name: "Network Operations & Core Server Lab",
    code: "COICT-LAB-102",
    type: "Laboratory",
    floorNumber: 1,
    capacity: 25,
    phone: "+255 22 241 0501",
    email: "noc@udsm.ac.tz",
    managerId: "mgr-noc",
    managerName: "Hamisi Juma",
    status: "active",
    createdAt: new Date("2025-01-10").toISOString(),
  },
  {
    id: "off-udsm-cash",
    institutionId: "inst-udsm",
    campusId: "camp-udsm-mlimani",
    buildingId: "bld-udsm-library",
    departmentId: "dept-udsm-finance",
    name: "Central Student Wallet Billing Desk",
    code: "LIB-BILL-02",
    type: "Billing Desk",
    floorNumber: 2,
    capacity: 4,
    phone: "+255 22 241 0508",
    email: "wallets@udsm.ac.tz",
    managerId: "mgr-bill",
    managerName: "Neema Masawe",
    status: "active",
    createdAt: new Date("2025-01-15").toISOString(),
  },
  {
    id: "off-muhas-diet",
    institutionId: "inst-muhas",
    campusId: "camp-muhas-upanga",
    buildingId: "bld-muhas-hosp",
    departmentId: "dept-muhas-med",
    name: "Dietary Assessment & Patient Nutrition Office",
    code: "MNH-DIET-304",
    type: "Billing Desk",
    floorNumber: 3,
    capacity: 6,
    phone: "+255 22 215 0303",
    email: "nutrition@muhas.ac.tz",
    managerId: "mgr-diet",
    managerName: "Zuberi Shabani",
    status: "active",
    createdAt: new Date("2025-02-15").toISOString(),
  },
];

export const SEED_ADMINS: InstitutionAdmin[] = [
  {
    id: "adm-1",
    userId: "usr-01",
    userName: "David Ndewiro",
    userEmail: "david.ndewiro@udsm.ac.tz",
    institutionId: "inst-udsm",
    role: "Primary Administrator",
    permissions: ["*"],
    status: "active",
    isPrimary: true,
    createdAt: new Date("2025-01-10").toISOString(),
  },
  {
    id: "adm-2",
    userId: "usr-02",
    userName: "Mercy Minja",
    userEmail: "mercy.minja@muhas.ac.tz",
    institutionId: "inst-muhas",
    role: "Primary Administrator",
    permissions: ["*"],
    status: "active",
    isPrimary: true,
    createdAt: new Date("2025-02-15").toISOString(),
  },
  {
    id: "adm-3",
    userId: "usr-03",
    userName: "Agness Kimaro",
    userEmail: "agness@cargill.com",
    institutionId: "inst-cargill",
    role: "Operations Manager",
    permissions: ["view_analytics", "manage_cafeterias", "manage_orders"],
    status: "active",
    isPrimary: false,
    createdAt: new Date("2025-03-01").toISOString(),
  },
];

export const SEED_AUDIT_LOGS: AuditLog[] = [
  {
    id: "audit-1",
    userId: "super-admin-id",
    userName: "Super Admin",
    userRole: "super_admin",
    action: "Platform Initialization",
    entityType: "settings",
    details: "Central multi-tenant administration platform configured for East Africa.",
    ipAddress: "192.168.1.1",
    timestamp: new Date("2026-07-01T09:00:00Z").toISOString(),
  },
  {
    id: "audit-2",
    userId: "super-admin-id",
    userName: "Super Admin",
    userRole: "super_admin",
    action: "Create Institution",
    entityId: "inst-udsm",
    entityType: "institution",
    details:
      "Successfully created University of Dar es Salaam (UDSM) with currency TZS and academic tracking.",
    ipAddress: "192.168.1.5",
    timestamp: new Date("2026-07-10T11:24:00Z").toISOString(),
  },
];

// --- Repository Helpers & Local Storage Synchronizer ---

const KEYS = {
  INSTITUTIONS: "elysniq_institutions",
  CAMPUSES: "elysniq_campuses",
  BUILDINGS: "elysniq_buildings",
  DEPARTMENTS: "elysniq_departments",
  OFFICES: "elysniq_offices",
  ADMINS: "elysniq_admins",
  AUDIT_LOGS: "elysniq_audit_logs",
};

function readLocal<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function writeLocal<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error("Local storage sync error:", err);
  }
}

// --- Combined Firestore + Local Storage Multi-Tenant APIs ---

export async function addAuditLog(
  action: string,
  entityType: AuditLog["entityType"],
  entityId: string | undefined,
  details: string,
  actor: { id: string; name: string; role: string },
) {
  const newLog: AuditLog = {
    id: `audit-${Date.now()}`,
    userId: actor.id,
    userName: actor.name,
    userRole: actor.role,
    action,
    entityId,
    entityType,
    details,
    ipAddress: "127.0.0.1",
    timestamp: new Date().toISOString(),
  };

  if (db) {
    try {
      await setDoc(doc(db, "audit_logs", newLog.id), newLog);
    } catch {
      // Fallback
    }
  }

  const logs = readLocal<AuditLog[]>(KEYS.AUDIT_LOGS, SEED_AUDIT_LOGS);
  writeLocal(KEYS.AUDIT_LOGS, [newLog, ...logs]);
}

// General loader for collections
export async function getCollectionData<T>(
  key: string,
  seed: T[],
  firestoreColl: string,
): Promise<T[]> {
  // Try Firestore first if available
  if (db) {
    try {
      const snap = await getDocs(collection(db, firestoreColl));
      if (!snap.empty) {
        const list: T[] = [];
        snap.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() } as T);
        });
        // Cache to local storage as backup
        writeLocal(key, list);
        return list;
      } else {
        // Seed Firestore if empty
        console.log(`Firestore ${firestoreColl} collection is empty, seeding default entries...`);
        for (const item of seed) {
          const typedItem = item as Record<string, unknown>;
          await setDoc(doc(db, firestoreColl, typedItem.id as string), typedItem);
        }
        writeLocal(key, seed);
        return seed;
      }
    } catch (err) {
      console.warn(`Firestore read failed for ${firestoreColl}, falling back to local cache:`, err);
    }
  }

  // Fallback to Local Storage
  const data = readLocal<T[]>(key, []);
  if (data.length === 0) {
    writeLocal(key, seed);
    return seed;
  }
  return data;
}

// API: Institutions
export async function getInstitutions(): Promise<Institution[]> {
  return getCollectionData<Institution>(KEYS.INSTITUTIONS, SEED_INSTITUTIONS, "institutions");
}

export async function saveInstitution(
  inst: Institution,
  actor: { id: string; name: string; role: string },
): Promise<Institution> {
  if (db) {
    try {
      await setDoc(doc(db, "institutions", inst.id), inst);
    } catch (err) {
      console.error("Firestore saveInstitution error:", err);
    }
  }

  const list = await getInstitutions();
  const index = list.findIndex((x) => x.id === inst.id);
  const isUpdate = index >= 0;

  if (isUpdate) {
    list[index] = { ...inst, updatedAt: new Date().toISOString() };
    await addAuditLog(
      "Update Institution",
      "institution",
      inst.id,
      `Updated institution detail for ${inst.name} (${inst.code})`,
      actor,
    );
  } else {
    list.push(inst);
    await addAuditLog(
      "Create Institution",
      "institution",
      inst.id,
      `Registered a new institution: ${inst.name} (${inst.code})`,
      actor,
    );
  }

  writeLocal(KEYS.INSTITUTIONS, list);
  return inst;
}

export async function deleteInstitution(
  id: string,
  actor: { id: string; name: string; role: string },
): Promise<boolean> {
  const list = await getInstitutions();
  const inst = list.find((x) => x.id === id);
  if (!inst) return false;

  if (db) {
    try {
      await deleteDoc(doc(db, "institutions", id));
    } catch (err) {
      console.error("Firestore delete error:", err);
    }
  }

  const filtered = list.filter((x) => x.id !== id);
  writeLocal(KEYS.INSTITUTIONS, filtered);

  await addAuditLog(
    "Delete Institution",
    "institution",
    id,
    `Removed institution: ${inst.name}`,
    actor,
  );
  return true;
}

// API: Campuses
export async function getCampuses(): Promise<Campus[]> {
  return getCollectionData<Campus>(KEYS.CAMPUSES, SEED_CAMPUSES, "campuses");
}

export async function saveCampus(
  campus: Campus,
  actor: { id: string; name: string; role: string },
): Promise<Campus> {
  if (db) {
    try {
      await setDoc(doc(db, "campuses", campus.id), campus);
    } catch (err) {
      console.error(err);
    }
  }

  const list = await getCampuses();
  const index = list.findIndex((x) => x.id === campus.id);
  const isUpdate = index >= 0;

  if (isUpdate) {
    list[index] = campus;
    await addAuditLog(
      "Update Campus",
      "campus",
      campus.id,
      `Updated campus: ${campus.name}`,
      actor,
    );
  } else {
    list.push(campus);
    await addAuditLog(
      "Create Campus",
      "campus",
      campus.id,
      `Added campus ${campus.name} to institution ${campus.institutionId}`,
      actor,
    );
  }

  writeLocal(KEYS.CAMPUSES, list);
  return campus;
}

export async function deleteCampus(
  id: string,
  actor: { id: string; name: string; role: string },
): Promise<boolean> {
  const list = await getCampuses();
  const camp = list.find((x) => x.id === id);
  if (!camp) return false;

  if (db) {
    try {
      await deleteDoc(doc(db, "campuses", id));
    } catch (err) {
      console.error(err);
    }
  }

  const filtered = list.filter((x) => x.id !== id);
  writeLocal(KEYS.CAMPUSES, filtered);

  await addAuditLog("Delete Campus", "campus", id, `Deleted campus: ${camp.name}`, actor);
  return true;
}

// API: Buildings
export async function getBuildings(): Promise<Building[]> {
  return getCollectionData<Building>(KEYS.BUILDINGS, SEED_BUILDINGS, "buildings");
}

export async function saveBuilding(
  building: Building,
  actor: { id: string; name: string; role: string },
): Promise<Building> {
  if (db) {
    try {
      await setDoc(doc(db, "buildings", building.id), building);
    } catch (err) {
      console.error(err);
    }
  }

  const list = await getBuildings();
  const index = list.findIndex((x) => x.id === building.id);
  const isUpdate = index >= 0;

  if (isUpdate) {
    list[index] = building;
    await addAuditLog(
      "Update Building",
      "building",
      building.id,
      `Updated building: ${building.name}`,
      actor,
    );
  } else {
    list.push(building);
    await addAuditLog(
      "Create Building",
      "building",
      building.id,
      `Added building: ${building.name} on campus ${building.campusId}`,
      actor,
    );
  }

  writeLocal(KEYS.BUILDINGS, list);
  return building;
}

export async function deleteBuilding(
  id: string,
  actor: { id: string; name: string; role: string },
): Promise<boolean> {
  const list = await getBuildings();
  const bld = list.find((x) => x.id === id);
  if (!bld) return false;

  if (db) {
    try {
      await deleteDoc(doc(db, "buildings", id));
    } catch (err) {
      console.error(err);
    }
  }

  const filtered = list.filter((x) => x.id !== id);
  writeLocal(KEYS.BUILDINGS, filtered);

  await addAuditLog("Delete Building", "building", id, `Deleted building: ${bld.name}`, actor);
  return true;
}

// API: Departments
export async function getDepartments(): Promise<Department[]> {
  return getCollectionData<Department>(KEYS.DEPARTMENTS, SEED_DEPARTMENTS, "departments");
}

export async function saveDepartment(
  dept: Department,
  actor: { id: string; name: string; role: string },
): Promise<Department> {
  if (db) {
    try {
      await setDoc(doc(db, "departments", dept.id), dept);
    } catch (err) {
      console.error(err);
    }
  }

  const list = await getDepartments();
  const index = list.findIndex((x) => x.id === dept.id);
  const isUpdate = index >= 0;

  if (isUpdate) {
    list[index] = dept;
    await addAuditLog(
      "Update Department",
      "department",
      dept.id,
      `Updated department: ${dept.name}`,
      actor,
    );
  } else {
    list.push(dept);
    await addAuditLog(
      "Create Department",
      "department",
      dept.id,
      `Added department: ${dept.name}`,
      actor,
    );
  }

  writeLocal(KEYS.DEPARTMENTS, list);
  return dept;
}

export async function deleteDepartment(
  id: string,
  actor: { id: string; name: string; role: string },
): Promise<boolean> {
  const list = await getDepartments();
  const dept = list.find((x) => x.id === id);
  if (!dept) return false;

  if (db) {
    try {
      await deleteDoc(doc(db, "departments", id));
    } catch (err) {
      console.error(err);
    }
  }

  const filtered = list.filter((x) => x.id !== id);
  writeLocal(KEYS.DEPARTMENTS, filtered);

  await addAuditLog(
    "Delete Department",
    "department",
    id,
    `Deleted department: ${dept.name}`,
    actor,
  );
  return true;
}

// API: Offices
export async function getOffices(): Promise<Office[]> {
  return getCollectionData<Office>(KEYS.OFFICES, SEED_OFFICES, "offices");
}

export async function saveOffice(
  off: Office,
  actor: { id: string; name: string; role: string },
): Promise<Office> {
  if (db) {
    try {
      await setDoc(doc(db, "offices", off.id), off);
    } catch (err) {
      console.error(err);
    }
  }

  const list = await getOffices();
  const index = list.findIndex((x) => x.id === off.id);
  const isUpdate = index >= 0;

  if (isUpdate) {
    list[index] = off;
    await addAuditLog("Update Office", "office", off.id, `Updated office room: ${off.name}`, actor);
  } else {
    list.push(off);
    await addAuditLog(
      "Create Office",
      "office",
      off.id,
      `Added office: ${off.name} in building ${off.buildingId}`,
      actor,
    );
  }

  writeLocal(KEYS.OFFICES, list);
  return off;
}

export async function deleteOffice(
  id: string,
  actor: { id: string; name: string; role: string },
): Promise<boolean> {
  const list = await getOffices();
  const off = list.find((x) => x.id === id);
  if (!off) return false;

  if (db) {
    try {
      await deleteDoc(doc(db, "offices", id));
    } catch (err) {
      console.error(err);
    }
  }

  const filtered = list.filter((x) => x.id !== id);
  writeLocal(KEYS.OFFICES, filtered);

  await addAuditLog("Delete Office", "office", id, `Deleted office room: ${off.name}`, actor);
  return true;
}

// API: Admins
export async function getAdmins(): Promise<InstitutionAdmin[]> {
  return getCollectionData<InstitutionAdmin>(KEYS.ADMINS, SEED_ADMINS, "admins");
}

export async function saveAdmin(
  admin: InstitutionAdmin,
  actor: { id: string; name: string; role: string },
): Promise<InstitutionAdmin> {
  if (db) {
    try {
      await setDoc(doc(db, "admins", admin.id), admin);
    } catch (err) {
      console.error(err);
    }
  }

  const list = await getAdmins();
  const index = list.findIndex((x) => x.id === admin.id);
  const isUpdate = index >= 0;

  if (isUpdate) {
    list[index] = admin;
    await addAuditLog(
      "Update Administrator",
      "admin",
      admin.id,
      `Updated admin rights for: ${admin.userName}`,
      actor,
    );
  } else {
    list.push(admin);
    await addAuditLog(
      "Assign Administrator",
      "admin",
      admin.id,
      `Assigned ${admin.userName} as ${admin.role} for institution ${admin.institutionId}`,
      actor,
    );
  }

  writeLocal(KEYS.ADMINS, list);
  return admin;
}

export async function deleteAdmin(
  id: string,
  actor: { id: string; name: string; role: string },
): Promise<boolean> {
  const list = await getAdmins();
  const admin = list.find((x) => x.id === id);
  if (!admin) return false;

  if (db) {
    try {
      await deleteDoc(doc(db, "admins", id));
    } catch (err) {
      console.error(err);
    }
  }

  const filtered = list.filter((x) => x.id !== id);
  writeLocal(KEYS.ADMINS, filtered);

  await addAuditLog(
    "Revoke Administrator",
    "admin",
    id,
    `Revoked administrator assignment for: ${admin.userName}`,
    actor,
  );
  return true;
}

// API: Audit Logs
export async function getAuditLogs(): Promise<AuditLog[]> {
  return getCollectionData<AuditLog>(KEYS.AUDIT_LOGS, SEED_AUDIT_LOGS, "audit_logs");
}
