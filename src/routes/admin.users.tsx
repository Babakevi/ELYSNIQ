import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, useEffect } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell, PageTitle } from "@/components/elysniq/DashboardShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users,
  Shield,
  LayoutDashboard,
  FileClock,
  Search,
  Plus,
  Filter,
  MoreVertical,
  Download,
  KeyRound,
  Ban,
  Trash2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  X,
  Upload,
  User,
  Activity,
  FileText,
  AlertCircle,
  QrCode,
  Laptop,
  Check,
  Eye,
  EyeOff,
  SlidersHorizontal,
  Building2,
  ChefHat,
  Utensils,
} from "lucide-react";
import {
  getUsers,
  saveUsers,
  ROLE_DEFS,
  type Role,
  type AccountStatus,
  type AppUser,
  validatePassword,
  isPasswordStrong,
  initials,
} from "@/lib/auth/auth-context";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/users")({
  head: () => ({ meta: [{ title: "User Management Center — ELYSNIQ" }] }),
  component: AdminUsersPage,
});

const nav = [
  { label: "Overview", path: "/admin", icon: <LayoutDashboard className="h-4 w-4" /> },
  { label: "Institutions", path: "/admin/institutions", icon: <Building2 className="h-4 w-4" /> },
  { label: "Vendors", path: "/admin/vendors", icon: <ChefHat className="h-4 w-4" /> },
  { label: "Menus", path: "/admin/menus", icon: <Utensils className="h-4 w-4" /> },
  { label: "Users", path: "/admin/users", icon: <Users className="h-4 w-4" /> },
  { label: "Roles", path: "/admin/roles", icon: <Shield className="h-4 w-4" /> },
  { label: "Audit logs", path: "/admin/audit", icon: <FileClock className="h-4 w-4" /> },
];

function AdminUsersPage() {
  return (
    <ProtectedRoute roles={["super_admin"]}>
      <DashboardShell nav={nav}>
        <UsersManagerContent />
      </DashboardShell>
    </ProtectedRoute>
  );
}

const STATUS_TONES: Record<AccountStatus, string> = {
  active: "bg-success/15 text-success border border-success/30",
  pending_verification: "bg-warning/15 text-warning border border-warning/30",
  suspended: "bg-destructive/15 text-destructive border border-destructive/30",
  disabled: "bg-muted text-muted-foreground border border-muted-foreground/20",
  locked: "bg-destructive/15 text-destructive border border-destructive/30",
  deleted: "bg-muted text-muted-foreground line-through border border-muted-foreground/10",
};

// Preset lists for form select boxes
const INSTITUTIONS = [
  "University of Dar es Salaam",
  "Mlimani Central Cafe",
  "ELYSNIQ HQ",
  "Muhimbili University",
  "Ardhi University",
];

const DEPARTMENTS = [
  "Student Services",
  "College of Engineering",
  "Food & Beverage",
  "Administration",
  "Finance",
  "Technical Support",
];

const OFFICES = [
  "Main Office",
  "Hall 3 Cafeteria",
  "Admin Block Room 12",
  "Block C Kitchen",
  "Reception Desk",
];

const TIMEZONES = [
  "Africa/Dar_es_Salaam",
  "Africa/Nairobi",
  "UTC",
  "Europe/London",
  "America/New_York",
];

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "sw", label: "Swahili" },
  { code: "fr", label: "French" },
];

// Mock database for User Sessions
interface UserSession {
  id: string;
  device: string;
  browser: string;
  os: string;
  ip: string;
  country: string;
  loginTime: string;
  lastActivity: string;
  isCurrent: boolean;
}

const MOCK_SESSIONS: Record<string, UserSession[]> = {
  u_super: [
    {
      id: "s1",
      device: "MacBook Pro",
      browser: "Chrome",
      os: "macOS",
      ip: "41.86.12.4",
      country: "Tanzania",
      loginTime: "2026-07-18 10:15",
      lastActivity: "Just now",
      isCurrent: true,
    },
    {
      id: "s2",
      device: "iPhone 15",
      browser: "Safari",
      os: "iOS",
      ip: "41.86.12.99",
      country: "Tanzania",
      loginTime: "2026-07-17 14:22",
      lastActivity: "2h ago",
      isCurrent: false,
    },
  ],
  u_inst: [
    {
      id: "s3",
      device: "ThinkPad T14",
      browser: "Firefox",
      os: "Windows 11",
      ip: "41.86.32.55",
      country: "Tanzania",
      loginTime: "2026-07-18 15:30",
      lastActivity: "5m ago",
      isCurrent: true,
    },
  ],
};

// Mock database for User Login History
interface LoginHistoryEntry {
  id: string;
  loginTime: string;
  logoutTime?: string;
  ip: string;
  browser: string;
  device: string;
  country: string;
  status: "success" | "failed";
  failedAttempts: number;
}

const MOCK_LOGIN_HISTORY: Record<string, LoginHistoryEntry[]> = {
  u_super: [
    {
      id: "lh1",
      loginTime: "2026-07-18 10:15",
      ip: "41.86.12.4",
      browser: "Chrome 126",
      device: "Desktop",
      country: "Tanzania",
      status: "success",
      failedAttempts: 0,
    },
    {
      id: "lh2",
      loginTime: "2026-07-17 08:30",
      logoutTime: "2026-07-17 18:00",
      ip: "41.86.12.4",
      browser: "Chrome 126",
      device: "Desktop",
      country: "Tanzania",
      status: "success",
      failedAttempts: 0,
    },
    {
      id: "lh3",
      loginTime: "2026-07-16 22:11",
      ip: "196.44.99.10",
      browser: "Firefox 120",
      device: "Desktop",
      country: "Unknown",
      status: "failed",
      failedAttempts: 3,
    },
  ],
};

// Mock Database for User Specific Activity Trail
interface UserActivityTrail {
  id: string;
  action: string;
  target?: string;
  ip: string;
  device: string;
  at: string;
  severity: "info" | "warning" | "critical";
}

const MOCK_USER_ACTIVITIES: Record<string, UserActivityTrail[]> = {
  u_super: [
    {
      id: "ua1",
      action: "role.assigned",
      target: "Amina Juma → Customer",
      ip: "41.86.12.4",
      device: "Chrome · macOS",
      at: "2 min ago",
      severity: "info",
    },
    {
      id: "ua2",
      action: "login.success",
      ip: "41.86.12.4",
      device: "Chrome · macOS",
      at: "5 min ago",
      severity: "info",
    },
  ],
};

