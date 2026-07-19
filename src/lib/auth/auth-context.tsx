// Mock enterprise-grade auth for ELYSNIQ.
// Session persists via localStorage. Swap the storage layer for Lovable Cloud
// / Supabase later without touching consumers.

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc, collection, getDocs } from "firebase/firestore";
import { auth, db, hasConfig } from "@/lib/firebase";

export type Role =
  "super_admin" | "institution_admin" | "vendor" | "customer" | "kitchen" | "cashier" | "support";

export type AccountStatus =
  "active" | "pending_verification" | "suspended" | "disabled" | "locked" | "deleted";

export interface Permission {
  key: string;
  label: string;
  group: string;
}

export interface RoleDefinition {
  id: Role;
  name: string;
  description: string;
  dashboardPath: string;
  permissions: string[]; // permission keys or ["*"]
  color: string;
}

export interface AppUser {
  id: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  phone: string;
  role: Role;
  status: AccountStatus;
  institution?: string;
  department?: string;
  office?: string;
  gender?: "male" | "female" | "other" | "prefer_not";
  dob?: string;
  avatarInitials: string;
  createdAt: string;
  lastLoginAt?: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  twoFactorEnabled: boolean;
  language: string;
  timezone: string;
  trustedDevices: number;
}

// ---------- Permission catalogue ----------
export const PERMISSIONS: Permission[] = [
  { key: "users.read", label: "View users", group: "Users" },
  { key: "users.write", label: "Manage users", group: "Users" },
  { key: "roles.manage", label: "Manage roles & permissions", group: "Users" },
  { key: "institutions.manage", label: "Manage institutions", group: "Institutions" },
  { key: "departments.manage", label: "Manage departments", group: "Institutions" },
  { key: "offices.manage", label: "Manage offices", group: "Institutions" },
  { key: "vendors.manage", label: "Manage vendors", group: "Vendors" },
  { key: "cafeterias.manage", label: "Manage cafeterias", group: "Vendors" },
  { key: "menus.manage", label: "Manage menus & categories", group: "Vendors" },
  { key: "orders.view", label: "View orders", group: "Orders" },
  { key: "orders.fulfill", label: "Fulfill orders (kitchen)", group: "Orders" },
  { key: "orders.checkout", label: "Process payments (cashier)", group: "Orders" },
  { key: "payments.view", label: "View payments", group: "Payments" },
  { key: "payments.refund", label: "Process refunds", group: "Payments" },
  { key: "reports.view", label: "View reports & analytics", group: "Reports" },
  { key: "promotions.manage", label: "Manage promotions", group: "Marketing" },
  { key: "ads.manage", label: "Manage advertisements", group: "Marketing" },
  { key: "notifications.manage", label: "Manage notifications", group: "System" },
  { key: "settings.manage", label: "Manage system settings", group: "System" },
  { key: "audit.view", label: "View audit logs", group: "System" },
];

export const ROLE_DEFS: RoleDefinition[] = [
  {
    id: "super_admin",
    name: "Super Administrator",
    description: "Full platform control — users, institutions, settings, audit.",
    dashboardPath: "/admin",
    permissions: ["*"],
    color: "oklch(0.66 0.16 40)",
  },
  {
    id: "institution_admin",
    name: "Institution Administrator",
    description: "Oversees an institution's cafeterias, departments and users.",
    dashboardPath: "/institution",
    permissions: [
      "departments.manage",
      "offices.manage",
      "users.read",
      "users.write",
      "reports.view",
      "notifications.manage",
    ],
    color: "oklch(0.65 0.14 240)",
  },
  {
    id: "vendor",
    name: "Vendor",
    description: "Runs cafeterias, menus, promotions and customer service.",
    dashboardPath: "/vendor",
    permissions: [
      "cafeterias.manage",
      "menus.manage",
      "orders.view",
      "promotions.manage",
      "reports.view",
    ],
    color: "oklch(0.76 0.17 145)",
  },
  {
    id: "customer",
    name: "Customer",
    description: "Orders meals, manages favorites, tracks orders.",
    dashboardPath: "/customer",
    permissions: ["orders.view"],
    color: "oklch(0.72 0.17 130)",
  },
  {
    id: "kitchen",
    name: "Kitchen Staff",
    description: "Prepares and fulfills incoming orders.",
    dashboardPath: "/kitchen",
    permissions: ["orders.view", "orders.fulfill"],
    color: "oklch(0.78 0.15 75)",
  },
  {
    id: "cashier",
    name: "Cashier",
    description: "Confirms payments, receipts and refunds.",
    dashboardPath: "/cashier",
    permissions: ["orders.view", "orders.checkout", "payments.view", "payments.refund"],
    color: "oklch(0.55 0.18 300)",
  },
  {
    id: "support",
    name: "Support Staff",
    description: "Handles customer issues and account resets.",
    dashboardPath: "/admin",
    permissions: ["users.read", "orders.view", "notifications.manage"],
    color: "oklch(0.6 0.02 260)",
  },
];

