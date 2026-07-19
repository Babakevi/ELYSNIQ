import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell, PageTitle } from "@/components/elysniq/DashboardShell";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  UtensilsCrossed,
  LayoutDashboard,
  Building2,
  ChefHat,
  Users,
  Shield,
  FileClock,
  FolderTree,
  Menu,
  BarChart4,
  FileText,
  History,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

// Core Custom Tabs
import { MenuDashboardTab } from "@/components/elysniq/menus/MenuDashboardTab";
import { CategoryManagementTab } from "@/components/elysniq/menus/CategoryManagementTab";
import { MenuItemTab } from "@/components/elysniq/menus/MenuItemTab";
import { MealCreationWizard } from "@/components/elysniq/menus/MealCreationWizard";
import { VariantsAndAddonsDrawer } from "@/components/elysniq/menus/VariantsAndAddonsDrawer";
import { IngredientsAndAllergensDrawer } from "@/components/elysniq/menus/IngredientsAndAllergensDrawer";
import { MenuAnalyticsTab } from "@/components/elysniq/menus/MenuAnalyticsTab";
import { ReportsTab } from "@/components/elysniq/menus/ReportsTab";
import { AuditLogsAndNotifTab } from "@/components/elysniq/menus/AuditLogsAndNotifTab";

// Repository Layer
import {
  getCategories,
  saveCategory,
  deleteCategory,
  getMenuItems,
  saveMenuItem,
  deleteMenuItem,
  getAuditLogs,
  getNotifications,
  markNotificationRead,
} from "@/lib/elysniq-menus-data";

import type {
  MenuCategory,
  MenuItem,
  MenuAuditLog,
  MenuNotification,
} from "@/lib/elysniq-menus-types";

export const Route = createFileRoute("/admin/menus")({
  head: () => ({ meta: [{ title: "Enterprise Menu Management — ELYSNIQ" }] }),
  component: AdminMenusPortal,
});

const nav = [
  { label: "Overview", path: "/admin", icon: <LayoutDashboard className="h-4 w-4" /> },
  { label: "Institutions", path: "/admin/institutions", icon: <Building2 className="h-4 w-4" /> },
  { label: "Vendors", path: "/admin/vendors", icon: <ChefHat className="h-4 w-4" /> },
  { label: "Menus", path: "/admin/menus", icon: <UtensilsCrossed className="h-4 w-4" /> },
  { label: "Users", path: "/admin/users", icon: <Users className="h-4 w-4" /> },
  { label: "Roles", path: "/admin/roles", icon: <Shield className="h-4 w-4" /> },
  { label: "Audit logs", path: "/admin/audit", icon: <FileClock className="h-4 w-4" /> },
];

