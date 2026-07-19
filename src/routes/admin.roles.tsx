import { createFileRoute } from "@tanstack/react-router";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell, PageTitle } from "@/components/elysniq/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { ROLE_DEFS, PERMISSIONS, type Role, type RoleDefinition } from "@/lib/auth/auth-context";
import {
  Users,
  Shield,
  LayoutDashboard,
  FileClock,
  Plus,
  Copy,
  ClipboardPaste,
  Trash2,
  CheckSquare,
  Square,
  RotateCcw,
  SlidersHorizontal,
  MoreVertical,
  Check,
  Building2,
  ChefHat,
  Utensils,
} from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/roles")({
  head: () => ({ meta: [{ title: "Role Builder & Permission Matrix — ELYSNIQ" }] }),
  component: AdminRolesPage,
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

function AdminRolesPage() {
  return (
    <ProtectedRoute roles={["super_admin"]}>
      <DashboardShell nav={nav}>
        <RolesAndRBACContent />
      </DashboardShell>
    </ProtectedRoute>
  );
}

// Preset color options for Role Customizer (Material Design 3 Theme Hues)
const MD3_COLORS = [
  { hex: "#64CE6C", name: "ELYSNIQ Green (Primary)" },
  { hex: "#D46140", name: "ELYSNIQ Coral (Secondary)" },
  { hex: "#3b82f6", name: "Material Blue" },
  { hex: "#a78bfa", name: "Material Violet" },
  { hex: "#ec4899", name: "Material Pink" },
  { hex: "#f59e0b", name: "Material Amber" },
  { hex: "#6b7280", name: "Material Zinc" },
  { hex: "#14b8a6", name: "Material Teal" },
];

