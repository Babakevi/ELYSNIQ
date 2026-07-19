import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell, PageTitle } from "@/components/elysniq/DashboardShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  ChefHat,
  LayoutDashboard,
  Building2,
  Users,
  Shield,
  FileClock,
  Utensils,
  Plus,
  Download,
  Upload,
  RefreshCw,
  User,
  Phone,
  Mail,
  MapPin,
  Globe,
  Building,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  FileText,
  Key,
} from "lucide-react";
import { toast } from "sonner";

// Import custom vendor components
import { DashboardTab } from "@/components/elysniq/vendors/DashboardTab";
import { VendorsDirectoryTab } from "@/components/elysniq/vendors/VendorsDirectoryTab";
import {
  RegistrationWizard,
  OnboardDocument,
} from "@/components/elysniq/vendors/RegistrationWizard";
import { CafeteriaTab } from "@/components/elysniq/vendors/CafeteriaTab";
import { SettlementsTab } from "@/components/elysniq/vendors/SettlementsTab";
import { AnalyticsTab } from "@/components/elysniq/vendors/AnalyticsTab";
import { DocumentsTab } from "@/components/elysniq/vendors/DocumentsTab";
import { AuditLogsTab } from "@/components/elysniq/vendors/AuditLogsTab";

// Repository Layer imports
import {
  getVendors,
  saveVendor,
  deleteVendor,
  getCafeterias,
  saveCafeteria,
  deleteCafeteria,
  getSettlements,
  saveSettlement,
  getBusinessDocuments as getVendorDocuments,
  saveBusinessDocument as saveVendorDocument,
  getVendorAuditLogs,
  addVendorAuditLog,
} from "@/lib/elysniq-vendors-data";

import type {
  Vendor,
  Cafeteria,
  Settlement,
  BusinessDocument,
  VendorAuditLog,
} from "@/lib/elysniq-vendors-types";

export const Route = createFileRoute("/admin/vendors")({
  head: () => ({ meta: [{ title: "Vendor & Cafeteria Hub — ELYSNIQ" }] }),
  component: VendorsManagementPortal,
});

// Sidebar links
const nav = [
  { label: "Overview", path: "/admin", icon: <LayoutDashboard className="h-4 w-4" /> },
  { label: "Institutions", path: "/admin/institutions", icon: <Building2 className="h-4 w-4" /> },
  { label: "Vendors", path: "/admin/vendors", icon: <ChefHat className="h-4 w-4" /> },
  { label: "Menus", path: "/admin/menus", icon: <Utensils className="h-4 w-4" /> },
  { label: "Users", path: "/admin/users", icon: <Users className="h-4 w-4" /> },
  { label: "Roles", path: "/admin/roles", icon: <Shield className="h-4 w-4" /> },
  { label: "Audit logs", path: "/admin/audit", icon: <FileClock className="h-4 w-4" /> },
];