function AdminMenusPortal() {
  const actor = { id: "super-admin-usr", name: "Super Administrator", role: "super_admin" };

  // Core Data State
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<MenuAuditLog[]>([]);
  const [notifications, setNotifications] = useState<MenuNotification[]>([]);
  const [loading, setLoading] = useState(true);

  // Active view states
  const [activeTab, setActiveTab] = useState("dashboard");
  const [wizardMeal, setWizardMeal] = useState<MenuItem | null | undefined>(undefined); // undefined = closed, null = create new, object = edit
  const [customVariantMeal, setCustomVariantMeal] = useState<MenuItem | null>(null);
  const [customIngredientMeal, setCustomIngredientMeal] = useState<MenuItem | null>(null);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [cats, meals, logs, notifs] = await Promise.all([
        getCategories(),
        getMenuItems(),
        getAuditLogs(),
        getNotifications(),
      ]);
      setCategories(cats);
      setItems(meals);
      setAuditLogs(logs);
      setNotifications(notifs);
    } catch (err) {
      toast.error("Failed loading ELYSNIQ menus database state.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleSaveCategory = async (cat: MenuCategory) => {
    try {
      await saveCategory(cat, actor);
      await fetchAllData();
      toast.success(`Category '${cat.name}' committed to storage successfully.`);
    } catch (err) {
      toast.error("Error saving category.");
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await deleteCategory(id, actor);
      await fetchAllData();
      toast.success("Category deleted successfully.");
    } catch (err) {
      toast.error("Error deleting category.");
    }
  };

  const handleSaveMenuItem = async (meal: MenuItem) => {
    try {
      await saveMenuItem(meal, actor);
      await fetchAllData();
      setWizardMeal(undefined); // Close wizard if open
    } catch (err) {
      toast.error("Error saving menu item.");
    }
  };

  const handleDeleteMenuItem = async (id: string) => {
    try {
      await deleteMenuItem(id, actor);
      await fetchAllData();
      toast.success("Menu item removed permanently.");
    } catch (err) {
      toast.error("Error deleting item.");
    }
  };

  const handleMarkNotificationRead = async (id: string) => {
    try {
      await markNotificationRead(id);
      await fetchAllData();
    } catch (err) {
      toast.error("Error updating notification status.");
    }
  };

  const categoryNames = useMemo(() => categories.map((c) => c.name), [categories]);

  return (
    <ProtectedRoute roles={["super_admin"]}>
      <DashboardShell nav={nav}>
        <PageTitle
          title="Enterprise Menu Management"
          subtitle="Onboard dietary items, organize healthy collections, schedule calorie counts, and audit culinary margins"
          actions={
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={fetchAllData}
                disabled={loading}
                title="Reload DB"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              </Button>
              <Button className="bg-brand-gradient text-primary-foreground font-bold text-xs gap-1 shadow">
                <Sparkles className="h-4 w-4" /> Live Sync Active
              </Button>
            </div>
          }
        />

        {wizardMeal !== undefined ? (
          <div className="space-y-4">
            <div className="flex justify-between items-center bg-muted/30 p-3 rounded-lg border">
              <div>
                <h3 className="font-sans font-black text-sm text-foreground">
                  {wizardMeal
                    ? `Modify Food Partner Parameters`
                    : `Register Brand New Food Partner`}
                </h3>
                <p className="text-xs text-muted-foreground">
                  Follow the 8-step enterprise validation sequence to ensure metadata and
                  nutritional compliance.
                </p>
              </div>
              <Button
                variant="ghost"
                onClick={() => setWizardMeal(undefined)}
                className="font-bold text-xs"
              >
                Back to Dashboard
              </Button>
            </div>

            <MealCreationWizard
              initialMeal={wizardMeal}
              onComplete={handleSaveMenuItem}
              onCancel={() => setWizardMeal(undefined)}
              categories={categoryNames}
            />
          </div>
        ) : (
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="space-y-6 text-xs font-semibold"
          >
            <TabsList className="bg-muted p-1 rounded-xl flex flex-wrap h-auto gap-1">
              <TabsTrigger value="dashboard" className="rounded-lg gap-1 px-3 py-2">
                <LayoutDashboard className="h-4 w-4" /> Overview Dashboard
              </TabsTrigger>
              <TabsTrigger value="categories" className="rounded-lg gap-1 px-3 py-2">
                <FolderTree className="h-4 w-4" /> Categories
              </TabsTrigger>
              <TabsTrigger value="items" className="rounded-lg gap-1 px-3 py-2">
                <Menu className="h-4 w-4" /> Menu Items List
              </TabsTrigger>
              <TabsTrigger value="analytics" className="rounded-lg gap-1 px-3 py-2">
                <BarChart4 className="h-4 w-4" /> Advanced Analytics
              </TabsTrigger>
              <TabsTrigger value="reports" className="rounded-lg gap-1 px-3 py-2">
                <FileText className="h-4 w-4" /> Export Reports
              </TabsTrigger>
              <TabsTrigger value="logs" className="rounded-lg gap-1 px-3 py-2">
                <History className="h-4 w-4" /> Audits & Logs
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard" className="space-y-6">
              <MenuDashboardTab items={items} categories={categories} />
            </TabsContent>

            <TabsContent value="categories" className="space-y-6">
              <CategoryManagementTab
                categories={categories}
                onSave={handleSaveCategory}
                onDelete={handleDeleteCategory}
              />
            </TabsContent>

            <TabsContent value="items" className="space-y-6">
              <MenuItemTab
                items={items}
                categories={categoryNames}
                onSaveItem={handleSaveMenuItem}
                onDeleteItem={handleDeleteMenuItem}
                onTriggerEditWizard={(meal) => setWizardMeal(meal)}
                onTriggerCreateWizard={() => setWizardMeal(null)}
                onManageVariants={(meal) => setCustomVariantMeal(meal)}
                onManageIngredients={(meal) => setCustomIngredientMeal(meal)}
                isSuperAdmin={true}
              />
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <MenuAnalyticsTab items={items} />
            </TabsContent>

            <TabsContent value="reports" className="space-y-6">
              <ReportsTab categories={categories} items={items} />
            </TabsContent>

            <TabsContent value="logs" className="space-y-6">
              <AuditLogsAndNotifTab
                logs={auditLogs}
                notifications={notifications}
                onMarkRead={handleMarkNotificationRead}
                onRefresh={fetchAllData}
              />
            </TabsContent>
          </Tabs>
        )}

        {/* MODAL: VARIANTS & ADD-ONS DRAWER */}
        {customVariantMeal && (
          <VariantsAndAddonsDrawer
            meal={customVariantMeal}
            onClose={() => setCustomVariantMeal(null)}
            onSave={handleSaveMenuItem}
          />
        )}

        {/* MODAL: INGREDIENTS & ALLERGENS DRAWER */}
        {customIngredientMeal && (
          <IngredientsAndAllergensDrawer
            meal={customIngredientMeal}
            onClose={() => setCustomIngredientMeal(null)}
            onSave={handleSaveMenuItem}
          />
        )}
      </DashboardShell>
    </ProtectedRoute>
  );
}
