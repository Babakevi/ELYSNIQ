import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Search,
  Plus,
  Edit,
  Copy,
  Archive,
  Check,
  X,
  Trash2,
  SlidersHorizontal,
  FolderTree,
  Eye,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import type { MenuCategory } from "@/lib/elysniq-menus-types";

interface CategoryManagementTabProps {
  categories: MenuCategory[];
  onSaveCategory: (cat: MenuCategory) => Promise<void>;
  onDeleteCategory: (id: string) => Promise<void>;
  isSuperAdmin: boolean;
}

export function CategoryManagementTab({
  categories,
  onSaveCategory,
  onDeleteCategory,
  isSuperAdmin,
}: CategoryManagementTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<MenuCategory | null>(null);
  const [viewingCategory, setViewingCategory] = useState<MenuCategory | null>(null);

  // Form Fields
  const [catName, setCatName] = useState("");
  const [catCode, setCatCode] = useState("");
  const [catIcon, setCatIcon] = useState("");
  const [catBanner, setCatBanner] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [assignedCafe, setAssignedCafe] = useState("Mlimani Central Cafe");
  const [displayOrder, setDisplayOrder] = useState(1);
  const [parentCat, setParentCat] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDesc, setSeoDesc] = useState("");
  const [visibility, setVisibility] = useState<"public" | "hidden" | "restricted">("public");
  const [featured, setFeatured] = useState(false);
  const [status, setStatus] = useState<"active" | "inactive" | "archived">("active");

  const filteredCategories = useMemo(() => {
    return categories.filter((c) => {
      const matchSearch =
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchSearch;
    });
  }, [categories, searchQuery]);

  // Open creation modal
  const handleOpenCreate = () => {
    setEditingCategory(null);
    setCatName("");
    setCatCode("");
    setCatIcon("🍳");
    setCatBanner("https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&fit=crop&q=80");
    setCatDesc("");
    setAssignedCafe("Mlimani Central Cafe");
    setDisplayOrder(categories.length + 1);
    setParentCat("");
    setSeoTitle("");
    setSeoDesc("");
    setVisibility("public");
    setFeatured(false);
    setStatus("active");
    setShowForm(true);
  };

  // Open edit modal
  const handleOpenEdit = (c: MenuCategory) => {
    setEditingCategory(c);
    setCatName(c.name);
    setCatCode(c.code);
    setCatIcon(c.icon);
    setCatBanner(c.bannerUrl);
    setCatDesc(c.description);
    setAssignedCafe(c.assignedCafeteria);
    setDisplayOrder(c.displayOrder);
    setParentCat(c.parentCategory || "");
    setSeoTitle(c.seoTitle || "");
    setSeoDesc(c.seoDescription || "");
    setVisibility(c.visibility);
    setFeatured(c.featured);
    setStatus(c.status);
    setShowForm(true);
  };

  // Submit Handler
  const handleSaveSubmit = async () => {
    if (!catName || !catCode) {
      toast.error("Category Name and Code are required.");
      return;
    }

    const payload: MenuCategory = {
      id: editingCategory?.id || `cat-${Math.random().toString(36).substring(2, 9)}`,
      name: catName.trim(),
      code: catCode.toUpperCase().replace(/\s+/g, "_"),
      icon: catIcon.trim() || "🍽️",
      bannerUrl:
        catBanner.trim() ||
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&fit=crop&q=80",
      description: catDesc.trim(),
      assignedCafeteria: assignedCafe,
      displayOrder: Number(displayOrder),
      parentCategory: parentCat ? parentCat : undefined,
      seoTitle: seoTitle ? seoTitle : undefined,
      seoDescription: seoDesc ? seoDesc : undefined,
      visibility,
      featured,
      status,
      totalMeals: editingCategory ? editingCategory.totalMeals : 0,
      createdAt: editingCategory ? editingCategory.createdAt : new Date().toISOString(),
    };

    try {
      await onSaveCategory(payload);
      setShowForm(false);
      toast.success(`Category '${payload.name}' saved successfully.`);
    } catch (err) {
      toast.error("Error committing category.");
    }
  };

  // Duplicate Category
  const handleDuplicate = async (c: MenuCategory) => {
    const duplicate: MenuCategory = {
      ...c,
      id: `cat-${Math.random().toString(36).substring(2, 9)}`,
      name: `${c.name} (Copy)`,
      code: `${c.code}_COPY`,
      createdAt: new Date().toISOString(),
      totalMeals: 0,
    };
    try {
      await onSaveCategory(duplicate);
      toast.success(`Duplicated category '${c.name}' successfully.`);
    } catch (err) {
      toast.error("Failed to duplicate category.");
    }
  };

  // Toggle Category Activation Status directly from table
  const handleToggleStatus = async (c: MenuCategory) => {
    const nextStatus = c.status === "active" ? "inactive" : "active";
    const updated: MenuCategory = {
      ...c,
      status: nextStatus,
    };
    try {
      await onSaveCategory(updated);
      toast.success(`Category '${c.name}' status set to ${nextStatus.toUpperCase()}`);
    } catch (err) {
      toast.error("Failed status updates.");
    }
  };

  // Archive Category
  const handleArchive = async (c: MenuCategory) => {
    const updated: MenuCategory = {
      ...c,
      status: "archived",
    };
    try {
      await onSaveCategory(updated);
      toast.success(`Category '${c.name}' archived successfully.`);
    } catch (err) {
      toast.error("Failed archiving.");
    }
  };

  return (
    <div className="space-y-4">
      {/* FILTER & HEADER BAR */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search categories by name, code, cafeteria..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10 border-border bg-background text-xs font-semibold"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="h-10 text-xs font-black gap-1.5 border-border">
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </Button>
          {isSuperAdmin && (
            <Button
              onClick={handleOpenCreate}
              className="bg-brand-gradient text-primary-foreground font-black text-xs h-10 gap-1.5"
            >
              <Plus className="h-4.5 w-4.5" /> Create Category
            </Button>
          )}
        </div>
      </div>

      {/* TABLE CARD */}
      <Card className="border shadow-none overflow-hidden bg-background">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/40 text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                <TableRow>
                  <TableHead className="w-16">Icon</TableHead>
                  <TableHead className="w-24">Banner</TableHead>
                  <TableHead>Category Details</TableHead>
                  <TableHead>Assigned Cafeteria</TableHead>
                  <TableHead className="text-center">Order</TableHead>
                  <TableHead className="text-center">Live Meals</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created Date</TableHead>
                  <TableHead className="text-right w-36">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="text-xs font-semibold">
                {filteredCategories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-32 text-center text-muted-foreground">
                      No categories found matching your query filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCategories.map((cat) => (
                    <TableRow key={cat.id} className="hover:bg-muted/30">
                      {/* Icon */}
                      <TableCell className="text-xl text-center p-3">{cat.icon}</TableCell>

                      {/* Image Banner */}
                      <TableCell className="p-3">
                        <img
                          src={cat.bannerUrl}
                          alt={cat.name}
                          referrerPolicy="no-referrer"
                          className="w-16 h-10 rounded-lg object-cover border bg-muted"
                        />
                      </TableCell>

                      {/* Details */}
                      <TableCell className="p-3 space-y-0.5">
                        <div className="font-bold text-foreground text-sm flex items-center gap-1.5">
                          {cat.name}
                          {cat.featured && (
                            <Badge className="bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20 border-none px-1 text-[9px] font-black uppercase">
                              Featured
                            </Badge>
                          )}
                        </div>
                        <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">
                          Code: {cat.code}
                        </div>
                        <p className="text-[11px] text-muted-foreground max-w-xs line-clamp-1">
                          {cat.description || "No description logged."}
                        </p>
                      </TableCell>

                      {/* Cafeteria */}
                      <TableCell className="p-3 text-muted-foreground">
                        {cat.assignedCafeteria}
                      </TableCell>

                      {/* Display Order */}
                      <TableCell className="p-3 text-center font-mono">
                        {cat.displayOrder}
                      </TableCell>

                      {/* Meals Count */}
                      <TableCell className="p-3 text-center">
                        <Badge variant="outline" className="font-mono font-bold">
                          {cat.totalMeals} meals
                        </Badge>
                      </TableCell>

                      {/* Status */}
                      <TableCell className="p-3">
                        <Badge
                          className={`border-none px-2 py-0.5 text-[10px] font-black uppercase ${
                            cat.status === "active"
                              ? "bg-emerald-500/10 text-emerald-600"
                              : cat.status === "inactive"
                                ? "bg-amber-500/10 text-amber-600"
                                : "bg-zinc-500/10 text-zinc-600"
                          }`}
                        >
                          {cat.status}
                        </Badge>
                      </TableCell>

                      {/* Created Date */}
                      <TableCell className="p-3 text-muted-foreground font-mono text-[11px]">
                        {new Date(cat.createdAt).toLocaleDateString()}
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setViewingCategory(cat)}
                            title="Quick View"
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {isSuperAdmin && (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleOpenEdit(cat)}
                                title="Edit parameters"
                                className="h-8 w-8 text-primary hover:bg-primary/5"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDuplicate(cat)}
                                title="Duplicate category"
                                className="h-8 w-8 text-blue-500 hover:bg-blue-50"
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleToggleStatus(cat)}
                                title={cat.status === "active" ? "Deactivate" : "Activate"}
                                className={`h-8 w-8 ${
                                  cat.status === "active" ? "text-amber-500" : "text-emerald-500"
                                }`}
                              >
                                {cat.status === "active" ? (
                                  <X className="h-4 w-4" />
                                ) : (
                                  <Check className="h-4 w-4" />
                                )}
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleArchive(cat)}
                                title="Archive Collection"
                                className="h-8 w-8 text-zinc-500 hover:bg-zinc-100"
                              >
                                <Archive className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  if (confirm(`Permanently delete category '${cat.name}'?`)) {
                                    onDeleteCategory(cat.id);
                                  }
                                }}
                                title="Permanent Delete"
                                className="h-8 w-8 text-rose-500 hover:bg-rose-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* MODAL: VIEW CATEGORY MODAL */}
      <Dialog open={!!viewingCategory} onOpenChange={() => setViewingCategory(null)}>
        <DialogContent className="max-w-md text-xs font-semibold">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-1.5">
              <span>{viewingCategory?.icon}</span>
              <span>{viewingCategory?.name} Details</span>
            </DialogTitle>
            <DialogDescription>
              Viewing static details, assigned cafeterias, and search metadata.
            </DialogDescription>
          </DialogHeader>

          {viewingCategory && (
            <div className="space-y-4">
              <div className="relative h-32 rounded-xl overflow-hidden border">
                <img
                  src={viewingCategory.bannerUrl}
                  alt={viewingCategory.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover filter brightness-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-3">
                  <div className="text-white">
                    <h4 className="text-sm font-black">{viewingCategory.name}</h4>
                    <p className="text-[10px] text-white/80">Code: {viewingCategory.code}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-[10px] text-muted-foreground uppercase">
                    Assigned Station
                  </div>
                  <div className="text-foreground font-bold mt-0.5">
                    {viewingCategory.assignedCafeteria}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-muted-foreground uppercase">
                    Display Priority Order
                  </div>
                  <div className="text-foreground font-bold mt-0.5">
                    {viewingCategory.displayOrder}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-muted-foreground uppercase">SEO Title</div>
                  <div className="text-foreground font-bold mt-0.5">
                    {viewingCategory.seoTitle || "N/A"}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-muted-foreground uppercase">
                    Visibility Setting
                  </div>
                  <div className="text-foreground font-bold mt-0.5 capitalize">
                    {viewingCategory.visibility}
                  </div>
                </div>
                <div className="col-span-2">
                  <div className="text-[10px] text-muted-foreground uppercase">Description</div>
                  <p className="text-[11px] leading-relaxed text-muted-foreground mt-0.5">
                    {viewingCategory.description || "No description loaded."}
                  </p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="bg-muted/10 p-3 -m-6 mt-4 border-t border-border/30 rounded-b-lg">
            <Button
              onClick={() => setViewingCategory(null)}
              className="bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs"
            >
              Dismiss Preview
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MODAL: CREATE OR EDIT CATEGORY DIALOG */}
      <Dialog open={showForm} onOpenChange={() => setShowForm(false)}>
        <DialogContent className="max-w-xl text-xs font-semibold">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "Modify Menu Category" : "Establish New Menu Category"}
            </DialogTitle>
            <DialogDescription>
              Assign localized parameters, display rules, cafeteria bindings, and SEO index
              profiles.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4 max-h-[420px] overflow-y-auto pr-2">
            {/* Name */}
            <div className="space-y-1.5 col-span-2">
              <Label className="text-xs">Category Name *</Label>
              <Input
                placeholder="e.g. Traditional Rice Dishes"
                value={catName}
                onChange={(e) => {
                  setCatName(e.target.value);
                  if (!editingCategory) {
                    setCatCode(e.target.value.toUpperCase().replace(/\s+/g, "_").substring(0, 20));
                  }
                }}
              />
            </div>

            {/* Code */}
            <div className="space-y-1.5">
              <Label className="text-xs">Unique Code Code *</Label>
              <Input
                placeholder="e.g. RICE_DISHES"
                value={catCode}
                onChange={(e) => setCatCode(e.target.value)}
              />
            </div>

            {/* Icon */}
            <div className="space-y-1.5">
              <Label className="text-xs">Visual Icon Emoji *</Label>
              <Input
                placeholder="e.g. 🍚 or 🍳"
                value={catIcon}
                onChange={(e) => setCatIcon(e.target.value)}
              />
            </div>

            {/* Banner URL */}
            <div className="space-y-1.5 col-span-2">
              <Label className="text-xs">Visual Banner Image URL</Label>
              <Input
                placeholder="https://images.unsplash.com/..."
                value={catBanner}
                onChange={(e) => setCatBanner(e.target.value)}
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5 col-span-2">
              <Label className="text-xs">Description</Label>
              <textarea
                placeholder="Aromatic coastal spices..."
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                className="w-full h-16 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs font-semibold"
              />
            </div>

            {/* Assigned Cafeteria */}
            <div className="space-y-1.5">
              <Label className="text-xs">Assigned Cafeteria Dining Station</Label>
              <select
                value={assignedCafe}
                onChange={(e) => setAssignedCafe(e.target.value)}
                className="w-full h-10 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs font-bold"
              >
                <option value="Mlimani Central Cafe">Mlimani Central Cafe</option>
                <option value="Muhimbili Wellness Kitchen">Muhimbili Wellness Kitchen</option>
                <option value="Kariakoo Corporate Lounge">Kariakoo Corporate Lounge</option>
                <option value="SUA Green Bowl">SUA Green Bowl</option>
              </select>
            </div>

            {/* Display Order */}
            <div className="space-y-1.5">
              <Label className="text-xs">Display Priority Order</Label>
              <Input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
              />
            </div>

            {/* Parent Category & Visibility */}
            <div className="space-y-1.5">
              <Label className="text-xs">Parent Category (Optional)</Label>
              <select
                value={parentCat}
                onChange={(e) => setParentCat(e.target.value)}
                className="w-full h-10 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs font-bold"
              >
                <option value="">None (Primary Level Category)</option>
                {categories
                  .filter((c) => c.id !== editingCategory?.id)
                  .map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Visibility Restrictions</Label>
              <select
                value={visibility}
                onChange={(e) =>
                  setVisibility(e.target.value as "public" | "hidden" | "restricted")
                }
                className="w-full h-10 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs font-bold"
              >
                <option value="public">Public (Everyone Can View)</option>
                <option value="hidden">Hidden from Lists</option>
                <option value="restricted">Restricted to Admins</option>
              </select>
            </div>

            {/* SEO Sections */}
            <div className="col-span-2 border-t pt-3 mt-1 space-y-3">
              <h5 className="font-bold text-foreground flex items-center gap-1.5">
                <FolderTree className="h-4 w-4 text-primary" /> SEO Search Metadata Configuration
              </h5>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2">
                  <Label className="text-xs">SEO Page Title Title</Label>
                  <Input
                    placeholder="e.g. Best Rice Dishes Dar es Salaam — ELYSNIQ"
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5 col-span-2">
                  <Label className="text-xs">SEO Meta Description</Label>
                  <Input
                    placeholder="Explore Zanzibari Pilau, Biryani and traditional student eats..."
                    value={seoDesc}
                    onChange={(e) => setSeoDesc(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Featured & Status */}
            <div className="col-span-2 border-t pt-3 flex flex-wrap items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer font-bold">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="rounded text-primary h-4 w-4 accent-primary"
                />
                <span>Feature Category on Homepage Banners</span>
              </label>

              <div className="flex items-center gap-2 ml-auto">
                <Label className="text-xs">Fulfillment Status:</Label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "active" | "inactive" | "archived")}
                  className="h-8 rounded-lg border border-border bg-background px-2 py-0.5 outline-none text-[11px] font-black uppercase"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
          </div>

          <DialogFooter className="bg-muted/10 p-3 -m-6 mt-4 border-t border-border/30 rounded-b-lg">
            <Button
              variant="ghost"
              onClick={() => setShowForm(false)}
              className="font-semibold text-xs"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveSubmit}
              className="bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs"
            >
              Commit Category
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