export function getRoleDef(role: Role): RoleDefinition {
  return ROLE_DEFS.find((r) => r.id === role) ?? ROLE_DEFS[3];
}

export function initials(first: string, last: string) {
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase() || "U";
}

// ---------- Mock user directory ----------
const seedUsers: AppUser[] = [
  {
    id: "u_super",
    firstName: "Ops",
    lastName: "Admin",
    email: "admin@elysniq.co.tz",
    phone: "+255 700 000 001",
    role: "super_admin",
    status: "active",
    institution: "ELYSNIQ HQ",
    avatarInitials: "OA",
    createdAt: "2024-01-12",
    lastLoginAt: "2m ago",
    emailVerified: true,
    phoneVerified: true,
    twoFactorEnabled: true,
    language: "en",
    timezone: "Africa/Dar_es_Salaam",
    trustedDevices: 3,
  },
  {
    id: "u_inst",
    firstName: "Neema",
    lastName: "Kileo",
    email: "neema@udsm.ac.tz",
    phone: "+255 754 100 200",
    role: "institution_admin",
    status: "active",
    institution: "University of Dar es Salaam",
    department: "Student Services",
    avatarInitials: "NK",
    createdAt: "2024-03-04",
    lastLoginAt: "1h ago",
    emailVerified: true,
    phoneVerified: true,
    twoFactorEnabled: false,
    language: "en",
    timezone: "Africa/Dar_es_Salaam",
    trustedDevices: 2,
  },
  {
    id: "u_vendor",
    firstName: "Jengo",
    lastName: "Foods",
    email: "hello@jengofoods.co.tz",
    phone: "+255 763 555 090",
    role: "vendor",
    status: "active",
    institution: "Mlimani Central Cafe",
    avatarInitials: "JF",
    createdAt: "2024-04-18",
    lastLoginAt: "12m ago",
    emailVerified: true,
    phoneVerified: true,
    twoFactorEnabled: false,
    language: "en",
    timezone: "Africa/Dar_es_Salaam",
    trustedDevices: 1,
  },
  {
    id: "u_customer",
    firstName: "Amina",
    lastName: "Juma",
    email: "amina.juma@student.udsm.ac.tz",
    phone: "+255 712 848 900",
    role: "customer",
    status: "active",
    institution: "University of Dar es Salaam",
    department: "College of Engineering",
    avatarInitials: "AJ",
    createdAt: "2024-08-11",
    lastLoginAt: "just now",
    emailVerified: true,
    phoneVerified: true,
    twoFactorEnabled: false,
    language: "en",
    timezone: "Africa/Dar_es_Salaam",
    trustedDevices: 2,
  },
  {
    id: "u_kitchen",
    firstName: "Chef",
    lastName: "Ally",
    email: "chef.ally@mlimani.co.tz",
    phone: "+255 787 221 010",
    role: "kitchen",
    status: "active",
    institution: "Mlimani Central Cafe",
    avatarInitials: "CA",
    createdAt: "2024-06-01",
    lastLoginAt: "5m ago",
    emailVerified: true,
    phoneVerified: false,
    twoFactorEnabled: false,
    language: "en",
    timezone: "Africa/Dar_es_Salaam",
    trustedDevices: 1,
  },
  {
    id: "u_cashier",
    firstName: "Neema",
    lastName: "Paul",
    email: "cashier@mlimani.co.tz",
    phone: "+255 715 998 220",
    role: "cashier",
    status: "active",
    institution: "Mlimani Central Cafe",
    avatarInitials: "NP",
    createdAt: "2024-06-14",
    lastLoginAt: "8m ago",
    emailVerified: true,
    phoneVerified: true,
    twoFactorEnabled: false,
    language: "en",
    timezone: "Africa/Dar_es_Salaam",
    trustedDevices: 1,
  },
  {
    id: "u_support",
    firstName: "Baraka",
    lastName: "Msuya",
    email: "baraka@elysniq.co.tz",
    phone: "+255 719 660 122",
    role: "support",
    status: "pending_verification",
    institution: "ELYSNIQ HQ",
    avatarInitials: "BM",
    createdAt: "2025-01-04",
    emailVerified: false,
    phoneVerified: false,
    twoFactorEnabled: false,
    language: "en",
    timezone: "Africa/Dar_es_Salaam",
    trustedDevices: 0,
  },
];