function RolesAndRBACContent() {
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [clipboardPermissions, setClipboardPermissions] = useState<string[] | null>(null);
  const [clipboardOriginRole, setClipboardOriginRole] = useState<string>("");

  // Modals state
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleDefinition | null>(null);

  // Form Fields for Role Builder
  const [roleId, setRoleId] = useState<string>("");
  const [roleName, setRoleName] = useState("");
  const [roleDesc, setRoleDesc] = useState("");
  const [roleColor, setRoleColor] = useState("#3b82f6");
  const [roleDashboard, setRoleDashboard] = useState("/customer");

  // Load roles with fallback to system defaults
  const loadRoles = () => {
    const saved = localStorage.getItem("elysniq.roles.v1");
    if (saved) {
      try {
        setRoles(JSON.parse(saved));
      } catch (e) {
        setRoles(ROLE_DEFS);
      }
    } else {
      setRoles(ROLE_DEFS);
    }
  };

  const persistRoles = (updated: RoleDefinition[]) => {
    setRoles(updated);
    localStorage.setItem("elysniq.roles.v1", JSON.stringify(updated));
  };

  useEffect(() => {
    loadRoles();
  }, []);

  const groups = useMemo(() => {
    return Array.from(new Set(PERMISSIONS.map((p) => p.group)));
  }, []);

  // CELL TOGGLE: Toggle permission for a role in-place
  const handleToggleCell = (roleId: Role, permKey: string) => {
    const nextRoles = roles.map((r) => {
      if (r.id === roleId) {
        const has = r.permissions.includes("*") || r.permissions.includes(permKey);
        let nextPerms = [...r.permissions];

        if (has) {
          // If role has "*", we turn it into full list minus this permission
          if (r.permissions.includes("*")) {
            nextPerms = PERMISSIONS.map((p) => p.key).filter((k) => k !== permKey);
          } else {
            nextPerms = nextPerms.filter((k) => k !== permKey);
          }
        } else {
          nextPerms.push(permKey);
        }

        return { ...r, permissions: nextPerms };
      }
      return r;
    });

    persistRoles(nextRoles);
    toast.success(`Permission updated for role: ${roleId}`);
  };

  // COLUMN OPERATIONS:
  const handleSelectAllForRole = (roleId: Role) => {
    const nextRoles = roles.map((r) => {
      if (r.id === roleId) {
        return { ...r, permissions: ["*"] };
      }
      return r;
    });
    persistRoles(nextRoles);
    toast.success(`Granted ALL permissions to ${roleId}`);
  };

  const handleClearAllForRole = (roleId: Role) => {
    const nextRoles = roles.map((r) => {
      if (r.id === roleId) {
        return { ...r, permissions: [] };
      }
      return r;
    });
    persistRoles(nextRoles);
    toast.warning(`Cleared ALL permissions for ${roleId}`);
  };

  const handleCopyPermissions = (rDef: RoleDefinition) => {
    const activePerms = rDef.permissions.includes("*")
      ? PERMISSIONS.map((p) => p.key)
      : rDef.permissions;

    setClipboardPermissions(activePerms);
    setClipboardOriginRole(rDef.name);
    toast.info(`Copied ${activePerms.length} permission scopes from ${rDef.name} to clipboard.`);
  };

  const handlePastePermissions = (roleId: Role) => {
    if (!clipboardPermissions) {
      toast.error("Clipboard is empty. Please copy a role's permissions first.");
      return;
    }

    const nextRoles = roles.map((r) => {
      if (r.id === roleId) {
        return { ...r, permissions: [...clipboardPermissions] };
      }
      return r;
    });
    persistRoles(nextRoles);
    toast.success(`Pasted permissions from ${clipboardOriginRole} onto ${roleId}`);
  };

  const handleCloneRole = (rDef: RoleDefinition) => {
    const newId = `${rDef.id}_copy_${Date.now()}`.substring(0, 30) as Role;
    const cloned: RoleDefinition = {
      id: newId,
      name: `${rDef.name} (Copy)`,
      description: `Cloned snapshot from ${rDef.name}.`,
      dashboardPath: rDef.dashboardPath,
      permissions: [...rDef.permissions],
      color: rDef.color,
    };

    persistRoles([...roles, cloned]);
    toast.success(`Duplicated role profile: ${cloned.name}`);
  };

  // ROLE BUILDER OPERATIONS (CREATE & EDIT):
  const openCreateRole = () => {
    setEditingRole(null);
    setRoleId("");
    setRoleName("");
    setRoleDesc("");
    setRoleColor("#3b82f6");
    setRoleDashboard("/customer");
    setBuilderOpen(true);
  };

  const openEditRole = (r: RoleDefinition) => {
    setEditingRole(r);
    setRoleId(r.id);
    setRoleName(r.name);
    setRoleDesc(r.description);
    setRoleColor(r.color);
    setRoleDashboard(r.dashboardPath);
    setBuilderOpen(true);
  };

  const executeSaveRole = () => {
    if (!roleName.trim() || !roleId.trim()) {
      toast.error("Please provide both a Role Identifier and Role Name.");
      return;
    }

    const sanitizedId = roleId.toLowerCase().trim().replace(/\s+/g, "_") as Role;

    if (editingRole) {
      // Edit mode
      const nextRoles = roles.map((r) => {
        if (r.id === editingRole.id) {
          return {
            ...r,
            name: roleName,
            description: roleDesc,
            color: roleColor,
            dashboardPath: roleDashboard,
          };
        }
        return r;
      });
      persistRoles(nextRoles);
      toast.success(`Role profile edited: ${roleName}`);
    } else {
      // Create mode
      const exists = roles.some((r) => r.id === sanitizedId);
      if (exists) {
        toast.error(`A role with identifier "${sanitizedId}" already exists.`);
        return;
      }

      const created: RoleDefinition = {
        id: sanitizedId,
        name: roleName,
        description: roleDesc,
        dashboardPath: roleDashboard,
        permissions: [],
        color: roleColor,
      };

      persistRoles([...roles, created]);
      toast.success(`New security role initialized: ${roleName}`);
    }

    setBuilderOpen(false);
  };

  const handleDeleteRole = (id: Role) => {
    // Avoid deleting core roles for platform safety
    const coreRoles: Role[] = ["super_admin", "institution_admin", "customer"];
    if (coreRoles.includes(id)) {
      toast.error("Deletion forbidden: System Core roles cannot be removed.");
      return;
    }

    const nextRoles = roles.filter((r) => r.id !== id);
    persistRoles(nextRoles);
    toast.error("Security role profile removed permanently.");
  };

  const resetToFactoryDefaults = () => {
    persistRoles(ROLE_DEFS);
    toast.success("All platform roles and permissions reset to factory settings!");
  };

  return (
    <>
      <PageTitle
        title="Role Management & Matrix Builder"
        subtitle="Manage ELYSNIQ's Identity Matrix, toggle fine-grained scopes, and model custom permission profiles"
        actions={
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={resetToFactoryDefaults}
              title="Reset Matrix to Factory Defaults"
            >
              <RotateCcw className="h-4 w-4 mr-1" /> Reset Defaults
            </Button>
            <Button
              className="bg-brand-gradient text-primary-foreground font-semibold"
              size="sm"
              onClick={openCreateRole}
            >
              <Plus className="h-4 w-4 mr-1" /> New Security Role
            </Button>
          </div>
        }
      />

      {/* Grid of existing platform roles */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {roles.map((r) => (
          <div
            key={r.id}
            className="rounded-2xl border border-border bg-card p-5 hover:shadow-soft transition-all duration-200 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="h-3.5 w-3.5 rounded-full shadow-sm"
                    style={{ backgroundColor: r.color }}
                  />
                  <h3 className="font-bold text-foreground text-sm tracking-tight">{r.name}</h3>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-7 w-7">
                      <MoreVertical className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuLabel className="text-[10px] uppercase">
                      Role actions
                    </DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => openEditRole(r)}>
                      Edit profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleCloneRole(r)}>
                      Duplicate profile
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onClick={() => handleDeleteRole(r.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" /> Delete Role
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <p className="mt-2 text-xs text-muted-foreground min-h-[36px] line-clamp-2">
                {r.description}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-[10px] font-bold text-muted-foreground uppercase">
              <span>
                {r.permissions.includes("*") ? "ALL SCOPES" : `${r.permissions.length} PERMISSIONS`}
              </span>
              <span>
                Dashboard:{" "}
                <code className="bg-muted px-1 py-0.5 rounded text-foreground">
                  {r.dashboardPath}
                </code>
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Primary Role RBAC Matrix */}
      <section className="rounded-2xl border border-border bg-card overflow-hidden shadow-soft">
        <div className="p-5 border-b border-border bg-muted/10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-bold text-foreground text-base">Interactive Permission Matrix</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Click cells to bind/unbind security privileges in real-time. Use column dropdowns for
              bulk matrix operations.
            </p>
          </div>

          {/* Local Clipboard Indicator */}
          {clipboardPermissions && (
            <div className="flex items-center gap-2 bg-primary-soft text-primary-foreground border border-primary/20 px-3 py-1.5 rounded-xl text-xs font-semibold animate-in fade-in duration-150">
              <span>
                Clipboard: {clipboardOriginRole} ({clipboardPermissions.length} perms)
              </span>
              <Button
                variant="ghost"
                className="h-5 w-5 p-0 text-current hover:bg-primary-soft"
                onClick={() => setClipboardPermissions(null)}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/30 border-b border-border">
              <tr>
                <th className="px-5 py-4 text-left font-black uppercase text-[10px] tracking-wider text-muted-foreground min-w-[220px]">
                  Permission Scope / Capability
                </th>
                {roles.map((r) => (
                  <th
                    key={r.id}
                    className="px-4 py-3 text-center min-w-[120px] border-l border-border/60"
                  >
                    <div className="flex flex-col items-center gap-1.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: r.color }}
                        />
                        <span className="text-xs font-black text-foreground">
                          {r.name.split(" ")[0]}
                        </span>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-6 text-[9px] px-1.5 font-bold uppercase"
                          >
                            Actions <ChevronDown className="h-3 w-3 ml-0.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-48">
                          <DropdownMenuItem onClick={() => handleSelectAllForRole(r.id)}>
                            <CheckSquare className="h-3.5 w-3.5 mr-2 text-emerald-500" /> Select All
                            Perms
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleClearAllForRole(r.id)}>
                            <Square className="h-3.5 w-3.5 mr-2 text-rose-500" /> Deselect All
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleCopyPermissions(r)}>
                            <Copy className="h-3.5 w-3.5 mr-2" /> Copy Permissions
                          </DropdownMenuItem>
                          {clipboardPermissions && (
                            <DropdownMenuItem onClick={() => handlePastePermissions(r.id)}>
                              <ClipboardPaste className="h-3.5 w-3.5 mr-2" /> Paste Permissions
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {groups.map((g) => (
                <div key={g} className="contents">
                  {/* Category Header Row */}
                  <tr className="bg-muted/20">
                    <td
                      className="px-5 py-2.5 font-bold text-[10px] uppercase tracking-widest text-primary border-y border-border"
                      colSpan={roles.length + 1}
                    >
                      {g} Modules Scope
                    </td>
                  </tr>

                  {/* Individual Permissions in Group */}
                  {PERMISSIONS.filter((p) => p.group === g).map((p) => (
                    <tr
                      key={p.key}
                      className="border-t border-border/60 hover:bg-muted/10 transition-colors"
                    >
                      <td className="px-5 py-3 flex flex-col justify-center">
                        <span className="font-bold text-foreground text-xs">{p.label}</span>
                        <code className="text-[10px] text-muted-foreground mt-0.5">{p.key}</code>
                      </td>
                      {roles.map((r) => {
                        const hasPermission =
                          r.permissions.includes("*") || r.permissions.includes(p.key);
                        return (
                          <td
                            key={r.id + p.key}
                            className="px-4 py-3 text-center border-l border-border/40 cursor-pointer"
                            onClick={() => handleToggleCell(r.id, p.key)}
                          >
                            <div
                              className="flex justify-center"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Checkbox
                                id={`matrix-${r.id}-${p.key}`}
                                checked={hasPermission}
                                onCheckedChange={() => handleToggleCell(r.id, p.key)}
                              />
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </div>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ========================================================= */}
      {/* DIALOG: CREATE & EDIT ROLE (Role Builder Form) */}
      {/* ========================================================= */}
      <Dialog open={builderOpen} onOpenChange={setBuilderOpen}>
        <DialogContent className="max-w-md bg-card">
          <DialogHeader>
            <DialogTitle>
              {editingRole ? "Configure Security Role" : "Register Security Role"}
            </DialogTitle>
            <DialogDescription>
              Assign basic platform identifiers, visual colors, and starting homepage paths.
            </DialogDescription>
          </DialogHeader>

          <div className="py-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="role-id">Role Identifier*</Label>
                <Input
                  id="role-id"
                  placeholder="e.g. general_manager"
                  disabled={!!editingRole}
                  value={roleId}
                  onChange={(e) => setRoleId(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="role-name">Role Name*</Label>
                <Input
                  id="role-name"
                  placeholder="e.g. General Manager"
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="role-desc">Role Description</Label>
              <textarea
                id="role-desc"
                className="w-full text-xs font-semibold rounded-xl border border-border p-3 focus:outline-primary bg-card"
                rows={3}
                placeholder="Briefly describe the responsibilities of this security role profile…"
                value={roleDesc}
                onChange={(e) => setRoleDesc(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Landing Homepage Dashboard Path</Label>
              <Input
                placeholder="e.g. /vendor or /customer"
                value={roleDashboard}
                onChange={(e) => setRoleDashboard(e.target.value)}
              />
            </div>

            {/* Color Customizer Choice */}
            <div className="space-y-2">
              <Label className="text-xs">Role Visual Color Tag</Label>
              <div className="flex flex-wrap gap-2.5">
                {MD3_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    className={`h-7 w-7 rounded-full border shadow-sm flex items-center justify-center transition-transform hover:scale-110`}
                    style={{
                      backgroundColor: c.hex,
                      borderColor: roleColor === c.hex ? "var(--foreground)" : "transparent",
                    }}
                    onClick={() => setRoleColor(c.hex)}
                    title={c.name}
                  >
                    {roleColor === c.hex && <Check className="h-4 w-4 text-white drop-shadow-sm" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter className="border-t border-border pt-4">
            <Button variant="ghost" onClick={() => setBuilderOpen(false)}>
              Cancel
            </Button>
            <Button
              className="bg-brand-gradient text-primary-foreground font-semibold"
              onClick={executeSaveRole}
            >
              Save Role Profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