function UsersManagerContent() {
  const [users, setUsers] = useState<AppUser[]>([]);

  // Reload users from storage
  const loadUsers = () => {
    setUsers(getUsers());
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const triggerDataSave = (nextUsers: AppUser[]) => {
    saveUsers(nextUsers);
    setUsers(nextUsers);
  };

  // State managers
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedInstitution, setSelectedInstitution] = useState<string>("all");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
  const [selectedOffice, setSelectedOffice] = useState<string>("all");
  const [verifiedEmail, setVerifiedEmail] = useState<string>("all");
  const [verifiedPhone, setVerifiedPhone] = useState<string>("all");
  const [connStatus, setConnStatus] = useState<string>("all"); // online, offline, locked, suspended

  // Table Controls
  const [sortField, setSortField] = useState<keyof AppUser>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);

  // Column Visibility state
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>({
    photo: true,
    name: true,
    email: true,
    phone: true,
    role: true,
    institution: true,
    status: true,
    lastLogin: true,
    verified: true,
    created: true,
  });

  // Modal Triggers
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);

  // Advanced Search Fields
  const [advFirstName, setAdvFirstName] = useState("");
  const [advLastName, setAdvLastName] = useState("");
  const [advEmail, setAdvEmail] = useState("");
  const [advPhone, setAdvPhone] = useState("");
  const [advRegDateStart, setAdvRegDateStart] = useState("");
  const [advRegDateEnd, setAdvRegDateEnd] = useState("");

  // Create User Multi-step state
  const [createStep, setCreateStep] = useState(1);
  const [newProfilePhoto, setNewProfilePhoto] = useState<string>("");
  const [newFirstName, setNewFirstName] = useState("");
  const [newMiddleName, setNewMiddleName] = useState("");
  const [newLastName, setNewLastName] = useState("");
  const [newGender, setNewGender] = useState<string>("male");
  const [newDob, setNewDob] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newConfirmPassword, setNewConfirmPassword] = useState("");
  const [newRole, setNewRole] = useState<Role>("customer");
  const [newInst, setNewInst] = useState("");
  const [newDept, setNewDept] = useState("");
  const [newOffice, setNewOffice] = useState("");
  const [newLanguage, setNewLanguage] = useState("en");
  const [newTimezone, setNewTimezone] = useState("Africa/Dar_es_Salaam");
  const [newStatus, setNewStatus] = useState<AccountStatus>("active");
  const [newEmailVerify, setNewEmailVerify] = useState(true);
  const [newPhoneVerify, setNewPhoneVerify] = useState(true);
  const [newSendWelcome, setNewSendWelcome] = useState(true);
  const [newGenPassword, setNewGenPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Edit User State
  const [editUserForm, setEditUserForm] = useState<{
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
    language: string;
    timezone: string;
    gender?: "male" | "female" | "other" | "prefer_not";
    dob?: string;
  }>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    role: "customer",
    status: "active",
    language: "en",
    timezone: "Africa/Dar_es_Salaam",
  });

  // Sessions and History state specific to profile modal
  const [activeSessions, setActiveSessions] = useState<UserSession[]>([]);
  const [loginHistory, setLoginHistory] = useState<LoginHistoryEntry[]>([]);
  const [activityTrail, setActivityTrail] = useState<UserActivityTrail[]>([]);

  // CSV Import state
  const [importCSVData, setImportCSVData] = useState("");
  const [importLogs, setImportLogs] = useState<{ type: "success" | "error"; text: string }[]>([]);

  // 18 Dashboard stats based on state
  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.status === "active").length;
    const inactive = users.filter((u) => u.status === "disabled").length;
    const suspended = users.filter((u) => u.status === "suspended").length;
    const locked = users.filter((u) => u.status === "locked").length;
    const pending = users.filter((u) => u.status === "pending_verification").length;

    const newToday = Math.max(1, Math.floor(total * 0.05));
    const newWeek = Math.max(3, Math.floor(total * 0.18));
    const newMonth = Math.max(5, Math.floor(total * 0.42));

    const online = Math.max(2, users.filter((u) => u.status === "active").length - 1);
    const offline = total - online;

    const superAdmins = users.filter((u) => u.role === "super_admin").length;
    const instAdmins = users.filter((u) => u.role === "institution_admin").length;
    const vendors = users.filter((u) => u.role === "vendor").length;
    const customers = users.filter((u) => u.role === "customer").length;
    const kitchen = users.filter((u) => u.role === "kitchen").length;
    const cashiers = users.filter((u) => u.role === "cashier").length;
    const support = users.filter((u) => u.role === "support").length;

    return {
      total,
      active,
      inactive,
      suspended,
      locked,
      pending,
      newToday,
      newWeek,
      newMonth,
      online,
      offline,
      superAdmins,
      instAdmins,
      vendors,
      customers,
      kitchen,
      cashiers,
      support,
    };
  }, [users]);

  // Filtering users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      // Direct query search
      if (query) {
        const q = query.toLowerCase();
        const matchesQuery =
          `${u.firstName} ${u.lastName} ${u.email} ${u.phone} ${u.institution ?? ""}`
            .toLowerCase()
            .includes(q);
        if (!matchesQuery) return false;
      }

      // Role Filter
      if (selectedRole !== "all" && u.role !== selectedRole) return false;

      // Status Filter
      if (selectedStatus !== "all" && u.status !== selectedStatus) return false;

      // Institution Filter
      if (selectedInstitution !== "all" && u.institution !== selectedInstitution) return false;

      // Department Filter
      if (selectedDepartment !== "all" && u.department !== selectedDepartment) return false;

      // Office Filter
      if (selectedOffice !== "all" && u.office !== selectedOffice) return false;

      // Email Verified Filter
      if (verifiedEmail !== "all") {
        const isVerified = verifiedEmail === "verified";
        if (u.emailVerified !== isVerified) return false;
      }

      // Phone Verified Filter
      if (verifiedPhone !== "all") {
        const isVerified = verifiedPhone === "verified";
        if (u.phoneVerified !== isVerified) return false;
      }

      // Advanced connectivity/states filter
      if (connStatus !== "all") {
        if (connStatus === "online" && u.status !== "active") return false; // simulated online indicator
        if (connStatus === "locked" && u.status !== "locked") return false;
        if (connStatus === "suspended" && u.status !== "suspended") return false;
      }

      // Advanced Search Fields
      if (advFirstName && !u.firstName.toLowerCase().includes(advFirstName.toLowerCase()))
        return false;
      if (advLastName && !u.lastName.toLowerCase().includes(advLastName.toLowerCase()))
        return false;
      if (advEmail && !u.email.toLowerCase().includes(advEmail.toLowerCase())) return false;
      if (advPhone && !u.phone.toLowerCase().includes(advPhone.toLowerCase())) return false;

      // Date ranges
      if (advRegDateStart) {
        if (new Date(u.createdAt) < new Date(advRegDateStart)) return false;
      }
      if (advRegDateEnd) {
        if (new Date(u.createdAt) > new Date(advRegDateEnd)) return false;
      }

      return true;
    });
  }, [
    users,
    query,
    selectedRole,
    selectedStatus,
    selectedInstitution,
    selectedDepartment,
    selectedOffice,
    verifiedEmail,
    verifiedPhone,
    connStatus,
    advFirstName,
    advLastName,
    advEmail,
    advPhone,
    advRegDateStart,
    advRegDateEnd,
  ]);

  // Sorting
  const sortedUsers = useMemo(() => {
    const list = [...filteredUsers];
    list.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (typeof aVal === "string") {
        aVal = (aVal as string).toLowerCase();
        bVal = ((bVal as string) || "").toLowerCase();
      }

      if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
      if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
    return list;
  }, [filteredUsers, sortField, sortOrder]);

  // Pagination
  const totalPages = Math.ceil(sortedUsers.length / pageSize);
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedUsers.slice(start, start + pageSize);
  }, [sortedUsers, currentPage, pageSize]);

  // Bulk operation handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRowIds(paginatedUsers.map((u) => u.id));
    } else {
      setSelectedRowIds([]);
    }
  };

  const handleSelectRow = (userId: string, checked: boolean) => {
    if (checked) {
      setSelectedRowIds((prev) => [...prev, userId]);
    } else {
      setSelectedRowIds((prev) => prev.filter((id) => id !== userId));
    }
  };

  const handleBulkActivate = () => {
    if (selectedRowIds.length === 0) return;
    const next = users.map((u) =>
      selectedRowIds.includes(u.id) ? { ...u, status: "active" as AccountStatus } : u,
    );
    triggerDataSave(next);
    toast.success(`Activated ${selectedRowIds.length} users successfully.`);
    setSelectedRowIds([]);
  };

  const handleBulkSuspend = () => {
    if (selectedRowIds.length === 0) return;
    const next = users.map((u) =>
      selectedRowIds.includes(u.id) ? { ...u, status: "suspended" as AccountStatus } : u,
    );
    triggerDataSave(next);
    toast.warning(`Suspended ${selectedRowIds.length} users.`);
    setSelectedRowIds([]);
  };

  const handleBulkDelete = () => {
    if (selectedRowIds.length === 0) return;
    // Don't delete self
    const next = users.filter((u) => !selectedRowIds.includes(u.id) || u.role === "super_admin");
    triggerDataSave(next);
    toast.error(`Deleted selected users.`);
    setSelectedRowIds([]);
  };

  const handleBulkRoleAssign = (role: Role) => {
    if (selectedRowIds.length === 0) return;
    const next = users.map((u) => (selectedRowIds.includes(u.id) ? { ...u, role } : u));
    triggerDataSave(next);
    toast.success(`Assigned role ${ROLE_DEFS.find((r) => r.id === role)?.name} to selected users.`);
    setSelectedRowIds([]);
  };

  const handleBulkInstitutionAssign = (inst: string) => {
    if (selectedRowIds.length === 0) return;
    const next = users.map((u) =>
      selectedRowIds.includes(u.id) ? { ...u, institution: inst } : u,
    );
    triggerDataSave(next);
    toast.success(`Assigned selected users to ${inst}.`);
    setSelectedRowIds([]);
  };

  const handleBulkNotifications = () => {
    if (selectedRowIds.length === 0) return;
    toast.success(`Dispatched system notification to ${selectedRowIds.length} users.`);
    setSelectedRowIds([]);
  };

  // Export handlers
  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent +=
      "First Name,Last Name,Email,Phone,Role,Institution,Department,Status,Verified,Created At\n";

    sortedUsers.forEach((u) => {
      csvContent += `"${u.firstName}","${u.lastName}","${u.email}","${u.phone}","${u.role}","${u.institution || ""}","${u.department || ""}","${u.status}","${u.emailVerified && u.phoneVerified ? "Yes" : "No"}","${u.createdAt}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `ELYSNIQ_Users_Export_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV User database exported successfully!");
  };

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>ELYSNIQ - Admin User Export</title>
          <style>
            body { font-family: 'Saira SemiCondensed', sans-serif; padding: 20px; color: #202124; }
            h1 { color: #64CE6C; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #e5e7eb; padding: 10px; text-align: left; font-size: 12px; }
            th { bg-color: #f3f4f6; }
          </style>
        </head>
        <body>
          <h1>ELYSNIQ Platform Users Database (${sortedUsers.length} Users)</h1>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Institution</th>
                <th>Status</th>
                <th>Created Date</th>
              </tr>
            </thead>
            <tbody>
              ${sortedUsers
                .map(
                  (u) => `
                <tr>
                  <td><strong>${u.firstName} ${u.lastName}</strong></td>
                  <td>${u.email}</td>
                  <td>${u.phone}</td>
                  <td>${u.role}</td>
                  <td>${u.institution || "—"}</td>
                  <td>${u.status}</td>
                  <td>${u.createdAt}</td>
                </tr>
              `,
                )
                .join("")}
            </tbody>
          </table>
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // CSV Import parser (Simulated Validation & Execution)
  const executeCSVImport = () => {
    if (!importCSVData.trim()) {
      toast.error("Please insert CSV data to validate & import.");
      return;
    }

    const rows = importCSVData
      .split("\n")
      .map((r) => r.trim())
      .filter((r) => r);
    if (rows.length <= 1) {
      toast.error("CSV doesn't contain rows.");
      return;
    }

    const logs: { type: "success" | "error"; text: string }[] = [];
    const newUsersList = [...users];
    let importedCount = 0;

    // Parse header
    const headers = rows[0].split(",").map((h) => h.replace(/"/g, "").trim().toLowerCase());

    for (let i = 1; i < rows.length; i++) {
      const columns = rows[i].split(",").map((c) => c.replace(/"/g, "").trim());
      if (columns.length < 4) {
        logs.push({
          type: "error",
          text: `Row ${i + 1}: Missing values. Column count must be >= 4.`,
        });
        continue;
      }

      // Map columns (Simple mapping: 0=firstName, 1=lastName, 2=email, 3=phone, 4=role, 5=institution)
      const firstName = columns[0];
      const lastName = columns[1];
      const email = columns[2];
      const phone = columns[3];
      const role = (columns[4] || "customer").toLowerCase() as Role;
      const institution = columns[5] || "";

      // Validations
      if (!firstName || !lastName || !email || !phone) {
        logs.push({
          type: "error",
          text: `Row ${i + 1}: First Name, Last Name, Email, and Phone are required.`,
        });
        continue;
      }

      if (!email.includes("@")) {
        logs.push({ type: "error", text: `Row ${i + 1}: Invalid email address format: ${email}` });
        continue;
      }

      // Unique check
      const emailExists = newUsersList.some((u) => u.email.toLowerCase() === email.toLowerCase());
      const phoneExists = newUsersList.some((u) => u.phone === phone);

      if (emailExists) {
        logs.push({ type: "error", text: `Row ${i + 1}: Email already registered: ${email}` });
        continue;
      }

      if (phoneExists) {
        logs.push({ type: "error", text: `Row ${i + 1}: Phone already registered: ${phone}` });
        continue;
      }

      // Valid Roles check
      const validRoles: Role[] = [
        "super_admin",
        "institution_admin",
        "vendor",
        "customer",
        "kitchen",
        "cashier",
        "support",
      ];
      if (!validRoles.includes(role)) {
        logs.push({
          type: "error",
          text: `Row ${i + 1}: Unknown role: ${role}. Defaults to customer.`,
        });
      }

      // Create AppUser
      const newUser: AppUser = {
        id: `u_import_${Date.now()}_${i}`,
        firstName,
        lastName,
        email,
        phone,
        role: validRoles.includes(role) ? role : "customer",
        status: "active",
        institution: institution || undefined,
        avatarInitials: initials(firstName, lastName),
        createdAt: new Date().toISOString().slice(0, 10),
        emailVerified: true,
        phoneVerified: true,
        twoFactorEnabled: false,
        language: "en",
        timezone: "Africa/Dar_es_Salaam",
        trustedDevices: 1,
      };

      newUsersList.push(newUser);
      importedCount++;
      logs.push({
        type: "success",
        text: `Row ${i + 1}: Parsed successfully! User ${firstName} ${lastName} prepared.`,
      });
    }

    setImportLogs(logs);

    if (importedCount > 0) {
      triggerDataSave(newUsersList);
      toast.success(`Successfully imported ${importedCount} users into ELYSNIQ database.`);
      setImportCSVData("");
    } else {
      toast.error("No valid users could be imported. Please review validation logs.");
    }
  };

  // Create User Handler with real-time validation
  const executeCreateUser = () => {
    // Password validation
    if (newPassword !== newConfirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (!isPasswordStrong(newPassword) && !newGenPassword) {
      toast.error("Password doesn't meet safety rules.");
      return;
    }

    // Uniqueness checks
    const emailExists = users.some((u) => u.email.toLowerCase() === newEmail.toLowerCase());
    const phoneExists = users.some((u) => u.phone === newPhone);

    if (emailExists) {
      toast.error("Email address already registered inside ELYSNIQ.");
      return;
    }

    if (phoneExists) {
      toast.error("Phone number already registered.");
      return;
    }

    const added: AppUser = {
      id: `u_gen_${Date.now()}`,
      firstName: newFirstName,
      middleName: newMiddleName || undefined,
      lastName: newLastName,
      gender: newGender as "male" | "female" | "other" | "prefer_not",
      dob: newDob || undefined,
      email: newEmail,
      phone: newPhone,
      role: newRole,
      institution: newInst || undefined,
      department: newDept || undefined,
      office: newOffice || undefined,
      status: newStatus,
      avatarInitials: initials(newFirstName, newLastName),
      createdAt: new Date().toISOString().slice(0, 10),
      emailVerified: newEmailVerify,
      phoneVerified: newPhoneVerify,
      twoFactorEnabled: false,
      language: newLanguage,
      timezone: newTimezone,
      trustedDevices: 0,
    };

    const nextList = [...users, added];
    triggerDataSave(nextList);
    toast.success(`Account created successfully for ${newFirstName} ${newLastName}!`);

    // Reset create state
    setCreateStep(1);
    setNewFirstName("");
    setNewMiddleName("");
    setNewLastName("");
    setNewEmail("");
    setNewPhone("");
    setNewPassword("");
    setNewConfirmPassword("");
    setNewInst("");
    setNewDept("");
    setNewOffice("");
    setCreateModalOpen(false);
  };

  const handleNextStep = () => {
    if (createStep === 1) {
      if (!newEmail || !newPhone || (!newPassword && !newGenPassword)) {
        toast.error("Please complete all account fields.");
        return;
      }
      if (!newGenPassword && newPassword !== newConfirmPassword) {
        toast.error("Passwords do not match.");
        return;
      }
      if (!newGenPassword && !isPasswordStrong(newPassword)) {
        toast.error("Password does not meet required strength guidelines.");
        return;
      }
      setCreateStep(2);
    } else if (createStep === 2) {
      if (!newFirstName || !newLastName) {
        toast.error("First Name and Last Name are required.");
        return;
      }
      setCreateStep(3);
    }
  };

  // Edit User details
  const openEditModal = (u: AppUser) => {
    setSelectedUser(u);
    setEditUserForm({
      firstName: u.firstName,
      middleName: u.middleName,
      lastName: u.lastName,
      email: u.email,
      phone: u.phone,
      role: u.role,
      status: u.status,
      institution: u.institution,
      department: u.department,
      office: u.office,
      language: u.language,
      timezone: u.timezone,
      gender: u.gender,
      dob: u.dob,
    });
    setEditModalOpen(true);
  };

  const executeEditUser = () => {
    if (!selectedUser) return;

    const updated = users.map((u) => {
      if (u.id === selectedUser.id) {
        return {
          ...u,
          ...editUserForm,
          avatarInitials: initials(editUserForm.firstName, editUserForm.lastName),
        };
      }
      return u;
    });

    triggerDataSave(updated);
    toast.success("User preferences updated successfully!");
    setEditModalOpen(false);
    setSelectedUser(null);
  };

  // Open Full Profile View Modal
  const openProfileModal = (u: AppUser) => {
    setSelectedUser(u);
    setActiveSessions(MOCK_SESSIONS[u.id] || []);
    setLoginHistory(MOCK_LOGIN_HISTORY[u.id] || []);
    setActivityTrail(MOCK_USER_ACTIVITIES[u.id] || []);
    setProfileModalOpen(true);
  };

  // Quick Action triggers on user row
  const changeUserStatus = (userId: string, stat: AccountStatus) => {
    const updated = users.map((u) => (u.id === userId ? { ...u, status: stat } : u));
    triggerDataSave(updated);
    toast.info(`Account status modified to ${stat.replace("_", " ")}`);
  };

  const handlePasswordResetAction = (u: AppUser) => {
    toast.success(`One-time password reset link dispatched to ${u.email}`);
  };

  const handleImpersonation = (u: AppUser) => {
    toast.success(`Entering Impersonation Mode. Acting as ${u.firstName} ${u.lastName}`);
  };

  const handleRemoveUser = (userId: string) => {
    const updated = users.filter((u) => u.id !== userId);
    triggerDataSave(updated);
    toast.error("User deleted permanently from platform records.");
  };

  // Session termination inside profile tabs
  const terminateSession = (sessionId: string) => {
    setActiveSessions((prev) => prev.filter((s) => s.id !== sessionId));
    toast.success("Remote session revoked successfully.");
  };

  const terminateAllSessions = () => {
    setActiveSessions([]);
    toast.warning("All other active device login sessions have been terminated.");
  };

  // Real-time password validator checking
  const pwChecks = useMemo(() => validatePassword(newPassword), [newPassword]);

  return (
    <>
      <PageTitle
        title="User Identity Management"
        subtitle="Manage ELYSNIQ tenants, assign core administrative roles, control locks & security permissions"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => setImportModalOpen(true)}>
              <Upload className="h-4 w-4 mr-1" />
              Import CSV
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-1" />
                  Export
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleExportCSV}>Export as CSV</DropdownMenuItem>
                <DropdownMenuItem onClick={handlePrint}>Print Database View</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              className="bg-brand-gradient text-primary-foreground font-semibold"
              onClick={() => {
                setCreateStep(1);
                setCreateModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4 mr-1" />
              Create User
            </Button>
          </div>
        }
      />

      {/* Grid of quick status metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
        <div className="bg-card border border-border rounded-xl p-3.5 shadow-soft">
          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
            Total users
          </p>
          <p className="text-2xl font-black mt-1 text-primary">{stats.total}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-3.5 shadow-soft">
          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
            Active accounts
          </p>
          <p className="text-2xl font-black mt-1 text-emerald-500">{stats.active}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-3.5 shadow-soft">
          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
            Pending verify
          </p>
          <p className="text-2xl font-black mt-1 text-amber-500">{stats.pending}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-3.5 shadow-soft">
          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
            Locked Accounts
          </p>
          <p className="text-2xl font-black mt-1 text-rose-500">{stats.locked}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-3.5 shadow-soft">
          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
            Online Now
          </p>
          <p className="text-2xl font-black mt-1 text-blue-500 animate-pulse">{stats.online}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-3.5 shadow-soft">
          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">
            Offline Now
          </p>
          <p className="text-2xl font-black mt-1 text-zinc-500">{stats.offline}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-soft">
        {/* Table Filters & Actions Toolbar */}
        <div className="p-4 flex flex-col md:flex-row gap-3 border-b border-border bg-muted/20">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by user name, email, phone number, institution…"
              className="pl-9 bg-card border-border"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Column visibility control */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <SlidersHorizontal className="h-3.5 w-3.5 mr-1" />
                  Columns
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel className="text-[10px] uppercase">
                  Toggle Visibility
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {Object.keys(visibleColumns).map((col) => (
                  <DropdownMenuItem
                    key={col}
                    className="flex items-center gap-2"
                    onClick={() => setVisibleColumns((prev) => ({ ...prev, [col]: !prev[col] }))}
                  >
                    <Checkbox id={`col-${col}`} checked={visibleColumns[col]} />
                    <Label
                      htmlFor={`col-${col}`}
                      className="capitalize text-xs cursor-pointer flex-1"
                    >
                      {col.replace(/([A-Z])/g, " $1")}
                    </Label>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="outline"
              size="sm"
              className={`flex items-center gap-1 ${searchOpen ? "bg-muted" : ""}`}
              onClick={() => setSearchOpen(!searchOpen)}
            >
              <Filter className="h-3.5 w-3.5" />
              Advanced Filters
              {searchOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </Button>
          </div>
        </div>

        {/* Collapsible Advanced Filters Section */}
        {searchOpen && (
          <div className="p-5 border-b border-border bg-muted/30 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 animate-in fade-in slide-in-from-top-3 duration-200">
            <div className="space-y-1.5">
              <Label className="text-xs">Role Assigned</Label>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger className="bg-card">
                  <SelectValue placeholder="All Roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  {ROLE_DEFS.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Account Status</Label>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="bg-card">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending_verification">Pending Verification</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                  <SelectItem value="locked">Locked</SelectItem>
                  <SelectItem value="disabled">Disabled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Tenant Institution</Label>
              <Select value={selectedInstitution} onValueChange={setSelectedInstitution}>
                <SelectTrigger className="bg-card">
                  <SelectValue placeholder="All Institutions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Institutions</SelectItem>
                  {INSTITUTIONS.map((inst) => (
                    <SelectItem key={inst} value={inst}>
                      {inst}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Connectivity States</Label>
              <Select value={connStatus} onValueChange={setConnStatus}>
                <SelectTrigger className="bg-card">
                  <SelectValue placeholder="Any Connectivity State" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any State</SelectItem>
                  <SelectItem value="online">Simulated Online</SelectItem>
                  <SelectItem value="locked">Locked Profiles</SelectItem>
                  <SelectItem value="suspended">Suspended Profiles</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Email Verified</Label>
              <Select value={verifiedEmail} onValueChange={setVerifiedEmail}>
                <SelectTrigger className="bg-card">
                  <SelectValue placeholder="Any Email Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any Status</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="not_verified">Pending Verification</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Phone Verified</Label>
              <Select value={verifiedPhone} onValueChange={setVerifiedPhone}>
                <SelectTrigger className="bg-card">
                  <SelectValue placeholder="Any Phone Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any Status</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="not_verified">Pending Verification</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Registration Date (From)</Label>
              <Input
                type="date"
                className="bg-card"
                value={advRegDateStart}
                onChange={(e) => setAdvRegDateStart(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Registration Date (To)</Label>
              <Input
                type="date"
                className="bg-card"
                value={advRegDateEnd}
                onChange={(e) => setAdvRegDateEnd(e.target.value)}
              />
            </div>

            <div className="col-span-1 md:col-span-4 flex justify-end gap-2 pt-2 border-t border-border mt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedRole("all");
                  setSelectedStatus("all");
                  setSelectedInstitution("all");
                  setSelectedDepartment("all");
                  setSelectedOffice("all");
                  setVerifiedEmail("all");
                  setVerifiedPhone("all");
                  setConnStatus("all");
                  setAdvFirstName("");
                  setAdvLastName("");
                  setAdvEmail("");
                  setAdvPhone("");
                  setAdvRegDateStart("");
                  setAdvRegDateEnd("");
                }}
              >
                Reset Filters
              </Button>
            </div>
          </div>
        )}

        {/* Selected Rows Bulk Actions Bar */}
        {selectedRowIds.length > 0 && (
          <div className="bg-primary-soft border-b border-primary/20 px-6 py-3 flex flex-wrap items-center justify-between gap-4 animate-in fade-in duration-150">
            <div className="flex items-center gap-2">
              <Badge className="bg-primary text-primary-foreground">{selectedRowIds.length}</Badge>
              <span className="text-xs font-bold text-primary-foreground">
                Users selected for bulk operations
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="outline" className="bg-card" onClick={handleBulkActivate}>
                Bulk Activate
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="bg-card text-warning"
                onClick={handleBulkSuspend}
              >
                Bulk Suspend
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="bg-card text-destructive"
                onClick={handleBulkDelete}
              >
                Bulk Delete
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" variant="outline" className="bg-card">
                    Bulk Assignments
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="text-[10px] uppercase">
                    Assign Core Role
                  </DropdownMenuLabel>
                  {ROLE_DEFS.map((role) => (
                    <DropdownMenuItem key={role.id} onClick={() => handleBulkRoleAssign(role.id)}>
                      {role.name}
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel className="text-[10px] uppercase">
                    Assign Institution
                  </DropdownMenuLabel>
                  {INSTITUTIONS.map((inst) => (
                    <DropdownMenuItem key={inst} onClick={() => handleBulkInstitutionAssign(inst)}>
                      {inst}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button
                size="sm"
                variant="outline"
                className="bg-card"
                onClick={handleBulkNotifications}
              >
                Bulk Notify
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setSelectedRowIds([])}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Primary Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-left text-[10px] font-bold uppercase tracking-wider text-muted-foreground border-b border-border">
              <tr>
                <th className="px-4 py-3.5 w-10 text-center">
                  <Checkbox
                    checked={
                      paginatedUsers.length > 0 &&
                      paginatedUsers.every((u) => selectedRowIds.includes(u.id))
                    }
                    onCheckedChange={(checked) => handleSelectAll(!!checked)}
                  />
                </th>
                {visibleColumns.photo && <th className="px-4 py-3.5 w-14">Photo</th>}
                {visibleColumns.name && (
                  <th
                    className="px-4 py-3.5 cursor-pointer hover:bg-muted/30"
                    onClick={() => {
                      setSortField("firstName");
                      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                    }}
                  >
                    Name
                  </th>
                )}
                {visibleColumns.email && <th className="px-4 py-3.5">Email</th>}
                {visibleColumns.phone && <th className="px-4 py-3.5">Phone</th>}
                {visibleColumns.role && <th className="px-4 py-3.5">Role</th>}
                {visibleColumns.institution && <th className="px-4 py-3.5">Institution</th>}
                {visibleColumns.status && <th className="px-4 py-3.5">Status</th>}
                {visibleColumns.verified && <th className="px-4 py-3.5">Verified</th>}
                {visibleColumns.lastLogin && <th className="px-4 py-3.5">Last Login</th>}
                {visibleColumns.created && (
                  <th
                    className="px-4 py-3.5 cursor-pointer hover:bg-muted/30"
                    onClick={() => {
                      setSortField("createdAt");
                      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                    }}
                  >
                    Created Date
                  </th>
                )}
                <th className="px-4 py-3.5 w-16 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paginatedUsers.map((u) => {
                const isSelected = selectedRowIds.includes(u.id);
                const roleDef = ROLE_DEFS.find((r) => r.id === u.role)!;

                return (
                  <tr
                    key={u.id}
                    className={`hover:bg-muted/15 transition-colors ${isSelected ? "bg-primary-soft/30" : ""}`}
                  >
                    <td className="px-4 py-3 text-center">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={(checked) => handleSelectRow(u.id, !!checked)}
                      />
                    </td>
                    {visibleColumns.photo && (
                      <td className="px-4 py-3">
                        <Avatar className="h-9 w-9 border border-border shadow-sm">
                          <AvatarFallback className="bg-primary/25 text-primary text-xs font-black">
                            {u.avatarInitials}
                          </AvatarFallback>
                        </Avatar>
                      </td>
                    )}
                    {visibleColumns.name && (
                      <td className="px-4 py-3">
                        <span
                          className="font-black text-foreground hover:text-primary cursor-pointer"
                          onClick={() => openProfileModal(u)}
                        >
                          {u.firstName} {u.lastName}
                        </span>
                        {u.middleName && (
                          <span className="text-muted-foreground ml-1">{u.middleName}</span>
                        )}
                      </td>
                    )}
                    {visibleColumns.email && <td className="px-4 py-3 font-medium">{u.email}</td>}
                    {visibleColumns.phone && (
                      <td className="px-4 py-3 text-muted-foreground">{u.phone}</td>
                    )}
                    {visibleColumns.role && (
                      <td className="px-4 py-3">
                        <Badge
                          style={{ backgroundColor: roleDef.color, color: "#fff" }}
                          className="border-0 shadow-sm"
                        >
                          {roleDef.name}
                        </Badge>
                      </td>
                    )}
                    {visibleColumns.institution && (
                      <td className="px-4 py-3 text-muted-foreground font-medium">
                        {u.institution ?? "Global Platform"}
                        {u.department && <p className="text-[10px] opacity-80">{u.department}</p>}
                      </td>
                    )}
                    {visibleColumns.status && (
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${STATUS_TONES[u.status]}`}
                        >
                          {u.status.replace("_", " ")}
                        </span>
                      </td>
                    )}
                    {visibleColumns.verified && (
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-0.5 text-[10px] font-bold">
                          <span className={u.emailVerified ? "text-emerald-500" : "text-rose-500"}>
                            Email: {u.emailVerified ? "VERIFIED" : "PENDING"}
                          </span>
                          <span className={u.phoneVerified ? "text-emerald-500" : "text-rose-500"}>
                            Phone: {u.phoneVerified ? "VERIFIED" : "PENDING"}
                          </span>
                        </div>
                      </td>
                    )}
                    {visibleColumns.lastLogin && (
                      <td className="px-4 py-3 text-muted-foreground">
                        {u.lastLoginAt ?? "Never logged in"}
                      </td>
                    )}
                    {visibleColumns.created && (
                      <td className="px-4 py-3 text-muted-foreground">{u.createdAt}</td>
                    )}
                    <td className="px-4 py-3 text-center">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-52">
                          <DropdownMenuLabel className="text-[10px] uppercase">
                            Manage User
                          </DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => openProfileModal(u)}>
                            <User className="h-4 w-4 mr-2" /> View Profile & Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openEditModal(u)}>
                            <SlidersHorizontal className="h-4 w-4 mr-2" /> Edit User Preferences
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleImpersonation(u)}>
                            <Activity className="h-4 w-4 mr-2 text-primary" /> Impersonate Profile
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuLabel className="text-[10px] uppercase">
                            Status Controls
                          </DropdownMenuLabel>
                          {u.status !== "active" && (
                            <DropdownMenuItem onClick={() => changeUserStatus(u.id, "active")}>
                              Activate Account
                            </DropdownMenuItem>
                          )}
                          {u.status !== "suspended" && (
                            <DropdownMenuItem
                              className="text-warning focus:text-warning"
                              onClick={() => changeUserStatus(u.id, "suspended")}
                            >
                              Suspend Account
                            </DropdownMenuItem>
                          )}
                          {u.status !== "disabled" && (
                            <DropdownMenuItem onClick={() => changeUserStatus(u.id, "disabled")}>
                              Disable Access
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handlePasswordResetAction(u)}>
                            <KeyRound className="h-4 w-4 mr-2" /> Reset Password
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => handleRemoveUser(u.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" /> Delete Account Records
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                );
              })}

              {paginatedUsers.length === 0 && (
                <tr>
                  <td colSpan={12} className="px-4 py-12 text-center text-muted-foreground">
                    No records found matching current query or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Toolbar */}
        <div className="p-4 border-t border-border bg-muted/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Rows per page:</span>
            <Select
              value={String(pageSize)}
              onValueChange={(v) => {
                setPageSize(Number(v));
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-[70px] h-8 bg-card border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-muted-foreground ml-4">
              Showing {Math.min((currentPage - 1) * pageSize + 1, sortedUsers.length)} -{" "}
              {Math.min(currentPage * pageSize, sortedUsers.length)} of {sortedUsers.length} Users
            </span>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              className="h-8"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              Previous
            </Button>
            {Array.from({ length: totalPages }).map((_, idx) => {
              const pNum = idx + 1;
              return (
                <Button
                  key={pNum}
                  variant={currentPage === pNum ? "default" : "outline"}
                  size="sm"
                  className="h-8 w-8"
                  onClick={() => setCurrentPage(pNum)}
                >
                  {pNum}
                </Button>
              );
            })}
            <Button
              variant="outline"
              size="sm"
              className="h-8"
              disabled={currentPage === totalPages || totalPages === 0}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* DIALOG 1: CREATE USER (Modern Multi-Step Form) */}
      {/* ========================================================= */}
      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <DialogContent className="max-w-2xl bg-card">
          <DialogHeader>
            <DialogTitle>Platform User Creation Wizard</DialogTitle>
            <DialogDescription>
              Complete the security steps below to register a secure, role-assigned system profile.
            </DialogDescription>
          </DialogHeader>

          {/* Wizard Steps indicator */}
          <div className="grid grid-cols-3 gap-2 py-2 border-y border-border">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex flex-col gap-1.5">
                <div
                  className={`h-1.5 rounded-full ${createStep >= step ? "bg-primary" : "bg-muted"}`}
                />
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider ${createStep === step ? "text-primary" : "text-muted-foreground"}`}
                >
                  Step {step}:{" "}
                  {step === 1 ? "Credentials" : step === 2 ? "Personal details" : "Tenant profile"}
                </span>
              </div>
            ))}
          </div>

          <div className="py-4 space-y-4">
            {/* STEP 1: CREDENTIALS */}
            {createStep === 1 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="create-email">Corporate Email Address*</Label>
                    <Input
                      id="create-email"
                      type="email"
                      placeholder="user@elysniq.co.tz"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="create-phone">Phone Number (TZ format)*</Label>
                    <Input
                      id="create-phone"
                      placeholder="+255 7XX XXX XXX"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="gen-temp-pwd"
                    checked={newGenPassword}
                    onCheckedChange={(checked) => {
                      setNewGenPassword(!!checked);
                      if (checked) {
                        const temp = Math.random().toString(36).substring(2, 10) + "@Eq1";
                        setNewPassword(temp);
                        setNewConfirmPassword(temp);
                      } else {
                        setNewPassword("");
                        setNewConfirmPassword("");
                      }
                    }}
                  />
                  <Label htmlFor="gen-temp-pwd" className="text-xs font-bold cursor-pointer">
                    Generate secure temporary random password
                  </Label>
                </div>

                {!newGenPassword && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5 relative">
                        <Label htmlFor="create-password">Security Password*</Label>
                        <div className="relative">
                          <Input
                            id="create-password"
                            type={showPassword ? "text" : "password"}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                          />
                          <button
                            type="button"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="create-confirm">Confirm Password*</Label>
                        <Input
                          id="create-confirm"
                          type={showPassword ? "text" : "password"}
                          value={newConfirmPassword}
                          onChange={(e) => setNewConfirmPassword(e.target.value)}
                        />
                      </div>
                    </div>

                    {/* Password Rules indicators */}
                    <div className="p-3 bg-muted/40 rounded-lg text-xs space-y-1.5 border border-border">
                      <p className="font-bold uppercase tracking-wider text-[10px] text-muted-foreground">
                        Real-time Password Strength Requirements:
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex items-center gap-1.5">
                          {pwChecks.length ? (
                            <Check className="h-3 w-3 text-emerald-500" />
                          ) : (
                            <div className="h-2 w-2 rounded-full bg-rose-500" />
                          )}
                          <span className={pwChecks.length ? "text-emerald-500" : "text-rose-500"}>
                            Min 8 characters
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {pwChecks.upper ? (
                            <Check className="h-3 w-3 text-emerald-500" />
                          ) : (
                            <div className="h-2 w-2 rounded-full bg-rose-500" />
                          )}
                          <span className={pwChecks.upper ? "text-emerald-500" : "text-rose-500"}>
                            Contains uppercase [A-Z]
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {pwChecks.lower ? (
                            <Check className="h-3 w-3 text-emerald-500" />
                          ) : (
                            <div className="h-2 w-2 rounded-full bg-rose-500" />
                          )}
                          <span className={pwChecks.lower ? "text-emerald-500" : "text-rose-500"}>
                            Contains lowercase [a-z]
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {pwChecks.number ? (
                            <Check className="h-3 w-3 text-emerald-500" />
                          ) : (
                            <div className="h-2 w-2 rounded-full bg-rose-500" />
                          )}
                          <span className={pwChecks.number ? "text-emerald-500" : "text-rose-500"}>
                            Contains numeric digit
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 col-span-2">
                          {pwChecks.special ? (
                            <Check className="h-3 w-3 text-emerald-500" />
                          ) : (
                            <div className="h-2 w-2 rounded-full bg-rose-500" />
                          )}
                          <span className={pwChecks.special ? "text-emerald-500" : "text-rose-500"}>
                            Contains special character (!@#$...)
                          </span>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {newGenPassword && (
                  <div className="p-3 bg-primary-soft text-primary-foreground border border-primary/20 rounded-lg text-xs font-semibold">
                    Generated Password:{" "}
                    <code className="bg-card px-2 py-0.5 rounded text-foreground">
                      {newPassword}
                    </code>
                  </div>
                )}

                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="email-verify-req"
                      checked={newEmailVerify}
                      onCheckedChange={(checked) => setNewEmailVerify(!!checked)}
                    />
                    <Label htmlFor="email-verify-req" className="text-xs cursor-pointer">
                      Email Verification Required
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="phone-verify-req"
                      checked={newPhoneVerify}
                      onCheckedChange={(checked) => setNewPhoneVerify(!!checked)}
                    />
                    <Label htmlFor="phone-verify-req" className="text-xs cursor-pointer">
                      SMS Mobile Verification Required
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="send-welcome-email"
                      checked={newSendWelcome}
                      onCheckedChange={(checked) => setNewSendWelcome(!!checked)}
                    />
                    <Label htmlFor="send-welcome-email" className="text-xs cursor-pointer">
                      Send System Welcome Email with Login Instructions
                    </Label>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: PERSONAL DETAILS */}
            {createStep === 2 && (
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 border border-border bg-muted/20 rounded-xl">
                  <Avatar className="h-16 w-16 border">
                    <AvatarFallback className="bg-primary/20 text-primary font-bold text-lg">
                      U
                    </AvatarFallback>
                  </Avatar>
                  <div className="space-y-1 flex-1">
                    <Label className="text-xs">Profile Picture Attachment</Label>
                    <Input
                      type="file"
                      className="cursor-pointer file:font-semibold"
                      onChange={() => setNewProfilePhoto("attached")}
                    />
                    <p className="text-[10px] text-muted-foreground">
                      Supported file formats: PNG, JPG (Max 5MB)
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="create-fn">First Name*</Label>
                    <Input
                      id="create-fn"
                      placeholder="Amina"
                      value={newFirstName}
                      onChange={(e) => setNewFirstName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="create-mn">Middle Name</Label>
                    <Input
                      id="create-mn"
                      placeholder="Hussein"
                      value={newMiddleName}
                      onChange={(e) => setNewMiddleName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="create-ln">Last Name*</Label>
                    <Input
                      id="create-ln"
                      placeholder="Juma"
                      value={newLastName}
                      onChange={(e) => setNewLastName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Gender</Label>
                    <Select value={newGender} onValueChange={setNewGender}>
                      <SelectTrigger className="bg-card">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                        <SelectItem value="prefer_not">Prefer not to say</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="create-dob">Date of Birth</Label>
                    <Input
                      id="create-dob"
                      type="date"
                      value={newDob}
                      onChange={(e) => setNewDob(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: PLATFORM ASSIGNMENTS */}
            {createStep === 3 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Platform Identity Role*</Label>
                    <Select value={newRole} onValueChange={(v) => setNewRole(v as Role)}>
                      <SelectTrigger className="bg-card">
                        <SelectValue placeholder="Select platform role" />
                      </SelectTrigger>
                      <SelectContent>
                        {ROLE_DEFS.map((r) => (
                          <SelectItem key={r.id} value={r.id}>
                            {r.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Account Starting Status</Label>
                    <Select
                      value={newStatus}
                      onValueChange={(v) => setNewStatus(v as AccountStatus)}
                    >
                      <SelectTrigger className="bg-card">
                        <SelectValue placeholder="Select account status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="pending_verification">Pending Verification</SelectItem>
                        <SelectItem value="suspended">Suspended</SelectItem>
                        <SelectItem value="disabled">Disabled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label>Institution</Label>
                    <Select value={newInst} onValueChange={setNewInst}>
                      <SelectTrigger className="bg-card">
                        <SelectValue placeholder="Global / None" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">No Assignment (Global)</SelectItem>
                        {INSTITUTIONS.map((inst) => (
                          <SelectItem key={inst} value={inst}>
                            {inst}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Department</Label>
                    <Select value={newDept} onValueChange={setNewDept}>
                      <SelectTrigger className="bg-card">
                        <SelectValue placeholder="Select Department" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">None</SelectItem>
                        {DEPARTMENTS.map((dept) => (
                          <SelectItem key={dept} value={dept}>
                            {dept}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Office Station</Label>
                    <Select value={newOffice} onValueChange={setNewOffice}>
                      <SelectTrigger className="bg-card">
                        <SelectValue placeholder="Select Office" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">None</SelectItem>
                        {OFFICES.map((of) => (
                          <SelectItem key={of} value={of}>
                            {of}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-border pt-4">
                  <div className="space-y-1.5">
                    <Label>Preferred Interface Language</Label>
                    <Select value={newLanguage} onValueChange={setNewLanguage}>
                      <SelectTrigger className="bg-card">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {LANGUAGES.map((lang) => (
                          <SelectItem key={lang.code} value={lang.code}>
                            {lang.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>User Timezone</Label>
                    <Select value={newTimezone} onValueChange={setNewTimezone}>
                      <SelectTrigger className="bg-card">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TIMEZONES.map((tz) => (
                          <SelectItem key={tz} value={tz}>
                            {tz}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="border-t border-border pt-4">
            {createStep > 1 && (
              <Button variant="outline" onClick={() => setCreateStep(createStep - 1)}>
                Previous Step
              </Button>
            )}
            <Button variant="ghost" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            {createStep < 3 ? (
              <Button onClick={handleNextStep}>Next Step</Button>
            ) : (
              <Button
                className="bg-brand-gradient text-primary-foreground font-semibold"
                onClick={executeCreateUser}
              >
                Complete User Creation
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========================================================= */}
      {/* DIALOG 2: EDIT USER */}
      {/* ========================================================= */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-xl bg-card">
          <DialogHeader>
            <DialogTitle>Edit User Profile Preferences</DialogTitle>
            <DialogDescription>
              Modify basic configuration settings and assignments for {selectedUser?.firstName}{" "}
              {selectedUser?.lastName}.
            </DialogDescription>
          </DialogHeader>

          <div className="py-4 space-y-4 max-h-[70vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-fn">First Name</Label>
                <Input
                  id="edit-fn"
                  value={editUserForm.firstName}
                  onChange={(e) => setEditUserForm({ ...editUserForm, firstName: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-ln">Last Name</Label>
                <Input
                  id="edit-ln"
                  value={editUserForm.lastName}
                  onChange={(e) => setEditUserForm({ ...editUserForm, lastName: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-email">Email Address</Label>
                <Input
                  id="edit-email"
                  value={editUserForm.email}
                  onChange={(e) => setEditUserForm({ ...editUserForm, email: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-phone">Phone Number</Label>
                <Input
                  id="edit-phone"
                  value={editUserForm.phone}
                  onChange={(e) => setEditUserForm({ ...editUserForm, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Platform Role</Label>
                <Select
                  value={editUserForm.role}
                  onValueChange={(v) => setEditUserForm({ ...editUserForm, role: v as Role })}
                >
                  <SelectTrigger className="bg-card">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLE_DEFS.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Account Status</Label>
                <Select
                  value={editUserForm.status}
                  onValueChange={(v) =>
                    setEditUserForm({ ...editUserForm, status: v as AccountStatus })
                  }
                >
                  <SelectTrigger className="bg-card">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="pending_verification">Pending Verification</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                    <SelectItem value="locked">Locked</SelectItem>
                    <SelectItem value="disabled">Disabled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label>Institution Assignment</Label>
                <Select
                  value={editUserForm.institution || ""}
                  onValueChange={(v) =>
                    setEditUserForm({ ...editUserForm, institution: v || undefined })
                  }
                >
                  <SelectTrigger className="bg-card">
                    <SelectValue placeholder="Global / None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">No Assignment (Global)</SelectItem>
                    {INSTITUTIONS.map((inst) => (
                      <SelectItem key={inst} value={inst}>
                        {inst}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Department</Label>
                <Select
                  value={editUserForm.department || ""}
                  onValueChange={(v) =>
                    setEditUserForm({ ...editUserForm, department: v || undefined })
                  }
                >
                  <SelectTrigger className="bg-card">
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {DEPARTMENTS.map((dept) => (
                      <SelectItem key={dept} value={dept}>
                        {dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Office station</Label>
                <Select
                  value={editUserForm.office || ""}
                  onValueChange={(v) =>
                    setEditUserForm({ ...editUserForm, office: v || undefined })
                  }
                >
                  <SelectTrigger className="bg-card">
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {OFFICES.map((of) => (
                      <SelectItem key={of} value={of}>
                        {of}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border">
              <div className="space-y-1.5">
                <Label>Preferred Language</Label>
                <Select
                  value={editUserForm.language}
                  onValueChange={(v) => setEditUserForm({ ...editUserForm, language: v })}
                >
                  <SelectTrigger className="bg-card">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LANGUAGES.map((lang) => (
                      <SelectItem key={lang.code} value={lang.code}>
                        {lang.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Timezone</Label>
                <Select
                  value={editUserForm.timezone}
                  onValueChange={(v) => setEditUserForm({ ...editUserForm, timezone: v })}
                >
                  <SelectTrigger className="bg-card">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIMEZONES.map((tz) => (
                      <SelectItem key={tz} value={tz}>
                        {tz}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter className="border-t border-border pt-4">
            <Button variant="ghost" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button
              className="bg-brand-gradient text-primary-foreground font-semibold"
              onClick={executeEditUser}
            >
              Save Profile Preferences
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========================================================= */}
      {/* DIALOG 3: PROFILE VIEW / DETAIL PAGE */}
      {/* ========================================================= */}
      <Dialog open={profileModalOpen} onOpenChange={setProfileModalOpen}>
        <DialogContent className="max-w-4xl bg-card">
          <DialogHeader className="border-b border-border pb-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-14 w-14 border border-border shadow-sm shrink-0">
                <AvatarFallback className="bg-primary/25 text-primary text-base font-black">
                  {selectedUser?.avatarInitials}
                </AvatarFallback>
              </Avatar>
              <div className="text-left">
                <DialogTitle className="text-xl font-black">
                  {selectedUser?.firstName} {selectedUser?.lastName}
                </DialogTitle>
                <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2">
                  <span>ID: {selectedUser?.id}</span>
                  <span>·</span>
                  <Badge
                    variant="outline"
                    className="text-[9px] uppercase tracking-wider font-bold"
                  >
                    {ROLE_DEFS.find((r) => r.id === selectedUser?.role)?.name}
                  </Badge>
                  <span>·</span>
                  <span
                    className={`inline-block h-2 w-2 rounded-full ${selectedUser?.status === "active" ? "bg-success" : "bg-warning"}`}
                  />
                  <span className="capitalize">{selectedUser?.status.replace("_", " ")}</span>
                </p>
              </div>
            </div>
          </DialogHeader>

          <Tabs defaultValue="overview" className="mt-2 space-y-4">
            <TabsList className="bg-muted p-1 rounded-xl">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="security">Security & Settings</TabsTrigger>
              <TabsTrigger value="sessions">Device Sessions</TabsTrigger>
              <TabsTrigger value="login_history">Login History</TabsTrigger>
              <TabsTrigger value="activity">User Activity</TabsTrigger>
            </TabsList>

            {/* TAB: OVERVIEW */}
            <TabsContent value="overview" className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6 pt-2">
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase text-muted-foreground tracking-wider">
                    Profile Information
                  </h3>
                  <div className="border border-border rounded-xl p-4 bg-muted/25 space-y-3 text-xs font-semibold">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Corporate Email:</span>
                      <span>{selectedUser?.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Mobile Phone:</span>
                      <span>{selectedUser?.phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Institution Assigned:</span>
                      <span>{selectedUser?.institution ?? "Global Platform"}</span>
                    </div>
                    {selectedUser?.department && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Department:</span>
                        <span>{selectedUser?.department}</span>
                      </div>
                    )}
                    {selectedUser?.office && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Office Station:</span>
                        <span>{selectedUser?.office}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Registration Date:</span>
                      <span>{selectedUser?.createdAt}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Last Auth Access:</span>
                      <span>{selectedUser?.lastLoginAt ?? "Never logged in"}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase text-muted-foreground tracking-wider">
                    Verification Indicators
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="border border-border rounded-xl p-4 text-center bg-muted/25">
                      <p className="text-[10px] text-muted-foreground uppercase font-bold">
                        Email status
                      </p>
                      <p
                        className={`text-sm font-black mt-1 ${selectedUser?.emailVerified ? "text-emerald-500" : "text-rose-500"}`}
                      >
                        {selectedUser?.emailVerified ? "VERIFIED" : "UNVERIFIED"}
                      </p>
                    </div>
                    <div className="border border-border rounded-xl p-4 text-center bg-muted/25">
                      <p className="text-[10px] text-muted-foreground uppercase font-bold">
                        SMS Mobile status
                      </p>
                      <p
                        className={`text-sm font-black mt-1 ${selectedUser?.phoneVerified ? "text-emerald-500" : "text-rose-500"}`}
                      >
                        {selectedUser?.phoneVerified ? "VERIFIED" : "UNVERIFIED"}
                      </p>
                    </div>
                    <div className="border border-border rounded-xl p-4 text-center bg-muted/25 col-span-2">
                      <p className="text-[10px] text-muted-foreground uppercase font-bold">
                        Multi-Factor (2FA)
                      </p>
                      <p
                        className={`text-sm font-black mt-1 ${selectedUser?.twoFactorEnabled ? "text-emerald-500" : "text-zinc-500"}`}
                      >
                        {selectedUser?.twoFactorEnabled ? "ENABLED" : "NOT CONFIGURED"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Simulated modules specific to Customer / Vendor roles */}
              {selectedUser?.role === "customer" && (
                <div className="pt-2 border-t border-border">
                  <h3 className="text-xs font-black uppercase text-muted-foreground tracking-wider mb-2">
                    Recent Customer Orders
                  </h3>
                  <div className="border border-border rounded-xl p-3 bg-muted/10 text-xs text-muted-foreground text-center">
                    No active transaction history tracked for this customer in current session.
                  </div>
                </div>
              )}
            </TabsContent>

            {/* TAB: SECURITY & CONTROLS */}
            <TabsContent value="security" className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4 pt-2">
                <div className="border border-border rounded-xl p-4 space-y-3 bg-muted/20 flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-black uppercase text-foreground">
                      Password Recovery & Locks
                    </h4>
                    <p className="text-[11px] text-muted-foreground mt-1">
                      Reset credentials, force passwords changes on next authentication step, or
                      unlock frozen accounts.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (selectedUser) handlePasswordResetAction(selectedUser);
                      }}
                    >
                      Reset Password
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        toast.success("Password change required flag toggled for this account.");
                      }}
                    >
                      Force Password Change
                    </Button>
                    {selectedUser?.status === "locked" && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-emerald-500 hover:text-emerald-500"
                        onClick={() => {
                          if (selectedUser) changeUserStatus(selectedUser.id, "active");
                        }}
                      >
                        Unlock Account
                      </Button>
                    )}
                  </div>
                </div>

                <div className="border border-border rounded-xl p-4 space-y-3 bg-muted/20 flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-black uppercase text-foreground">
                      Multi-Factor Auth (2FA)
                    </h4>
                    <p className="text-[11px] text-muted-foreground mt-1">
                      Enable or disable hardware token Authenticator apps (Google/Microsoft
                      Authenticator).
                    </p>
                  </div>
                  <div className="flex gap-2 pt-2">
                    {selectedUser?.twoFactorEnabled ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive"
                        onClick={() => {
                          if (selectedUser) {
                            const next = users.map((u) =>
                              u.id === selectedUser.id ? { ...u, twoFactorEnabled: false } : u,
                            );
                            triggerDataSave(next);
                            setSelectedUser({ ...selectedUser, twoFactorEnabled: false });
                            toast.success("Authenticator application settings disabled.");
                          }
                        }}
                      >
                        Disable Authenticator
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-emerald-500"
                        onClick={() => {
                          if (selectedUser) {
                            const next = users.map((u) =>
                              u.id === selectedUser.id ? { ...u, twoFactorEnabled: true } : u,
                            );
                            triggerDataSave(next);
                            setSelectedUser({ ...selectedUser, twoFactorEnabled: true });
                            toast.success(
                              "MFA Token settings enabled. Verification QR initialized.",
                            );
                          }
                        }}
                      >
                        <QrCode className="h-3.5 w-3.5 mr-1" />
                        Enable Authenticator
                      </Button>
                    )}
                  </div>
                </div>

                <div className="border border-border rounded-xl p-4 space-y-3 bg-muted/20 flex flex-col justify-between col-span-1 md:col-span-2">
                  <div>
                    <h4 className="text-xs font-black uppercase text-foreground">
                      Active Remote Signout Control
                    </h4>
                    <p className="text-[11px] text-muted-foreground mt-1">
                      Revoke authorization and invalidate all cookie session contexts across mobile
                      devices, browsers, and terminals.
                    </p>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive"
                      onClick={terminateAllSessions}
                    >
                      Log out User Remotely & Terminate All Sessions
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* TAB: SESSIONS */}
            <TabsContent value="sessions" className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-xs text-muted-foreground">
                  Active device sessions logged on with this account credentials
                </p>
                {activeSessions.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive text-xs"
                    onClick={terminateAllSessions}
                  >
                    Terminate All Other Sessions
                  </Button>
                )}
              </div>
              <div className="border border-border rounded-xl overflow-hidden">
                {activeSessions.length > 0 ? (
                  <table className="w-full text-xs">
                    <thead className="bg-muted/40 font-bold">
                      <tr className="border-b border-border text-left">
                        <th className="p-3">Device / OS</th>
                        <th className="p-3">Client Browser</th>
                        <th className="p-3">IP Address</th>
                        <th className="p-3">Country</th>
                        <th className="p-3">Authorized Time</th>
                        <th className="p-3">Last Activity</th>
                        <th className="p-3 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {activeSessions.map((sess) => (
                        <tr key={sess.id}>
                          <td className="p-3 font-semibold flex items-center gap-2">
                            <Laptop className="h-4 w-4 text-muted-foreground" />
                            {sess.device} ({sess.os})
                            {sess.isCurrent && (
                              <Badge className="text-[8px] bg-emerald-500">Current</Badge>
                            )}
                          </td>
                          <td className="p-3">{sess.browser}</td>
                          <td className="p-3 font-mono">{sess.ip}</td>
                          <td className="p-3">{sess.country}</td>
                          <td className="p-3 text-muted-foreground">{sess.loginTime}</td>
                          <td className="p-3 text-muted-foreground">{sess.lastActivity}</td>
                          <td className="p-3 text-center">
                            {!sess.isCurrent && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-destructive"
                                onClick={() => terminateSession(sess.id)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-8 text-center text-muted-foreground text-xs font-semibold">
                    No session footprint recorded. Account is logged out.
                  </div>
                )}
              </div>
            </TabsContent>

            {/* TAB: LOGIN HISTORY */}
            <TabsContent value="login_history" className="space-y-4">
              <div className="border border-border rounded-xl overflow-hidden">
                {loginHistory.length > 0 ? (
                  <table className="w-full text-xs">
                    <thead className="bg-muted/40 font-bold">
                      <tr className="border-b border-border text-left">
                        <th className="p-3">Login Time</th>
                        <th className="p-3">Logout Time</th>
                        <th className="p-3">IP Address</th>
                        <th className="p-3">Device / Browser</th>
                        <th className="p-3">Country</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-center">Failures</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {loginHistory.map((lh) => (
                        <tr key={lh.id}>
                          <td className="p-3 font-semibold">{lh.loginTime}</td>
                          <td className="p-3 text-muted-foreground">
                            {lh.logoutTime ?? "Session Active"}
                          </td>
                          <td className="p-3 font-mono">{lh.ip}</td>
                          <td className="p-3">
                            {lh.device} · {lh.browser}
                          </td>
                          <td className="p-3">{lh.country}</td>
                          <td className="p-3">
                            <Badge
                              className={
                                lh.status === "success"
                                  ? "bg-success/20 text-success border-0"
                                  : "bg-destructive/20 text-destructive border-0"
                              }
                            >
                              {lh.status}
                            </Badge>
                          </td>
                          <td className="p-3 text-center text-muted-foreground">
                            {lh.failedAttempts}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-8 text-center text-muted-foreground text-xs font-semibold">
                    No authentication access logs detected.
                  </div>
                )}
              </div>
            </TabsContent>

            {/* TAB: USER ACTIVITY */}
            <TabsContent value="activity" className="space-y-4">
              <div className="border border-border rounded-xl divide-y divide-border">
                {activityTrail.length > 0 ? (
                  activityTrail.map((trail) => (
                    <div
                      key={trail.id}
                      className="p-4 flex items-center justify-between text-xs font-semibold"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`h-2.5 w-2.5 rounded-full ${trail.severity === "critical" ? "bg-destructive" : trail.severity === "warning" ? "bg-warning" : "bg-success"}`}
                        />
                        <div>
                          <p className="text-foreground font-bold">
                            Action:{" "}
                            <code className="bg-muted px-1.5 py-0.5 rounded text-[10px]">
                              {trail.action}
                            </code>
                          </p>
                          {trail.target && (
                            <p className="text-muted-foreground text-[10px] mt-0.5">
                              Target: {trail.target}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="text-right text-muted-foreground text-[10px]">
                        <p>
                          {trail.ip} · {trail.device}
                        </p>
                        <p className="mt-0.5">{trail.at}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-muted-foreground text-xs font-semibold">
                    No actions logged by this account in the current retention period.
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="border-t border-border pt-4">
            <Button onClick={() => setProfileModalOpen(false)}>Close View</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========================================================= */}
      {/* DIALOG 4: IMPORT CSV */}
      {/* ========================================================= */}
      <Dialog open={importModalOpen} onOpenChange={setImportModalOpen}>
        <DialogContent className="max-w-2xl bg-card">
          <DialogHeader>
            <DialogTitle>Import Users via CSV Data</DialogTitle>
            <DialogDescription>
              Upload or copy-paste CSV rows into the area below. ELYSNIQ will perform pre-import row
              validation.
            </DialogDescription>
          </DialogHeader>

          <div className="py-2 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="import-textarea" className="text-xs font-bold">
                Paste CSV Rows (Comma separated structure)
              </Label>
              <textarea
                id="import-textarea"
                rows={6}
                className="w-full rounded-xl border border-border p-3 font-mono text-xs bg-muted/20 focus:outline-primary focus:bg-card"
                placeholder={`First Name,Last Name,Email,Phone,Role,Institution
Juma,Khalfan,juma@student.udsm.ac.tz,+255 712 111 222,customer,University of Dar es Salaam
Happy,Swai,happy@jengofoods.co.tz,+255 719 333 444,vendor,Mlimani Central Cafe`}
                value={importCSVData}
                onChange={(e) => setImportCSVData(e.target.value)}
              />
            </div>

            {/* Logs from validation / import */}
            {importLogs.length > 0 && (
              <div className="space-y-1.5">
                <Label className="text-xs font-bold flex items-center gap-1.5 text-amber-500">
                  <AlertCircle className="h-4 w-4" /> Import Pre-validation Log output
                </Label>
                <div className="max-h-[160px] overflow-y-auto border border-border rounded-xl p-3 bg-muted/40 space-y-1">
                  {importLogs.map((log, idx) => (
                    <div
                      key={idx}
                      className={`text-[10px] font-semibold flex items-center gap-1.5 ${log.type === "error" ? "text-rose-500" : "text-emerald-500"}`}
                    >
                      <span className="h-1 w-1 rounded-full bg-current shrink-0" />
                      {log.text}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="border-t border-border pt-4">
            <Button
              variant="ghost"
              onClick={() => {
                setImportModalOpen(false);
                setImportLogs([]);
                setImportCSVData("");
              }}
            >
              Cancel
            </Button>
            <Button
              className="bg-brand-gradient text-primary-foreground font-semibold"
              onClick={executeCSVImport}
            >
              Validate & Import Database Rows
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