const STORAGE_KEY = "elysniq.session.v1";
const USERS_KEY = "elysniq.users.v1";

function readJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

export function getUsers(): AppUser[] {
  const stored = readJSON<AppUser[] | null>(USERS_KEY, null);
  if (!stored) {
    writeJSON(USERS_KEY, seedUsers);
    return seedUsers;
  }
  return stored;
}

export function saveUsers(users: AppUser[]) {
  writeJSON(USERS_KEY, users);
}

// ---------- Password rules ----------
export function validatePassword(pw: string) {
  return {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    number: /\d/.test(pw),
    special: /[^A-Za-z0-9]/.test(pw),
  };
}
export function isPasswordStrong(pw: string) {
  const v = validatePassword(pw);
  return v.length && v.upper && v.lower && v.number && v.special;
}

// Seeding function to automatically populate cafeterias, meals on Firestore
async function seedFirestoreIfNeeded() {
  if (!db) return;
  try {
    const cafSnap = await getDocs(collection(db, "cafeterias"));
    if (cafSnap.empty) {
      console.log("Firestore 'cafeterias' is empty. Seeding...");
      // Dynamically import elements to avoid early initialization dependency loops
      const { CAFETERIAS, MEALS } = await import("@/lib/elysniq-data");

      // Seed cafeterias
      for (const caf of CAFETERIAS) {
        await setDoc(doc(db, "cafeterias", caf.id), caf);
        console.log(`Seeded cafeteria: ${caf.name}`);
      }

      // Seed meals
      for (const meal of MEALS) {
        await setDoc(doc(db, "cafeterias", meal.cafeteriaId, "meals", meal.id), meal);
        console.log(`Seeded meal: ${meal.name}`);
      }

      console.log("Firestore seeding completed successfully!");
    } else {
      console.log("Firestore is already seeded.");
    }
  } catch (err) {
    console.warn("Failed to seed Firestore, probably due to permissions or rules:", err);
  }
}