function VendorsManagementPortal() {
  const actor = { id: "super-admin-usr", name: "Super Administrator", role: "super_admin" };

  const [activeTab, setActiveTab] = useState("dashboard");
  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleTimeString());

  // Database Records state
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [cafeterias, setCafeterias] = useState<Cafeteria[]>([]);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [documents, setDocuments] = useState<BusinessDocument[]>([]);
  const [auditLogs, setAuditLogs] = useState<VendorAuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Form & view overlay states
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [selectedProfileVendor, setSelectedProfileVendor] = useState<Vendor | null>(null);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [transferOwnershipVendor, setTransferOwnershipVendor] = useState<Vendor | null>(null);
  const [transferNewOwnerName, setTransferNewOwnerName] = useState("");
  const [transferNewOwnerEmail, setTransferNewOwnerEmail] = useState("");
  const [transferNewOwnerPhone, setTransferNewOwnerPhone] = useState("");

  // Search parameters check
  const [searchQuery, setSearchQuery] = useState("");

  // Load datasets on mount
  useEffect(() => {
    const loadAllData = async () => {
      try {
        const [vList, cList, sList, dList, aList] = await Promise.all([
          getVendors(),
          getCafeterias(),
          getSettlements(),
          getVendorDocuments(),
          getVendorAuditLogs(),
        ]);
        setVendors(vList);
        setCafeterias(cList);
        setSettlements(sList);
        setDocuments(dList);
        setAuditLogs(aList);
      } catch (err) {
        console.error("Error synchronizing vendor databases:", err);
        toast.error("Offline sync error. Loaded cache values.");
      } finally {
        setLoading(false);
      }
    };
    loadAllData();
  }, []);

  const handleRefresh = async () => {
    setLoading(true);
    try {
      const [vList, cList, sList, dList, aList] = await Promise.all([
        getVendors(),
        getCafeterias(),
        getSettlements(),
        getVendorDocuments(),
        getVendorAuditLogs(),
      ]);
      setVendors(vList);
      setCafeterias(cList);
      setSettlements(sList);
      setDocuments(dList);
      setAuditLogs(aList);
      setLastUpdated(new Date().toLocaleTimeString());
      toast.success("Synchronized vendor databases successfully.");
    } catch (err) {
      toast.error("Synchronize failure. Attempting local re-route.");
    } finally {
      setLoading(false);
    }
  };

  // --- CRUD WRITING HANDLERS WITH CENTRALIZED AUDIT LOG MUTATION ---

  const handleCreateVendorComplete = async (newVendor: Vendor, attachments: OnboardDocument[]) => {
    try {
      // 1. Save vendor record
      const saved = await saveVendor(newVendor, actor);

      // 2. Add uploaded document placeholders
      const docPromises = attachments.map((att) => {
        const docId = `doc-${Math.random().toString(36).substring(2, 9)}`;
        const document: BusinessDocument = {
          id: docId,
          vendorId: newVendor.id,
          type: att.name,
          fileUrl: "https://elysniq.com/uploads/compliance_file.pdf",
          status: "pending",
          expiryDate: att.name === "business_license" ? "2027-12-31" : undefined,
          uploadedAt: new Date().toISOString(),
        };
        return saveVendorDocument(document, actor);
      });
      await Promise.all(docPromises);

      // Refresh list
      const [vList, dList, aList] = await Promise.all([
        getVendors(),
        getVendorDocuments(),
        getVendorAuditLogs(),
      ]);
      setVendors(vList);
      setDocuments(dList);
      setAuditLogs(aList);

      setIsOnboarding(false);
      toast.success(`Registered and queued ${newVendor.businessName} for compliance vetting.`);
    } catch (err) {
      toast.error("Failed onboarding transaction.");
    }
  };

  const handleEditVendorSave = async () => {
    if (!editingVendor) return;
    try {
      await saveVendor(editingVendor, actor);
      const [vList, aList] = await Promise.all([getVendors(), getVendorAuditLogs()]);
      setVendors(vList);
      setAuditLogs(aList);
      setEditingVendor(null);
      toast.success("Vendor details updated successfully.");
    } catch (err) {
      toast.error("Failed writing vendor parameters.");
    }
  };

  const handleDeleteVendor = async (vendorId: string) => {
    try {
      await deleteVendor(vendorId, actor);
      const [vList, aList] = await Promise.all([getVendors(), getVendorAuditLogs()]);
      setVendors(vList);
      setAuditLogs(aList);
      toast.success("Vendor partner deleted permanently.");
    } catch (err) {
      toast.error("Verification clearance failed during deletion.");
    }
  };

  const handleToggleVendorStatus = async (v: Vendor) => {
    const nextStatus = v.status === "active" ? "inactive" : "active";
    const updated: Vendor = {
      ...v,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    };
    try {
      await saveVendor(updated, actor);
      const [vList, aList] = await Promise.all([getVendors(), getVendorAuditLogs()]);
      setVendors(vList);
      setAuditLogs(aList);
      toast.success(`Vendor ${v.businessName} status set to ${nextStatus.toUpperCase()}`);
    } catch (err) {
      toast.error("Error changing status state.");
    }
  };

  const handleApproveVendor = async (v: Vendor) => {
    const updated: Vendor = {
      ...v,
      verificationStatus: "verified",
      status: "active",
      verificationNotes: "Approved and fully vetted by Super Admin.",
      updatedAt: new Date().toISOString(),
    };
    try {
      await saveVendor(updated, actor);
      const [vList, aList] = await Promise.all([getVendors(), getVendorAuditLogs()]);
      setVendors(vList);
      setAuditLogs(aList);
      toast.success(`Partner ${v.businessName} verified & activated successfully.`);
    } catch (err) {
      toast.error("Error verifying vendor.");
    }
  };

  const handleRejectVendor = async (v: Vendor) => {
    const updated: Vendor = {
      ...v,
      verificationStatus: "rejected",
      status: "inactive",
      verificationNotes:
        "Disqualified by Super Admin. Verification materials failed vetting guidelines.",
      updatedAt: new Date().toISOString(),
    };
    try {
      await saveVendor(updated, actor);
      const [vList, aList] = await Promise.all([getVendors(), getVendorAuditLogs()]);
      setVendors(vList);
      setAuditLogs(aList);
      toast.success(`Disqualified ${v.businessName} from active platform listings.`);
    } catch (err) {
      toast.error("Error logging decision.");
    }
  };

  const handleSaveDocument = async (doc: BusinessDocument) => {
    try {
      await saveVendorDocument(doc, actor);
      const [dList, aList] = await Promise.all([getVendorDocuments(), getVendorAuditLogs()]);
      setDocuments(dList);
      setAuditLogs(aList);
    } catch (err) {
      toast.error("Failed saving compliance file review.");
    }
  };

  const handleSaveCafeteria = async (cafe: Cafeteria) => {
    try {
      await saveCafeteria(cafe, actor);
      const [cList, aList] = await Promise.all([getCafeterias(), getVendorAuditLogs()]);
      setCafeterias(cList);
      setAuditLogs(aList);
    } catch (err) {
      toast.error("Failed committing cafeteria details.");
    }
  };

  const handleDeleteCafeteria = async (cafeId: string, vendorId: string) => {
    try {
      await deleteCafeteria(cafeId, vendorId, actor);
      const [cList, aList] = await Promise.all([getCafeterias(), getVendorAuditLogs()]);
      setCafeterias(cList);
      setAuditLogs(aList);
    } catch (err) {
      toast.error("Failed deleting cafeteria.");
    }
  };

  const handleSaveSettlement = async (settlement: Settlement) => {
    try {
      await saveSettlement(settlement, actor);
      const [sList, aList] = await Promise.all([getSettlements(), getVendorAuditLogs()]);
      setSettlements(sList);
      setAuditLogs(aList);
    } catch (err) {
      toast.error("Failed clearing settlement dispatch.");
    }
  };

  const handleTransferOwnership = async () => {
    if (!transferOwnershipVendor) return;
    if (!transferNewOwnerName || !transferNewOwnerEmail || !transferNewOwnerPhone) {
      toast.error("Please fill in all details for the new corporate assignee.");
      return;
    }

    const updated: Vendor = {
      ...transferOwnershipVendor,
      ownerName: transferNewOwnerName.trim(),
      email: transferNewOwnerEmail.trim(),
      phone: transferNewOwnerPhone.trim(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await saveVendor(updated, actor);
      // Append custom audit trace
      await addVendorAuditLog(
        "TRANSFER_OWNERSHIP",
        `Corporate franchise ownership transferred from ${transferOwnershipVendor.ownerName} to ${transferNewOwnerName}.`,
        transferOwnershipVendor.id,
        actor,
      );

      const [vList, aList] = await Promise.all([getVendors(), getVendorAuditLogs()]);
      setVendors(vList);
      setAuditLogs(aList);

      setTransferOwnershipVendor(null);
      setTransferNewOwnerName("");
      setTransferNewOwnerEmail("");
      setTransferNewOwnerPhone("");
      toast.success("Vendor franchise ownership reassigned successfully.");
    } catch (err) {
      toast.error("Failed transfer execution.");
    }
  };

  // --- CSV BULK IMPORT SIMULATOR ---
  const handleCSVImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target?.result as string;
      if (!text) return;

      try {
        const lines = text
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
        if (lines.length <= 1) {
          toast.error("CSV file contains no records.");
          return;
        }

        // Dummy validation check
        const headers = lines[0].split(",");
        if (!headers.includes("businessName") || !headers.includes("ownerName")) {
          toast.error("Invalid CSV format. Missing required headers: businessName, ownerName.");
          return;
        }

        let importedCount = 0;
        for (let i = 1; i < lines.length; i++) {
          const row = lines[i].split(",");
          if (row.length < headers.length) continue;

          // Mapping row values
          const businessName = row[headers.indexOf("businessName")]?.replace(/"/g, "") || "";
          const ownerName = row[headers.indexOf("ownerName")]?.replace(/"/g, "") || "";
          const tin = row[headers.indexOf("tin")]?.replace(/"/g, "") || `999-000-${i}`;
          const phone = row[headers.indexOf("phone")]?.replace(/"/g, "") || "+255 754 000 111";
          const email =
            row[headers.indexOf("email")]?.replace(/"/g, "") || `import-${i}@elysniq.tz`;

          if (!businessName || !ownerName) continue;

          const newV: Vendor = {
            id: `vendor-import-${Math.random().toString(36).substring(2, 8)}`,
            businessName,
            ownerName,
            registrationNumber: `REG-IMP-${i}`,
            taxNumber: tin,
            tin,
            email,
            phone,
            institution: "University of Dar es Salaam",
            country: "Tanzania",
            region: "Dar es Salaam",
            district: "Ubungo",
            city: "Dar es Salaam",
            street: "Mlimani Campus",
            postalCode: "",
            latitude: -6.7801,
            longitude: 39.2031,
            logoUrl:
              "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=128&h=128&fit=crop&q=80",
            bannerUrl:
              "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=300&fit=crop&q=80",
            description: "Bulk imported merchant profile.",
            ownerDob: "1985-01-01",
            ownerGender: "Male",
            ownerAddress: "Dar es Salaam",
            ownerIdType: "National ID",
            ownerIdNumber: "NIDA-999293",
            bankName: "CRDB Bank",
            bankBranch: "Mlimani City",
            bankAccountName: businessName,
            bankAccountNumber: "01500000000",
            mobileMoneyNumber: phone,
            preferredPaymentMethod: "bank",
            settlementFrequency: "weekly",
            verificationStatus: "verified", // Auto approve for bulk seeds
            status: "active",
            joinedDate: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

          await saveVendor(newV, actor);
          importedCount++;
        }

        const [vList, aList] = await Promise.all([getVendors(), getVendorAuditLogs()]);
        setVendors(vList);
        setAuditLogs(aList);
        toast.success(`Successfully uploaded and cleared ${importedCount} vendors.`);
      } catch (err) {
        toast.error("Failed parsing CSV file.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <ProtectedRoute roles={["super_admin", "institution_admin"]}>
      <DashboardShell nav={nav}>
        <PageTitle
          title="Vendor & Cafeteria Hub"
          subtitle="Enterprise marketplace management, multi-tenant billing clearing, and regulatory compliance audits"
          actions={
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground hidden lg:inline">
                Synced: {lastUpdated}
              </span>
              <Button
                variant="outline"
                size="icon"
                onClick={handleRefresh}
                title="Synchronize Cache"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              </Button>

              {/* Bulk import wrapper */}
              <label className="flex items-center gap-1.5 h-10 px-3 py-1 bg-muted/60 text-foreground rounded-lg border border-border cursor-pointer hover:bg-muted text-xs font-bold transition-colors">
                <Upload className="h-4 w-4 text-muted-foreground" />
                <span>Bulk Import</span>
                <input type="file" accept=".csv" onChange={handleCSVImport} className="hidden" />
              </label>

              <Button
                onClick={() => {
                  setIsOnboarding(true);
                  setSelectedProfileVendor(null);
                }}
                className="bg-brand-gradient text-primary-foreground font-black text-xs h-10 gap-1.5"
              >
                <Plus className="h-4.5 w-4.5" /> Onboard Partner
              </Button>
            </div>
          }
        />

        {/* LOADING INDICATOR MASK */}
        {loading ? (
          <div className="h-[400px] flex flex-col items-center justify-center space-y-3">
            <RefreshCw className="h-10 w-10 text-primary animate-spin" />
            <p className="text-xs font-black text-muted-foreground uppercase tracking-widest">
              Securing blockchain keys and synchronizing cache databases...
            </p>
          </div>
        ) : isOnboarding ? (
          <div className="space-y-4">
            <Button
              variant="ghost"
              onClick={() => setIsOnboarding(false)}
              className="mb-2 font-bold text-xs"
            >
              &larr; Back to Directory
            </Button>
            <RegistrationWizard
              onComplete={handleCreateVendorComplete}
              onCancel={() => setIsOnboarding(false)}
              existingBusinessNames={vendors.map((v) => v.businessName)}
              existingRegNumbers={vendors.map((v) => v.registrationNumber)}
              existingTins={vendors.map((v) => v.tin)}
            />
          </div>
        ) : (
          <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="bg-muted p-1 rounded-xl flex flex-wrap h-auto gap-1 self-start">
              <TabsTrigger value="dashboard" className="rounded-lg h-9 font-bold px-3 py-1">
                Overview
              </TabsTrigger>
              <TabsTrigger value="directory" className="rounded-lg h-9 font-bold px-3 py-1">
                Vendors Directory
              </TabsTrigger>
              <TabsTrigger value="cafeterias" className="rounded-lg h-9 font-bold px-3 py-1">
                Dining Stations
              </TabsTrigger>
              <TabsTrigger value="settlements" className="rounded-lg h-9 font-bold px-3 py-1">
                Settlements & Revenue
              </TabsTrigger>
              <TabsTrigger value="compliance" className="rounded-lg h-9 font-bold px-3 py-1">
                Documents & Audit
              </TabsTrigger>
              <TabsTrigger value="analytics" className="rounded-lg h-9 font-bold px-3 py-1">
                SLA Analytics
              </TabsTrigger>
              <TabsTrigger value="logs" className="rounded-lg h-9 font-bold px-3 py-1">
                Trace Audit Logs
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard" className="space-y-6">
              <DashboardTab
                vendors={vendors}
                cafeterias={cafeterias}
                settlements={settlements}
                lastUpdated={lastUpdated}
              />
            </TabsContent>

            <TabsContent value="directory" className="space-y-6">
              <VendorsDirectoryTab
                vendors={vendors}
                cafeterias={cafeterias}
                onViewProfile={setSelectedProfileVendor}
                onEdit={setEditingVendor}
                onDelete={handleDeleteVendor}
                onToggleStatus={handleToggleVendorStatus}
                onVerifyDocs={() => setActiveTab("compliance")}
                onManageCafeterias={() => setActiveTab("cafeterias")}
                onManageStaff={() =>
                  toast.success("Redirected to Campus Vendor Staff Management Drawer.")
                }
                onViewAnalytics={() => setActiveTab("analytics")}
                onApprove={handleApproveVendor}
                onReject={handleRejectVendor}
                isSuperAdmin={actor.role === "super_admin"}
              />
            </TabsContent>

            <TabsContent value="cafeterias" className="space-y-6">
              <CafeteriaTab
                cafeterias={cafeterias}
                vendors={vendors}
                onSaveCafeteria={handleSaveCafeteria}
                onDeleteCafeteria={handleDeleteCafeteria}
                isSuperAdmin={actor.role === "super_admin"}
                actor={actor}
              />
            </TabsContent>

            <TabsContent value="settlements" className="space-y-6">
              <SettlementsTab
                settlements={settlements}
                onSaveSettlement={handleSaveSettlement}
                isSuperAdmin={actor.role === "super_admin"}
              />
            </TabsContent>

            <TabsContent value="compliance" className="space-y-6">
              <DocumentsTab
                documents={documents}
                vendors={vendors}
                onSaveDocument={handleSaveDocument}
                isSuperAdmin={actor.role === "super_admin"}
              />
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <AnalyticsTab />
            </TabsContent>

            <TabsContent value="logs" className="space-y-6">
              <AuditLogsTab logs={auditLogs} />
            </TabsContent>
          </Tabs>
        )}

        {/* MODAL 1: FULL PROFILE MODAL OVERLAY */}
        <Dialog open={!!selectedProfileVendor} onOpenChange={() => setSelectedProfileVendor(null)}>
          <DialogContent className="max-w-3xl text-xs font-semibold">
            <DialogHeader>
              <DialogTitle>Enterprise Merchant Master Profile</DialogTitle>
              <DialogDescription>
                Full administrative directory, banking routing, and geolocation mapping profile
                files.
              </DialogDescription>
            </DialogHeader>

            {selectedProfileVendor && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-h-[480px] overflow-y-auto pr-2">
                {/* Geolocation Card */}
                <div className="md:col-span-1 space-y-4">
                  <div className="flex flex-col items-center p-4 bg-muted/40 rounded-xl border text-center">
                    {selectedProfileVendor.logoUrl ? (
                      <img
                        src={selectedProfileVendor.logoUrl}
                        alt={selectedProfileVendor.businessName}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-2xl object-cover border bg-background"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xl">
                        {selectedProfileVendor.businessName.charAt(0)}
                      </div>
                    )}
                    <h5 className="font-bold text-base mt-3 leading-tight">
                      {selectedProfileVendor.businessName}
                    </h5>
                    <p className="text-[10px] text-muted-foreground mt-0.5 uppercase tracking-wide">
                      {selectedProfileVendor.registrationNumber}
                    </p>
                    <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-none mt-3">
                      Joined {new Date(selectedProfileVendor.joinedDate).toLocaleDateString()}
                    </Badge>
                  </div>

                  <div className="p-3 bg-muted/30 rounded-xl space-y-2 border">
                    <div className="text-[10px] text-muted-foreground uppercase font-black tracking-wider flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> Map Location
                    </div>
                    <div className="font-bold text-foreground">
                      {selectedProfileVendor.street}, {selectedProfileVendor.city}
                    </div>
                    <div className="font-mono text-[10px] text-muted-foreground mt-0.5">
                      GPS: {selectedProfileVendor.latitude}, {selectedProfileVendor.longitude}
                    </div>
                    <div className="h-28 rounded-lg bg-zinc-200/60 overflow-hidden relative border border-border/60">
                      <iframe
                        src={`https://maps.google.com/maps?q=${selectedProfileVendor.latitude},${selectedProfileVendor.longitude}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                        className="w-full h-full border-none filter contrast-125 saturate-125"
                        referrerPolicy="no-referrer"
                        title="Vendor Geolocation"
                      />
                    </div>
                  </div>
                </div>

                {/* Primary fields */}
                <div className="md:col-span-2 space-y-6">
                  {/* Contact details */}
                  <div className="space-y-2.5">
                    <h6 className="font-bold border-b pb-1.5 text-foreground flex items-center gap-1.5">
                      <User className="h-4 w-4 text-primary" /> Core Ownership & Contacts
                    </h6>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-[10px] text-muted-foreground uppercase">
                          Managing Director
                        </div>
                        <div className="font-bold text-foreground text-xs mt-0.5">
                          {selectedProfileVendor.ownerName}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-muted-foreground uppercase">
                          Official Email
                        </div>
                        <div className="font-bold text-foreground text-xs mt-0.5 flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5" /> {selectedProfileVendor.email}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-muted-foreground uppercase">
                          TIN Number
                        </div>
                        <div className="font-bold text-foreground text-xs mt-0.5 font-mono">
                          {selectedProfileVendor.tin}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-muted-foreground uppercase">
                          Contact Hotline
                        </div>
                        <div className="font-bold text-foreground text-xs mt-0.5 flex items-center gap-1 font-mono">
                          <Phone className="h-3.5 w-3.5" /> {selectedProfileVendor.phone}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Address coordinates */}
                  <div className="space-y-2.5">
                    <h6 className="font-bold border-b pb-1.5 text-foreground flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-primary" /> Branch & Facility Geolocation
                    </h6>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-[10px] text-muted-foreground uppercase">
                          Assigned Institution
                        </div>
                        <div className="font-bold text-foreground text-xs mt-0.5">
                          {selectedProfileVendor.institution}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-muted-foreground uppercase">
                          District / Region
                        </div>
                        <div className="font-bold text-foreground text-xs mt-0.5">
                          {selectedProfileVendor.district} / {selectedProfileVendor.region}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Financial coordinates */}
                  <div className="space-y-2.5">
                    <h6 className="font-bold border-b pb-1.5 text-foreground flex items-center gap-1.5">
                      <Key className="h-4 w-4 text-primary" /> Banking Routing Coordinates
                    </h6>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-[10px] text-muted-foreground uppercase">
                          Financial Partner Bank
                        </div>
                        <div className="font-bold text-foreground text-xs mt-0.5">
                          {selectedProfileVendor.bankName}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-muted-foreground uppercase">
                          Preferred Channel
                        </div>
                        <div className="font-bold text-foreground text-xs mt-0.5 capitalize">
                          {selectedProfileVendor.preferredPaymentMethod?.replace("_", " ")}
                        </div>
                      </div>
                      <div className="col-span-2">
                        <div className="text-[10px] text-muted-foreground uppercase">
                          Account Name & Number
                        </div>
                        <div className="font-bold text-foreground text-xs mt-0.5">
                          {selectedProfileVendor.bankAccountName} —{" "}
                          <span className="font-mono text-primary font-black select-all">
                            {selectedProfileVendor.bankAccountNumber}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Compliance check notes */}
                  <div className="p-3 bg-muted/40 rounded-xl space-y-1.5 border">
                    <div className="text-[10px] text-muted-foreground uppercase font-black flex items-center gap-1">
                      <AlertTriangle className="h-4 w-4 text-primary" /> Internal Compliance Vetting
                      Notes
                    </div>
                    <p className="text-[11px] leading-relaxed text-muted-foreground">
                      {selectedProfileVendor.verificationNotes ||
                        "No compliance vetting notes logged yet."}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <DialogFooter className="bg-muted/10 p-3 -m-6 mt-4 border-t border-border/30 rounded-b-lg">
              {actor.role === "super_admin" && selectedProfileVendor && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setTransferOwnershipVendor(selectedProfileVendor);
                    setSelectedProfileVendor(null);
                  }}
                  className="mr-auto font-bold text-xs"
                >
                  Transfer Corporate Ownership
                </Button>
              )}
              <Button
                onClick={() => setSelectedProfileVendor(null)}
                className="bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs"
              >
                Dismiss Profile
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* MODAL 2: TRANSFER CORPORATE OWNERSHIP OVERLAY */}
        <Dialog
          open={!!transferOwnershipVendor}
          onOpenChange={() => setTransferOwnershipVendor(null)}
        >
          <DialogContent className="max-w-md text-xs font-semibold">
            <DialogHeader>
              <DialogTitle>Transfer Franchise Corporate Ownership</DialogTitle>
              <DialogDescription>
                Assign primary merchant responsibilities, bank routing access, and regulatory
                compliance clearance to a new director.
              </DialogDescription>
            </DialogHeader>

            {transferOwnershipVendor && (
              <div className="space-y-4">
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex gap-2 text-[11px] text-rose-600 font-medium">
                  <Shield className="h-4.5 w-4.5 shrink-0" />
                  <p>
                    <strong>Security Alert:</strong> Transferring corporate ownership instantly
                    revokes the active director's session access credentials and alters payout
                    routing configurations.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">New Owner Full Name *</Label>
                  <Input
                    placeholder="e.g. Flora Ndewiro"
                    value={transferNewOwnerName}
                    onChange={(e) => setTransferNewOwnerName(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">New Owner Email Address *</Label>
                  <Input
                    type="email"
                    placeholder="e.g. flora@mlimanigourmet.co.tz"
                    value={transferNewOwnerEmail}
                    onChange={(e) => setTransferNewOwnerEmail(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">New Owner Phone Number *</Label>
                  <Input
                    placeholder="e.g. +255 754 000 222"
                    value={transferNewOwnerPhone}
                    onChange={(e) => setTransferNewOwnerPhone(e.target.value)}
                  />
                </div>
              </div>
            )}

            <DialogFooter className="bg-muted/10 p-3 -m-6 mt-4 border-t border-border/30 rounded-b-lg">
              <Button
                variant="ghost"
                onClick={() => setTransferOwnershipVendor(null)}
                className="font-semibold text-xs"
              >
                Cancel
              </Button>
              <Button
                onClick={handleTransferOwnership}
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs"
              >
                Execute Franchise Transfer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* MODAL 3: EDIT GENERAL VENDOR INFORMATION */}
        <Dialog open={!!editingVendor} onOpenChange={() => setEditingVendor(null)}>
          <DialogContent className="max-w-xl text-xs font-semibold">
            <DialogHeader>
              <DialogTitle>Edit Partner Information</DialogTitle>
              <DialogDescription>
                Modify active registered partner directories, phone lines, and email coordinates.
              </DialogDescription>
            </DialogHeader>

            {editingVendor && (
              <div className="grid grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-2">
                <div className="space-y-1.5 col-span-2">
                  <Label className="text-xs">Business Name</Label>
                  <Input
                    value={editingVendor.businessName}
                    onChange={(e) =>
                      setEditingVendor({ ...editingVendor, businessName: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Managing Director</Label>
                  <Input
                    value={editingVendor.ownerName}
                    onChange={(e) =>
                      setEditingVendor({ ...editingVendor, ownerName: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">TRA TIN Number</Label>
                  <Input
                    value={editingVendor.tin}
                    onChange={(e) => setEditingVendor({ ...editingVendor, tin: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Business Email</Label>
                  <Input
                    value={editingVendor.email}
                    onChange={(e) => setEditingVendor({ ...editingVendor, email: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Business Phone Line</Label>
                  <Input
                    value={editingVendor.phone}
                    onChange={(e) => setEditingVendor({ ...editingVendor, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5 col-span-2">
                  <Label className="text-xs">Physical Street Address</Label>
                  <Input
                    value={editingVendor.street}
                    onChange={(e) => setEditingVendor({ ...editingVendor, street: e.target.value })}
                  />
                </div>
              </div>
            )}

            <DialogFooter className="bg-muted/10 p-3 -m-6 mt-4 border-t border-border/30 rounded-b-lg">
              <Button
                variant="ghost"
                onClick={() => setEditingVendor(null)}
                className="font-semibold text-xs"
              >
                Cancel
              </Button>
              <Button
                onClick={handleEditVendorSave}
                className="bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs"
              >
                Commit Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DashboardShell>
    </ProtectedRoute>
  );
}
