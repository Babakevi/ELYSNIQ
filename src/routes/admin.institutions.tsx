import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell, PageTitle } from "@/components/elysniq/DashboardShell";
import { formatTZS } from "@/lib/elysniq-data";
import {
  Building2,
  ChefHat,
  Users,
  Utensils,
  TrendingUp,
  LayoutDashboard,
  Search,
  Filter,
  MoreVertical,
  Plus,
  Eye,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Map,
  Network,
  UploadCloud,
  FileClock,
  ShieldAlert,
  Calendar,
  Globe,
  Settings,
  Mail,
  Phone,
  DollarSign,
  PieChart as PieIcon,
  ChevronDown,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import { Label } from "@/components/ui/label";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import { toast } from "sonner";

// Imports of modular sub-components
import { HierarchyView } from "@/components/elysniq/institutions/HierarchyView";
import { MapView } from "@/components/elysniq/institutions/MapView";
import { ImportExport } from "@/components/elysniq/institutions/ImportExport";
import { InstitutionForm } from "@/components/elysniq/institutions/InstitutionForm";

// Repository helpers
import {
  getInstitutions,
  saveInstitution,
  deleteInstitution,
  getCampuses,
  saveCampus,
  deleteCampus,
  getBuildings,
  saveBuilding,
  deleteBuilding,
  getDepartments,
  saveDepartment,
  deleteDepartment,
  getOffices,
  saveOffice,
  deleteOffice,
  getAdmins,
  saveAdmin,
  deleteAdmin,
  getAuditLogs,
} from "@/lib/elysniq-institutions-data";

import type {
  Institution,
  Campus,
  Building as BuildingType,
  Department,
  Office,
  InstitutionAdmin,
  AuditLog,
} from "@/lib/elysniq-institutions-types";

export const Route = createFileRoute("/admin/institutions")({
  head: () => ({ meta: [{ title: "Enterprise Management — ELYSNIQ" }] }),
  component: InstitutionsManagementModule,
});

// Sidebar links
const nav = [
  { label: "Overview", path: "/admin", icon: <LayoutDashboard className="h-4 w-4" /> },
  { label: "Institutions", path: "/admin/institutions", icon: <Building2 className="h-4 w-4" /> },
  { label: "Vendors", path: "/admin/vendors", icon: <ChefHat className="h-4 w-4" /> },
  { label: "Menus", path: "/admin/menus", icon: <Utensils className="h-4 w-4" /> },
  { label: "Users", path: "/admin/users", icon: <Users className="h-4 w-4" /> },
  { label: "Roles", path: "/admin/roles", icon: <ShieldAlert className="h-4 w-4" /> },
  { label: "Audit logs", path: "/admin/audit", icon: <FileClock className="h-4 w-4" /> },
];

function InstitutionsManagementModule() {
  // Current user actor details for logs
  const actor = { id: "super-admin-usr", name: "Super Administrator", role: "super_admin" };

  // Core records lists
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [buildings, setBuildings] = useState<BuildingType[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [offices, setOffices] = useState<Office[]>([]);
  const [admins, setAdmins] = useState<InstitutionAdmin[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Searching & Filter configs
  const [activeTab, setActiveTab] = useState("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // Form toggles
  const [isAddingInst, setIsAddingInst] = useState(false);
  const [editingInst, setEditingInst] = useState<Institution | null>(null);
  const [selectedInstProfile, setSelectedInstProfile] = useState<Institution | null>(null);

  // Nested Child entity creation modals
  const [activeCampusModal, setActiveCampusModal] = useState<{
    isOpen: boolean;
    institutionId: string;
    campus?: Campus;
  }>({
    isOpen: false,
    institutionId: "",
  });
  const [activeBuildingModal, setActiveBuildingModal] = useState<{
    isOpen: boolean;
    campusId: string;
    building?: BuildingType;
  }>({
    isOpen: false,
    campusId: "",
  });
  const [activeDeptModal, setActiveDeptModal] = useState<{
    isOpen: boolean;
    institutionId: string;
    department?: Department;
  }>({
    isOpen: false,
    institutionId: "",
  });
  const [activeOfficeModal, setActiveOfficeModal] = useState<{
    isOpen: boolean;
    buildingId: string;
    office?: Office;
  }>({
    isOpen: false,
    buildingId: "",
  });
  const [activeAssignAdminModal, setActiveAssignAdminModal] = useState<{
    isOpen: boolean;
    institutionId: string;
  }>({
    isOpen: false,
    institutionId: "",
  });

  // Load all asynchronous resources on mount
  const loadData = async () => {
    setLoading(true);
    try {
      const insts = await getInstitutions();
      const camps = await getCampuses();
      const blds = await getBuildings();
      const depts = await getDepartments();
      const offs = await getOffices();
      const adms = await getAdmins();
      const logs = await getAuditLogs();

      setInstitutions(insts);
      setCampuses(camps);
      setBuildings(blds);
      setDepartments(depts);
      setOffices(offs);
      setAdmins(adms);
      setAuditLogs(logs);
    } catch (err) {
      toast.error("Failed to fetch enterprise directory schemas");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- Multi-Tenant CRUD Actions ---

  const handleSaveInstitution = async (inst: Institution) => {
    try {
      const saved = await saveInstitution(inst, actor);
      toast.success(
        editingInst
          ? "Institution database record updated"
          : "New Institution registered on the system",
      );
      setEditingInst(null);
      setIsAddingInst(false);
      loadData();
    } catch {
      toast.error("An error occurred trying to register this organization.");
    }
  };

  const handleDeleteInstitution = async (id: string) => {
    if (
      confirm(
        "WARNING: Deleting this institution will cascade clear all related campuses and departments. Continue?",
      )
    ) {
      await deleteInstitution(id, actor);
      toast.success("Institution purged from system registry");
      loadData();
    }
  };

  const handleToggleInstStatus = async (inst: Institution) => {
    const nextStatus = inst.status === "active" ? "inactive" : "active";
    const updated = {
      ...inst,
      status: nextStatus as Institution["status"],
      updatedAt: new Date().toISOString(),
    };
    await saveInstitution(updated, actor);
    toast.success(`Institution status updated to: ${nextStatus.toUpperCase()}`);
    loadData();
  };

  // Campus CRUD
  const handleSaveCampus = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const formId = activeCampusModal.campus?.id || `camp-${Date.now()}`;
    const name = fd.get("name") as string;
    const code = fd.get("code") as string;
    const type = fd.get("type") as string;
    const address = fd.get("address") as string;
    const phone = fd.get("phone") as string;
    const email = fd.get("email") as string;
    const openingHours = fd.get("openingHours") as string;
    const closingHours = fd.get("closingHours") as string;

    const newCamp: Campus = {
      id: formId,
      institutionId: activeCampusModal.institutionId,
      name,
      code: code.toUpperCase(),
      type,
      address,
      latitude: activeCampusModal.campus?.latitude || -6.7801,
      longitude: activeCampusModal.campus?.longitude || 39.2031,
      phone,
      email,
      openingHours,
      closingHours,
      status: "active",
      createdAt: activeCampusModal.campus?.createdAt || new Date().toISOString(),
    };

    await saveCampus(newCamp, actor);
    toast.success("Campus record saved successfully");
    setActiveCampusModal({ isOpen: false, institutionId: "" });
    loadData();
  };

  // Building CRUD
  const handleSaveBuilding = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const formId = activeBuildingModal.building?.id || `bld-${Date.now()}`;
    const name = fd.get("name") as string;
    const code = fd.get("code") as string;
    const floors = Number(fd.get("floors"));

    const campus = campuses.find((c) => c.id === activeBuildingModal.campusId);
    const newBld: BuildingType = {
      id: formId,
      institutionId: campus?.institutionId || "",
      campusId: activeBuildingModal.campusId,
      name,
      code: code.toUpperCase(),
      floors,
      status: "active",
      createdAt: activeBuildingModal.building?.createdAt || new Date().toISOString(),
    };

    await saveBuilding(newBld, actor);
    toast.success("Building structure logged to campus blueprint");
    setActiveBuildingModal({ isOpen: false, campusId: "" });
    loadData();
  };

  // Department CRUD
  const handleSaveDept = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const formId = activeDeptModal.department?.id || `dept-${Date.now()}`;
    const name = fd.get("name") as string;
    const code = fd.get("code") as string;
    const description = fd.get("description") as string;
    const headName = fd.get("headName") as string;
    const budgetCenter = fd.get("budgetCenter") as string;

    const newDept: Department = {
      id: formId,
      institutionId: activeDeptModal.institutionId,
      name,
      code: code.toUpperCase(),
      description,
      headName,
      budgetCenter,
      status: "active",
      createdAt: activeDeptModal.department?.createdAt || new Date().toISOString(),
    };

    await saveDepartment(newDept, actor);
    toast.success("Administrative Department registered");
    setActiveDeptModal({ isOpen: false, institutionId: "" });
    loadData();
  };

  // Office CRUD
  const handleSaveOffice = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const formId = activeOfficeModal.office?.id || `off-${Date.now()}`;
    const name = fd.get("name") as string;
    const code = fd.get("code") as string;
    const type = fd.get("type") as string;
    const floorNumber = Number(fd.get("floorNumber"));
    const capacity = Number(fd.get("capacity"));

    const building = buildings.find((b) => b.id === activeOfficeModal.buildingId);
    const newOff: Office = {
      id: formId,
      institutionId: building?.institutionId || "",
      campusId: building?.campusId || "",
      buildingId: activeOfficeModal.buildingId,
      name,
      code: code.toUpperCase(),
      type,
      floorNumber,
      capacity,
      status: "active",
      createdAt: activeOfficeModal.office?.createdAt || new Date().toISOString(),
    };

    await saveOffice(newOff, actor);
    toast.success("Office room allocated to floor plan");
    setActiveOfficeModal({ isOpen: false, buildingId: "" });
    loadData();
  };

  // Admin Assignment
  const handleSaveAssignAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const userName = fd.get("userName") as string;
    const userEmail = fd.get("userEmail") as string;
    const role = fd.get("role") as string;

    const newAdm: InstitutionAdmin = {
      id: `adm-${Date.now()}`,
      userId: `usr-${Date.now()}`,
      userName,
      userEmail,
      institutionId: activeAssignAdminModal.institutionId,
      role,
      permissions: ["*"],
      status: "active",
      isPrimary: false,
      createdAt: new Date().toISOString(),
    };

    await saveAdmin(newAdm, actor);
    toast.success(`Assigned ${userName} as administrative lead`);
    setActiveAssignAdminModal({ isOpen: false, institutionId: "" });
    loadData();
  };

  // Bulk load imports
  const handleBulkImportCompleted = (type: string, data: Record<string, unknown>[]) => {
    loadData();
  };

  // --- Filtered calculations & KPIs ---

  const filteredInstitutions = useMemo(() => {
    return institutions.filter((inst) => {
      const matchesSearch =
        inst.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inst.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inst.city.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesType = filterType === "all" || inst.type === filterType;
      const matchesStatus = filterStatus === "all" || inst.status === filterStatus;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [institutions, searchQuery, filterType, filterStatus]);

  // Sparkline generator helper
  const renderSparkline = (color: string) => (
    <svg className="w-16 h-8 text-current opacity-70" viewBox="0 0 100 30" style={{ color }}>
      <path
        d="M0,25 Q15,5 30,18 T60,8 T80,22 T100,5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );

  return (
    <ProtectedRoute roles={["super_admin"]}>
      <DashboardShell nav={nav}>
        <PageTitle
          title="Enterprise Tenant Directory"
          subtitle="Isolate, monitor, and configure multi-tenant Universities, Colleges, Hospitals, and Corporations centrally"
          actions={
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={loadData}
                disabled={loading}
                title="Refresh Cache"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              </Button>
              <Button
                onClick={() => {
                  setEditingInst(null);
                  setIsAddingInst(true);
                }}
                className="bg-brand-gradient text-primary-foreground font-bold hover:shadow-glow transition-all"
              >
                <Plus className="h-4 w-4 mr-1.5" /> Onboard Organization
              </Button>
            </div>
          }
        />

        {/* Create/Edit Wizard form view overlay */}
        {(isAddingInst || editingInst) && (
          <div className="mb-8">
            <InstitutionForm
              initialData={editingInst || undefined}
              onSubmit={handleSaveInstitution}
              onCancel={() => {
                setIsAddingInst(false);
                setEditingInst(null);
              }}
              existingInstitutions={institutions}
            />
          </div>
        )}

        {/* Central Workspace Tab controller */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-muted p-1 rounded-xl flex flex-wrap h-auto gap-1">
            <TabsTrigger value="dashboard" className="text-xs font-bold px-3.5 py-2 rounded-lg">
              <LayoutDashboard className="h-3.5 w-3.5 mr-1" /> Dashboard Overview
            </TabsTrigger>
            <TabsTrigger value="list" className="text-xs font-bold px-3.5 py-2 rounded-lg">
              <Building2 className="h-3.5 w-3.5 mr-1" /> Institutions Table
            </TabsTrigger>
            <TabsTrigger value="campuses" className="text-xs font-bold px-3.5 py-2 rounded-lg">
              <Map className="h-3.5 w-3.5 mr-1" /> Campus Maps
            </TabsTrigger>
            <TabsTrigger value="hierarchy" className="text-xs font-bold px-3.5 py-2 rounded-lg">
              <Network className="h-3.5 w-3.5 mr-1" /> Org Hierarchy
            </TabsTrigger>
            <TabsTrigger value="map" className="text-xs font-bold px-3.5 py-2 rounded-lg">
              <Map className="h-3.5 w-3.5 mr-1" /> GIS Map
            </TabsTrigger>
            <TabsTrigger value="import" className="text-xs font-bold px-3.5 py-2 rounded-lg">
              <UploadCloud className="h-3.5 w-3.5 mr-1" /> Bulk Importer
            </TabsTrigger>
            <TabsTrigger value="audit" className="text-xs font-bold px-3.5 py-2 rounded-lg">
              <FileClock className="h-3.5 w-3.5 mr-1" /> Tenant Audit logs
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: Enterprise Administrative Dashboard */}
          <TabsContent value="dashboard" className="space-y-6 animate-in fade-in duration-150">
            {/* KPI grid displays */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              <Card className="shadow-soft hover:shadow-md transition-shadow">
                <CardHeader className="p-4 pb-1.5 flex flex-row items-center justify-between">
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    Total Tenants
                  </span>
                  <Building2 className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-bold font-mono">{institutions.length}</span>
                    <span className="text-[10px] text-success font-medium">▲ 12%</span>
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-muted">
                    {renderSparkline("#64CE6C")}
                    <span className="text-[9px] text-muted-foreground">Last updated: Just now</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-soft hover:shadow-md transition-shadow">
                <CardHeader className="p-4 pb-1.5 flex flex-row items-center justify-between">
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    Active Tenants
                  </span>
                  <CheckCircle className="h-4 w-4 text-success" />
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-bold font-mono">
                      {institutions.filter((x) => x.status === "active").length}
                    </span>
                    <span className="text-[10px] text-muted-foreground">Isolates</span>
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-muted">
                    {renderSparkline("#22c55e")}
                    <span className="text-[9px] text-muted-foreground">Health rate: 100%</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-soft hover:shadow-md transition-shadow">
                <CardHeader className="p-4 pb-1.5 flex flex-row items-center justify-between">
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    Campuses Map
                  </span>
                  <Map className="h-4 w-4 text-info" />
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-bold font-mono">{campuses.length}</span>
                    <span className="text-[10px] text-info font-medium">Active</span>
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-muted">
                    {renderSparkline("#3b82f6")}
                    <span className="text-[9px] text-muted-foreground">Scale multiplier: x2</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-soft hover:shadow-md transition-shadow">
                <CardHeader className="p-4 pb-1.5 flex flex-row items-center justify-between">
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    Departments
                  </span>
                  <Network className="h-4 w-4 text-secondary" />
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-bold font-mono">{departments.length}</span>
                    <span className="text-[10px] text-success font-medium">▲ 4.1%</span>
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-muted">
                    {renderSparkline("#D46140")}
                    <span className="text-[9px] text-muted-foreground">Active Units</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-soft hover:shadow-md transition-shadow col-span-2 md:col-span-1">
                <CardHeader className="p-4 pb-1.5 flex flex-row items-center justify-between">
                  <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    Office units
                  </span>
                  <Plus className="h-4 w-4 text-warning" />
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-bold font-mono">{offices.length}</span>
                    <span className="text-[10px] text-muted-foreground">Full Allocation</span>
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-muted">
                    {renderSparkline("#f59e0b")}
                    <span className="text-[9px] text-muted-foreground">Occupancy: High</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Visual charts analytics section */}
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="md:col-span-2 shadow-soft">
                <CardHeader>
                  <CardTitle className="text-sm font-bold flex items-center gap-1.5">
                    <TrendingUp className="h-4 w-4 text-primary" /> Tenant Allocation & User
                    Registrations
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Historical metrics tracking platform deployment over the last 6 months.
                  </CardDescription>
                </CardHeader>
                <CardContent className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={[
                        { name: "Feb 2026", Tenants: 1, Users: 1040 },
                        { name: "Mar 2026", Tenants: 2, Users: 1840 },
                        { name: "Apr 2026", Tenants: 2, Users: 2420 },
                        { name: "May 2026", Tenants: 2, Users: 3200 },
                        { name: "Jun 2026", Tenants: 3, Users: 4800 },
                        { name: "Jul 2026", Tenants: institutions.length, Users: 6890 },
                      ]}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#64CE6C" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#64CE6C" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="name"
                        stroke="#888888"
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip />
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                      <Area
                        type="monotone"
                        dataKey="Users"
                        stroke="#64CE6C"
                        fillOpacity={1}
                        fill="url(#colorUsers)"
                        strokeWidth={2.5}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="shadow-soft">
                <CardHeader>
                  <CardTitle className="text-sm font-bold">Category Distribution</CardTitle>
                  <CardDescription className="text-xs">
                    Tenant spread by industry vertical.
                  </CardDescription>
                </CardHeader>
                <CardContent className="h-72 flex flex-col justify-between">
                  <div className="flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            {
                              name: "Universities",
                              value: institutions.filter((x) => x.type === "University").length,
                            },
                            {
                              name: "Hospitals",
                              value: institutions.filter((x) => x.type === "Hospital").length,
                            },
                            {
                              name: "Corporate Offices",
                              value: institutions.filter((x) => x.type === "Company").length,
                            },
                          ].filter((x) => x.value > 0)}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          <Cell fill="#64CE6C" />
                          <Cell fill="#D46140" />
                          <Cell fill="#3b82f6" />
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-1.5 text-xs pt-2">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <span className="h-2 w-2 rounded-full bg-primary" /> Universities
                      </span>
                      <span className="font-bold">
                        {institutions.filter((x) => x.type === "University").length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <span className="h-2 w-2 rounded-full bg-secondary" /> Hospitals
                      </span>
                      <span className="font-bold">
                        {institutions.filter((x) => x.type === "Hospital").length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <span className="h-2 w-2 rounded-full bg-info" /> Corporates
                      </span>
                      <span className="font-bold">
                        {institutions.filter((x) => x.type === "Company").length}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 2: Enterprise Data Table */}
          <TabsContent value="list" className="space-y-5 animate-in fade-in duration-150">
            {/* Search, Filter bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-xl border border-border bg-card shadow-soft">
              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search code, name, registration..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <Filter className="h-3.5 w-3.5" /> Filter by:
                </div>

                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-[140px] text-xs h-9 bg-background">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="University">University</SelectItem>
                    <SelectItem value="College">College</SelectItem>
                    <SelectItem value="Hospital">Hospital</SelectItem>
                    <SelectItem value="Company">Corporate</SelectItem>
                    <SelectItem value="Government Office">Government</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-[120px] text-xs h-9 bg-background">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Enterprise List Table */}
            <div className="border border-border rounded-2xl bg-card overflow-hidden shadow-soft">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-muted/50 border-b border-border text-muted-foreground font-semibold uppercase tracking-wider">
                      <th className="p-4 w-12">Emblem</th>
                      <th className="p-4">Name & Code</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Location</th>
                      <th className="p-4">Units</th>
                      <th className="p-4">Contact person</th>
                      <th className="p-4">Billing</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-center w-12">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredInstitutions.map((inst) => {
                      const instCampuses = campuses.filter((c) => c.institutionId === inst.id);
                      const instDepts = departments.filter((d) => d.institutionId === inst.id);
                      const primaryLead = admins.find(
                        (a) => a.institutionId === inst.id && a.isPrimary,
                      );

                      return (
                        <tr key={inst.id} className="hover:bg-muted/20 transition-colors">
                          <td className="p-4">
                            {inst.logoUrl ? (
                              <img
                                src={inst.logoUrl}
                                alt={inst.code}
                                className="h-8 w-8 rounded-lg object-cover border border-border bg-muted"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <div className="h-8 w-8 bg-primary/10 text-primary font-bold flex items-center justify-center rounded-lg border border-primary/20">
                                {inst.code.slice(0, 2)}
                              </div>
                            )}
                          </td>
                          <td className="p-4">
                            <div>
                              <button
                                onClick={() => setSelectedInstProfile(inst)}
                                className="font-bold text-foreground hover:text-primary transition-colors text-left"
                              >
                                {inst.name}
                              </button>
                              <div className="text-[10px] text-muted-foreground font-mono mt-0.5">
                                {inst.code} · {inst.registrationNumber}
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="text-[11px] font-medium text-foreground">
                              {inst.type}
                            </span>
                          </td>
                          <td className="p-4">
                            <div>
                              <p className="font-semibold">{inst.city}</p>
                              <span className="text-[10px] text-muted-foreground">
                                {inst.country}
                              </span>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              <Badge variant="outline" className="text-[10px] px-1 bg-background">
                                {instCampuses.length} Campuses
                              </Badge>
                              <Badge variant="outline" className="text-[10px] px-1 bg-background">
                                {instDepts.length} Depts
                              </Badge>
                            </div>
                          </td>
                          <td className="p-4">
                            <div>
                              <p className="font-semibold">{inst.primaryContactName}</p>
                              <span className="text-[10px] text-muted-foreground">
                                {inst.primaryContactEmail}
                              </span>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="font-mono text-[11px] font-semibold">
                              {inst.currency} · {inst.fiscalYear}
                            </span>
                          </td>
                          <td className="p-4">
                            <Badge
                              className={`text-[10px] border-none font-bold capitalize ${
                                inst.status === "active"
                                  ? "bg-primary/25 text-primary-foreground"
                                  : "bg-destructive/25 text-destructive-foreground"
                              }`}
                            >
                              {inst.status}
                            </Badge>
                          </td>
                          <td className="p-4 text-center">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-muted-foreground"
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-56 text-xs font-medium">
                                <DropdownMenuLabel className="text-[10px] text-muted-foreground uppercase">
                                  Structural Controls
                                </DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => setSelectedInstProfile(inst)}>
                                  <Eye className="h-3.5 w-3.5 mr-2 text-primary" /> View Full
                                  Profile
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setEditingInst(inst)}>
                                  <Edit2 className="h-3.5 w-3.5 mr-2 text-secondary" /> Edit Profile
                                  Wizard
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleToggleInstStatus(inst)}>
                                  <CheckCircle className="h-3.5 w-3.5 mr-2 text-info" />{" "}
                                  {inst.status === "active"
                                    ? "Deactivate tenant"
                                    : "Activate tenant"}
                                </DropdownMenuItem>

                                <DropdownMenuSeparator />
                                <DropdownMenuLabel className="text-[10px] text-muted-foreground uppercase">
                                  Onboard Children
                                </DropdownMenuLabel>
                                <DropdownMenuItem
                                  onClick={() =>
                                    setActiveCampusModal({ isOpen: true, institutionId: inst.id })
                                  }
                                >
                                  <Plus className="h-3.5 w-3.5 mr-2 text-primary" /> Add Campus
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() =>
                                    setActiveDeptModal({ isOpen: true, institutionId: inst.id })
                                  }
                                >
                                  <Plus className="h-3.5 w-3.5 mr-2 text-secondary" /> Add
                                  Department
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() =>
                                    setActiveAssignAdminModal({
                                      isOpen: true,
                                      institutionId: inst.id,
                                    })
                                  }
                                >
                                  <Users className="h-3.5 w-3.5 mr-2 text-info" /> Assign Admin Lead
                                </DropdownMenuItem>

                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => handleDeleteInstitution(inst.id)}
                                  className="text-destructive font-bold focus:bg-destructive focus:text-destructive-foreground"
                                >
                                  <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete Tenant Block
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </td>
                        </tr>
                      );
                    })}

                    {filteredInstitutions.length === 0 && (
                      <tr>
                        <td
                          colSpan={9}
                          className="p-10 text-center text-muted-foreground font-semibold"
                        >
                          No matching multi-tenant directories found. Check search terms.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* TAB 3: Campus Maps & Room Allotment list */}
          <TabsContent value="campuses" className="space-y-6 animate-in fade-in duration-150">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {campuses.map((camp) => {
                const blds = buildings.filter((b) => b.campusId === camp.id);
                const parent = institutions.find((i) => i.id === camp.institutionId);

                return (
                  <Card
                    key={camp.id}
                    className="shadow-soft hover:border-primary/40 transition-colors"
                  >
                    <CardHeader className="p-5 pb-3">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Badge
                          variant="outline"
                          className="text-[9px] font-mono leading-none py-0.5"
                        >
                          {camp.code}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground font-semibold uppercase truncate max-w-[140px]">
                          {parent?.name}
                        </span>
                      </div>
                      <CardTitle className="text-sm font-bold text-foreground mt-2">
                        {camp.name}
                      </CardTitle>
                      <CardDescription className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                        <Map className="h-3 w-3 text-secondary" /> {camp.address}, {camp.type}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-5 pt-0 space-y-4">
                      {/* Buildings in this campus */}
                      <div className="border-t border-border pt-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold text-foreground">
                            Buildings ({blds.length})
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-[10px] h-6 px-1.5"
                            onClick={() =>
                              setActiveBuildingModal({ isOpen: true, campusId: camp.id })
                            }
                          >
                            <Plus className="h-3 w-3 mr-1" /> Add Building
                          </Button>
                        </div>

                        <div className="space-y-1.5">
                          {blds.map((bld) => {
                            const offsInBld = offices.filter((o) => o.buildingId === bld.id);
                            return (
                              <div
                                key={bld.id}
                                className="flex items-center justify-between p-2 rounded-lg bg-muted/40 text-[11px] font-medium"
                              >
                                <div>
                                  <span className="font-bold">{bld.name}</span>
                                  <span className="text-muted-foreground block text-[9px]">
                                    Code: {bld.code} · {bld.floors} Floors
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <Badge className="text-[9px] scale-90 px-1 bg-background text-foreground border-border">
                                    {offsInBld.length} Offices
                                  </Badge>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-5 w-5 p-0"
                                    onClick={() =>
                                      setActiveOfficeModal({ isOpen: true, buildingId: bld.id })
                                    }
                                    title="Add office room"
                                  >
                                    <Plus className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            );
                          })}

                          {blds.length === 0 && (
                            <span className="text-[10px] text-muted-foreground italic">
                              No buildings logged to this campus yet.
                            </span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* TAB 4: Organizational Hierarchy */}
          <TabsContent value="hierarchy" className="animate-in fade-in duration-150">
            <HierarchyView
              institutions={institutions}
              campuses={campuses}
              buildings={buildings}
              departments={departments}
              offices={offices}
            />
          </TabsContent>

          {/* TAB 5: GIS Vector Map */}
          <TabsContent value="map" className="animate-in fade-in duration-150">
            <MapView institutions={institutions} />
          </TabsContent>

          {/* TAB 6: Bulk Importers */}
          <TabsContent value="import" className="animate-in fade-in duration-150">
            <ImportExport
              onImportComplete={handleBulkImportCompleted}
              exportData={{ institutions, campuses, buildings, departments, offices }}
            />
          </TabsContent>

          {/* TAB 7: Tenant Audit logs */}
          <TabsContent value="audit" className="space-y-4 animate-in fade-in duration-150">
            <Card className="shadow-soft">
              <CardHeader className="pb-3 border-b border-border">
                <CardTitle className="text-sm font-bold flex items-center gap-1.5">
                  <FileClock className="h-4 w-4 text-primary" /> Tenant Activity Audit Trail
                </CardTitle>
                <CardDescription className="text-xs">
                  Full, immutable record logs showing administrator edits, creation events, and
                  state mutations.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-border text-xs max-h-[500px] overflow-y-auto">
                  {auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-4 hover:bg-muted/10 transition-colors flex gap-4"
                    >
                      <div className="h-8 w-8 bg-muted border border-border rounded-lg flex items-center justify-center text-muted-foreground mt-0.5 flex-shrink-0">
                        <FileClock className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-4 flex-wrap">
                          <span className="font-bold text-foreground">{log.action}</span>
                          <span className="text-[10px] text-muted-foreground font-mono">
                            {new Date(log.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-muted-foreground mt-1 text-[11px] leading-relaxed">
                          {log.details}
                        </p>
                        <div className="flex items-center gap-3 mt-2 flex-wrap">
                          <span className="text-[10px] bg-background border border-border p-1 rounded-md text-foreground font-medium flex items-center gap-1">
                            <Users className="h-2.5 w-2.5 text-primary" /> {log.userName} (
                            {log.userRole})
                          </span>
                          {log.entityId && (
                            <Badge variant="outline" className="text-[9px] font-mono bg-background">
                              ID: {log.entityId}
                            </Badge>
                          )}
                          <span className="text-[9px] text-muted-foreground font-mono">
                            IP: {log.ipAddress || "127.0.0.1"}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* --- MODAL FORMS DIALOG PANEL OVERLAYS --- */}

        {/* Campus Modal */}
        <Dialog
          open={activeCampusModal.isOpen}
          onOpenChange={(v) => !v && setActiveCampusModal({ isOpen: false, institutionId: "" })}
        >
          <DialogContent className="sm:max-w-md text-xs">
            <DialogHeader>
              <DialogTitle className="text-sm font-bold">Onboard Campus Structure</DialogTitle>
              <DialogDescription>
                Map a branch or localized university campus under the central isolated parent ID.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSaveCampus} className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="camp-name">Campus Name *</Label>
                <Input id="camp-name" name="name" required placeholder="e.g. DUCE Campus" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="camp-code">Campus Code *</Label>
                  <Input id="camp-code" name="code" required placeholder="e.g. DUCE" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="camp-type">Campus Category</Label>
                  <Select name="type" defaultValue="Branch">
                    <SelectTrigger id="camp-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Main Campus">Main Campus</SelectItem>
                      <SelectItem value="Branch">Branch</SelectItem>
                      <SelectItem value="Satellite">Satellite Campus</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="camp-address">Address Location *</Label>
                <Input id="camp-address" name="address" required placeholder="Chang'ombe Road" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="camp-phone">Phone *</Label>
                  <Input id="camp-phone" name="phone" required placeholder="+255 22..." />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="camp-email">Email *</Label>
                  <Input
                    id="camp-email"
                    type="email"
                    name="email"
                    required
                    placeholder="principal@..."
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="camp-open">Opening Hours</Label>
                  <Input id="camp-open" type="time" name="openingHours" defaultValue="08:00" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="camp-close">Closing Hours</Label>
                  <Input id="camp-close" type="time" name="closingHours" defaultValue="21:00" />
                </div>
              </div>
              <DialogFooter className="pt-2">
                <Button type="submit" className="bg-primary text-primary-foreground font-bold">
                  Commit Campus
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Building Modal */}
        <Dialog
          open={activeBuildingModal.isOpen}
          onOpenChange={(v) => !v && setActiveBuildingModal({ isOpen: false, campusId: "" })}
        >
          <DialogContent className="sm:max-w-md text-xs">
            <DialogHeader>
              <DialogTitle className="text-sm font-bold">Map Building Wing</DialogTitle>
              <DialogDescription>
                Allocate multi-floor academic structures inside the selected campus boundary.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSaveBuilding} className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="bld-name">Building Name *</Label>
                <Input
                  id="bld-name"
                  name="name"
                  required
                  placeholder="e.g. College of Engineering Block C"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="bld-code">Building Code *</Label>
                  <Input id="bld-code" name="code" required placeholder="e.g. COET-C" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="bld-floors">Total Floors *</Label>
                  <Input id="bld-floors" type="number" name="floors" required defaultValue="3" />
                </div>
              </div>
              <DialogFooter className="pt-2">
                <Button type="submit" className="bg-primary text-primary-foreground font-bold">
                  Save Building
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Department Modal */}
        <Dialog
          open={activeDeptModal.isOpen}
          onOpenChange={(v) => !v && setActiveDeptModal({ isOpen: false, institutionId: "" })}
        >
          <DialogContent className="sm:max-w-md text-xs">
            <DialogHeader>
              <DialogTitle className="text-sm font-bold">Add Administrative Department</DialogTitle>
              <DialogDescription>
                Configure departments like ICT, Finance, or Medical Services inside this
                institution.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSaveDept} className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="dept-name">Department Name *</Label>
                <Input
                  id="dept-name"
                  name="name"
                  required
                  placeholder="e.g. ICT Services Department"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dept-code">Department Code *</Label>
                <Input id="dept-code" name="code" required placeholder="e.g. ICT-DEPT" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dept-head">Department Lead Name</Label>
                <Input id="dept-head" name="headName" placeholder="Dr. Joseph Mtebe" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dept-budget">Budget Center Code</Label>
                <Input id="dept-budget" name="budgetCenter" placeholder="e.g. BC-UDSM-ICT" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dept-desc">Description</Label>
                <Input
                  id="dept-desc"
                  name="description"
                  placeholder="Short description of responsibilities..."
                />
              </div>
              <DialogFooter className="pt-2">
                <Button type="submit" className="bg-primary text-primary-foreground font-bold">
                  Save Department
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Office Modal */}
        <Dialog
          open={activeOfficeModal.isOpen}
          onOpenChange={(v) => !v && setActiveOfficeModal({ isOpen: false, buildingId: "" })}
        >
          <DialogContent className="sm:max-w-md text-xs">
            <DialogHeader>
              <DialogTitle className="text-sm font-bold">
                Allocate Office Room / Station
              </DialogTitle>
              <DialogDescription>
                Assign specific office units (labs, billing desks) to floor levels inside the
                building.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSaveOffice} className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="off-name">Office Name *</Label>
                <Input
                  id="off-name"
                  name="name"
                  required
                  placeholder="e.g. Student Wallet Billing Station"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="off-code">Office Code *</Label>
                  <Input id="off-code" name="code" required placeholder="e.g. BILL-02" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="off-type">Office Type</Label>
                  <Select name="type" defaultValue="Billing Desk">
                    <SelectTrigger id="off-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Billing Desk">Billing Desk</SelectItem>
                      <SelectItem value="Laboratory">Laboratory</SelectItem>
                      <SelectItem value="Faculty Office">Faculty Office</SelectItem>
                      <SelectItem value="Conference Room">Conference Room</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="off-floor">Floor Number</Label>
                  <Input id="off-floor" type="number" name="floorNumber" defaultValue="1" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="off-capacity">Seating Capacity</Label>
                  <Input id="off-capacity" type="number" name="capacity" defaultValue="5" />
                </div>
              </div>
              <DialogFooter className="pt-2">
                <Button type="submit" className="bg-primary text-primary-foreground font-bold">
                  Save Office
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Assign Admin Lead Modal */}
        <Dialog
          open={activeAssignAdminModal.isOpen}
          onOpenChange={(v) =>
            !v && setActiveAssignAdminModal({ isOpen: false, institutionId: "" })
          }
        >
          <DialogContent className="sm:max-w-md text-xs">
            <DialogHeader>
              <DialogTitle className="text-sm font-bold">
                Assign Institution Administrator
              </DialogTitle>
              <DialogDescription>
                Assign administrative and wallet disbursement management rights over this tenant.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSaveAssignAdmin} className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="adm-name">Full Name *</Label>
                <Input id="adm-name" name="userName" required placeholder="David Ndewiro" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="adm-email">Official Email Address *</Label>
                <Input
                  id="adm-email"
                  type="email"
                  name="userEmail"
                  required
                  placeholder="david.ndewiro@..."
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="adm-role">Administrative Title</Label>
                <Select name="role" defaultValue="Primary Administrator">
                  <SelectTrigger id="adm-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Primary Administrator">Primary Administrator</SelectItem>
                    <SelectItem value="Operations Manager">Operations Manager</SelectItem>
                    <SelectItem value="Finance Officer">Finance Officer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter className="pt-2">
                <Button type="submit" className="bg-primary text-primary-foreground font-bold">
                  Assign Administrative Lead
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Single Profile Detail Slide panel Modal */}
        <Dialog
          open={!!selectedInstProfile}
          onOpenChange={(v) => !v && setSelectedInstProfile(null)}
        >
          {selectedInstProfile && (
            <DialogContent className="sm:max-w-lg text-xs">
              <DialogHeader>
                <DialogTitle className="text-sm font-bold">Institution Profile Summary</DialogTitle>
                <DialogDescription>
                  Detailed metadata overview of isolated enterprise tenant database logs.
                </DialogDescription>
              </DialogHeader>

              {/* Profile card visuals */}
              <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1">
                {/* Banner branding panel */}
                <div className="relative h-28 w-full rounded-xl overflow-hidden bg-muted border border-border">
                  {selectedInstProfile.bannerUrl && (
                    <img
                      src={selectedInstProfile.bannerUrl}
                      alt="banner"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <div className="absolute bottom-3 left-3 flex items-center gap-2">
                    {selectedInstProfile.logoUrl && (
                      <img
                        src={selectedInstProfile.logoUrl}
                        alt="logo"
                        className="h-10 w-10 rounded-lg border border-white bg-card shadow-sm object-cover"
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <div className="bg-black/45 text-white backdrop-blur-sm rounded-lg px-2 py-0.5 font-bold leading-none">
                      {selectedInstProfile.code}
                    </div>
                  </div>
                </div>

                {/* Profile fields */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 pt-1.5">
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                      Name
                    </span>
                    <span className="font-semibold text-foreground">
                      {selectedInstProfile.name}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                      Category Type
                    </span>
                    <span className="font-semibold text-foreground">
                      {selectedInstProfile.type}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                      Commercial Reg Number
                    </span>
                    <span className="font-semibold text-foreground">
                      {selectedInstProfile.registrationNumber}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                      Tax TIN
                    </span>
                    <span className="font-semibold text-foreground">
                      {selectedInstProfile.taxNumber || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                      Physical Location
                    </span>
                    <span className="font-semibold text-foreground">
                      {selectedInstProfile.address}, {selectedInstProfile.city}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                      Region & Country
                    </span>
                    <span className="font-semibold text-foreground">
                      {selectedInstProfile.region}, {selectedInstProfile.country}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                      GPS Coordinates
                    </span>
                    <span className="font-mono">
                      {selectedInstProfile.latitude.toFixed(4)},{" "}
                      {selectedInstProfile.longitude.toFixed(4)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                      Portal Link
                    </span>
                    <a
                      href={selectedInstProfile.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline font-semibold"
                    >
                      {selectedInstProfile.website}
                    </a>
                  </div>
                </div>

                <div className="border-t border-border pt-4">
                  <span className="text-[10px] text-muted-foreground uppercase font-bold block mb-2.5">
                    Authorized Module Privileges
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {selectedInstProfile.features.onlineOrdering && (
                      <Badge className="bg-primary/10 text-primary hover:bg-primary/10 border border-primary/20">
                        Online Ordering
                      </Badge>
                    )}
                    {selectedInstProfile.features.promotions && (
                      <Badge className="bg-secondary/10 text-secondary hover:bg-secondary/10 border border-secondary/20">
                        Subsidies & Promos
                      </Badge>
                    )}
                    {selectedInstProfile.features.qrPickup && (
                      <Badge className="bg-info/10 text-info hover:bg-info/10 border border-info/20">
                        QR Fast Pickup
                      </Badge>
                    )}
                    {selectedInstProfile.features.wallet && (
                      <Badge className="bg-primary/10 text-primary-foreground hover:bg-primary/10 border border-primary/20">
                        Corporate Wallet Accounts
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              <DialogFooter className="pt-2 border-t border-border">
                <Button variant="outline" onClick={() => setSelectedInstProfile(null)}>
                  Close Summary
                </Button>
                <Button
                  onClick={() => {
                    setEditingInst(selectedInstProfile);
                    setSelectedInstProfile(null);
                  }}
                  className="bg-primary text-primary-foreground font-bold"
                >
                  Edit Records
                </Button>
              </DialogFooter>
            </DialogContent>
          )}
        </Dialog>
      </DashboardShell>
    </ProtectedRoute>
  );
}