// ---------- Auth context ----------
interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  signIn: (role: Role) => Promise<void>;
  signInAs: (email: string, password?: string) => Promise<AppUser | null>;
  signUp: (
    data: Omit<
      AppUser,
      | "id"
      | "role"
      | "status"
      | "avatarInitials"
      | "createdAt"
      | "emailVerified"
      | "phoneVerified"
      | "twoFactorEnabled"
      | "language"
      | "timezone"
      | "trustedDevices"
    > & { password?: string; role?: Role },
  ) => Promise<AppUser | null>;
  signOut: () => Promise<void>;
  hasPermission: (perm: string) => boolean;
  can: (perms: string[]) => boolean;
  updateUser: (patch: Partial<AppUser>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Synchronize Auth State
  useEffect(() => {
    if (hasConfig && auth && db) {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          try {
            const userDocRef = doc(db, "users", firebaseUser.uid);
            const userDoc = await getDoc(userDocRef);

            if (userDoc.exists()) {
              const data = userDoc.data() as AppUser;
              setUser(data);
            } else {
              // Create profile in Firestore if it doesn't exist
              const seed = seedUsers.find(
                (u) => u.email.toLowerCase() === firebaseUser.email?.toLowerCase(),
              );

              const newUser: AppUser = {
                id: firebaseUser.uid,
                firstName: seed?.firstName || firebaseUser.displayName?.split(" ")[0] || "User",
                lastName: seed?.lastName || firebaseUser.displayName?.split(" ")[1] || "Name",
                email: firebaseUser.email || "",
                phone: seed?.phone || firebaseUser.phoneNumber || "",
                role: seed?.role || "customer",
                status: "active",
                institution: seed?.institution || "",
                department: seed?.department || "",
                office: seed?.office || "",
                avatarInitials:
                  seed?.avatarInitials ||
                  initials(
                    seed?.firstName || firebaseUser.displayName?.split(" ")[0] || "U",
                    seed?.lastName || firebaseUser.displayName?.split(" ")[1] || "N",
                  ),
                createdAt: new Date().toISOString(),
                lastLoginAt: new Date().toISOString(),
                emailVerified: firebaseUser.emailVerified,
                phoneVerified: !!firebaseUser.phoneNumber,
                twoFactorEnabled: false,
                language: "en",
                timezone: "Africa/Dar_es_Salaam",
                trustedDevices: 1,
              };

              await setDoc(userDocRef, newUser);
              setUser(newUser);
            }
          } catch (err) {
            console.error("Error reading/writing user document in Firestore:", err);
            // Fallback to minimal state
            setUser({
              id: firebaseUser.uid,
              firstName: firebaseUser.displayName?.split(" ")[0] || "User",
              lastName: firebaseUser.displayName?.split(" ")[1] || "Name",
              email: firebaseUser.email || "",
              phone: firebaseUser.phoneNumber || "",
              role: "customer",
              status: "active",
              avatarInitials: "U",
              createdAt: new Date().toISOString(),
              emailVerified: firebaseUser.emailVerified,
              phoneVerified: !!firebaseUser.phoneNumber,
              twoFactorEnabled: false,
              language: "en",
              timezone: "Africa/Dar_es_Salaam",
              trustedDevices: 1,
            });
          }
        } else {
          setUser(null);
        }
        setLoading(false);
      });

      return () => unsubscribe();
    } else {
      // Local simulation mode
      setUser(readJSON<AppUser | null>(STORAGE_KEY, null));
      setLoading(false);
    }
  }, []);

  // Run database seeding if super admin is logged in
  useEffect(() => {
    if (user && user.role === "super_admin" && hasConfig && db) {
      seedFirestoreIfNeeded();
    }
  }, [user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      signIn: async (role) => {
        const u = getUsers().find((x) => x.role === role) ?? getUsers()[0];
        if (hasConfig && auth && db) {
          await value.signInAs(u.email, "Password123!");
        } else {
          const withLogin = { ...u, lastLoginAt: "just now" };
          writeJSON(STORAGE_KEY, withLogin);
          setUser(withLogin);
        }
      },
      signInAs: async (email, password = "Password123!") => {
        if (hasConfig && auth && db) {
          try {
            const credential = await signInWithEmailAndPassword(auth, email, password);
            const userDoc = await getDoc(doc(db, "users", credential.user.uid));
            if (userDoc.exists()) {
              return userDoc.data() as AppUser;
            }
            return null;
          } catch (err: unknown) {
            const fbError = err as { code?: string; message?: string };
            // If user doesn't exist in Firebase Auth but is a seedUser, auto-register them
            const seed = getUsers().find((x) => x.email.toLowerCase() === email.toLowerCase());
            if (
              seed &&
              (fbError.code === "auth/user-not-found" ||
                fbError.code === "auth/invalid-credential" ||
                fbError.code === "auth/wrong-password")
            ) {
              console.log(`Auto-registering seed user ${email} in Firebase Auth...`);
              try {
                const credential = await createUserWithEmailAndPassword(auth, email, password);
                const newUser: AppUser = {
                  ...seed,
                  id: credential.user.uid,
                  createdAt: new Date().toISOString(),
                  lastLoginAt: new Date().toISOString(),
                };
                await setDoc(doc(db, "users", credential.user.uid), newUser);
                return newUser;
              } catch (regErr) {
                console.error("Auto-registration failed:", regErr);
                throw regErr;
              }
            }
            throw err;
          }
        } else {
          const u = getUsers().find((x) => x.email.toLowerCase() === email.toLowerCase());
          if (!u) return null;
          const withLogin = { ...u, lastLoginAt: "just now" };
          writeJSON(STORAGE_KEY, withLogin);
          setUser(withLogin);
          return withLogin;
        }
      },
      signUp: async (data) => {
        if (hasConfig && auth && db) {
          try {
            const password = data.password || "Password123!";
            const credential = await createUserWithEmailAndPassword(auth, data.email, password);
            const newUser: AppUser = {
              id: credential.user.uid,
              firstName: data.firstName,
              lastName: data.lastName,
              email: data.email,
              phone: data.phone || "",
              role: data.role || "customer",
              status: "active",
              institution: data.institution || "",
              department: data.department || "",
              office: data.office || "",
              avatarInitials: initials(data.firstName, data.lastName),
              createdAt: new Date().toISOString(),
              lastLoginAt: new Date().toISOString(),
              emailVerified: false,
              phoneVerified: false,
              twoFactorEnabled: false,
              language: "en",
              timezone: "Africa/Dar_es_Salaam",
              trustedDevices: 1,
            };
            await setDoc(doc(db, "users", credential.user.uid), newUser);
            return newUser;
          } catch (err) {
            console.error("Registration error:", err);
            throw err;
          }
        } else {
          const nextUser: AppUser = {
            id: `u_${Date.now()}`,
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            phone: data.phone || "",
            role: data.role || "customer",
            status: "active",
            institution: data.institution || "",
            department: data.department || "",
            office: data.office || "",
            avatarInitials: initials(data.firstName, data.lastName),
            createdAt: new Date().toISOString(),
            lastLoginAt: "just now",
            emailVerified: false,
            phoneVerified: false,
            twoFactorEnabled: false,
            language: "en",
            timezone: "Africa/Dar_es_Salaam",
            trustedDevices: 1,
          };
          const users = getUsers();
          const updated = [...users, nextUser];
          saveUsers(updated);
          writeJSON(STORAGE_KEY, nextUser);
          setUser(nextUser);
          return nextUser;
        }
      },
      signOut: async () => {
        if (hasConfig && auth) {
          await firebaseSignOut(auth);
        } else {
          if (typeof window !== "undefined") localStorage.removeItem(STORAGE_KEY);
          setUser(null);
        }
      },
      hasPermission: (perm) => {
        if (!user) return false;
        const def = getRoleDef(user.role);
        return def.permissions.includes("*") || def.permissions.includes(perm);
      },
      can: (perms) => {
        if (!user) return false;
        const def = getRoleDef(user.role);
        if (def.permissions.includes("*")) return true;
        return perms.every((p) => def.permissions.includes(p));
      },
      updateUser: async (patch) => {
        if (!user) return;
        const next = { ...user, ...patch };
        if (hasConfig && db) {
          try {
            await updateDoc(doc(db, "users", user.id), patch);
          } catch (err) {
            console.error("Error updating user in Firestore:", err);
            await setDoc(doc(db, "users", user.id), patch, { merge: true });
          }
        } else {
          writeJSON(STORAGE_KEY, next);
          const users = getUsers().map((u) => (u.id === next.id ? next : u));
          saveUsers(users);
        }
        setUser(next);
      },
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

// ---------- Audit log (mock) ----------
export interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  target?: string;
  ip: string;
  device: string;
  at: string;
  severity: "info" | "warning" | "critical";
}

export const AUDIT_LOG: AuditEntry[] = [
  {
    id: "a1",
    actor: "Ops Admin",
    action: "role.assigned",
    target: "Amina Juma → Customer",
    ip: "41.86.12.4",
    device: "Chrome · macOS",
    at: "2 min ago",
    severity: "info",
  },
  {
    id: "a2",
    actor: "Ops Admin",
    action: "login.success",
    ip: "41.86.12.4",
    device: "Chrome · macOS",
    at: "5 min ago",
    severity: "info",
  },
  {
    id: "a3",
    actor: "unknown",
    action: "login.failed",
    target: "admin@elysniq.co.tz",
    ip: "196.44.99.10",
    device: "Firefox · Windows",
    at: "12 min ago",
    severity: "warning",
  },
  {
    id: "a4",
    actor: "Neema Kileo",
    action: "password.changed",
    ip: "41.86.32.55",
    device: "Safari · iOS",
    at: "1 h ago",
    severity: "info",
  },
  {
    id: "a5",
    actor: "unknown",
    action: "account.locked",
    target: "vendor+2@jengo.co.tz",
    ip: "102.221.11.9",
    device: "Chrome · Android",
    at: "3 h ago",
    severity: "critical",
  },
  {
    id: "a6",
    actor: "Baraka Msuya",
    action: "profile.updated",
    ip: "41.86.20.19",
    device: "Chrome · macOS",
    at: "yesterday",
    severity: "info",
  },
];
