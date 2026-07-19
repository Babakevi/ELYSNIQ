import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Search,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Calendar,
  ShieldCheck,
  Building,
  ArrowUpRight,
  Eye,
  FileSignature,
} from "lucide-react";
import { toast } from "sonner";
import type { BusinessDocument, Vendor } from "@/lib/elysniq-vendors-types";

interface DocumentsTabProps {
  documents: BusinessDocument[];
  vendors: Vendor[];
  onSaveDocument: (doc: BusinessDocument) => void;
  isSuperAdmin: boolean;
}

export function DocumentsTab({
  documents,
  vendors,
  onSaveDocument,
  isSuperAdmin,
}: DocumentsTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [selectedDoc, setSelectedDoc] = useState<BusinessDocument | null>(null);

  // Review states for audit dialog
  const [status, setStatus] = useState<"verified" | "rejected" | "under_review">("verified");
  const [rejectionReason, setRejectionReason] = useState("");
  const [nextInspectionDate, setNextInspectionDate] = useState("");

  const filteredDocs = useMemo(() => {
    return documents.filter((d) => {
      const query = searchQuery.toLowerCase().trim();
      const vendor = vendors.find((v) => v.id === d.vendorId);
      const vendorName = vendor ? vendor.businessName.toLowerCase() : "";

      const matchesSearch =
        !query ||
        vendorName.includes(query) ||
        d.id.toLowerCase().includes(query) ||
        d.type.toLowerCase().includes(query);

      const matchesType = filterType === "all" || d.type === filterType;

      return matchesSearch && matchesType;
    });
  }, [documents, vendors, searchQuery, filterType]);

  const getDocTypeLabel = (type: BusinessDocument["type"]) => {
    switch (type) {
      case "business_license":
        return "BRELA Business License";
      case "tin_certificate":
        return "TRA TIN Certificate";
      case "tax_clearance":
        return "TRA Tax Clearance Cert";
      case "bank_confirmation":
        return "Bank Letter Confirmation";
      case "owner_id":
        return "Primary Director ID";
      default:
        return type;
    }
  };

  const getStatusBadge = (status: BusinessDocument["status"]) => {
    switch (status) {
      case "verified":
        return (
          <Badge className="bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 border-none font-black gap-1">
            <CheckCircle className="h-3.5 w-3.5" /> Approved
          </Badge>
        );
      case "under_review":
        return (
          <Badge className="bg-blue-500/15 text-blue-600 hover:bg-blue-500/25 border-none font-black gap-1">
            <Clock className="h-3.5 w-3.5" /> Under Audit
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 border-none font-black gap-1">
            <Clock className="h-3.5 w-3.5 animate-pulse" /> Pending
          </Badge>
        );
      case "rejected":
        return (
          <Badge className="bg-rose-500/15 text-rose-600 hover:bg-rose-500/25 border-none font-black gap-1">
            <XCircle className="h-3.5 w-3.5" /> Rejected
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getExpiryBadge = (expiryStr: string) => {
    if (!expiryStr) return <span className="text-muted-foreground italic">N/A</span>;
    const expiry = new Date(expiryStr);
    const now = new Date();
    const diffTime = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) {
      return (
        <Badge className="bg-rose-600 text-white font-bold gap-1 animate-pulse">
          <AlertTriangle className="h-3 w-3" /> EXPIRED
        </Badge>
      );
    } else if (diffDays <= 30) {
      return (
        <Badge className="bg-amber-500 text-white font-bold gap-1">
          <Clock className="h-3 w-3" /> EXPIRES IN {diffDays} DAYS
        </Badge>
      );
    } else {
      return (
        <Badge variant="outline" className="text-emerald-600 border-emerald-500/30 font-bold gap-1">
          <CheckCircle className="h-3 w-3" /> VALID ({diffDays} Days left)
        </Badge>
      );
    }
  };

  const handleStartReview = (doc: BusinessDocument) => {
    setSelectedDoc(doc);
    setStatus(doc.status === "pending" ? "verified" : doc.status);
    setRejectionReason(doc.rejectionReason || "");
    setNextInspectionDate("");
  };

  const handleSaveReview = () => {
    if (!selectedDoc) return;

    if (status === "rejected" && !rejectionReason) {
      toast.error("Please supply a rejection audit reason.");
      return;
    }

    const updated: BusinessDocument = {
      ...selectedDoc,
      status,
      rejectionReason: status === "rejected" ? rejectionReason : "",
      nextInspectionDate: nextInspectionDate || undefined,
    };

    onSaveDocument(updated);
    setSelectedDoc(null);
    toast.success(`Document compliance review logged successfully.`);
  };

  return (
    <div className="space-y-6 animate-fade-in text-xs font-semibold">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-muted/20 p-4 rounded-xl border border-border/40">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search documents by partner name, ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 w-full"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="h-10 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs font-bold"
          >
            <option value="all">All Document Types</option>
            <option value="business_license">BRELA Business License</option>
            <option value="tin_certificate">TRA TIN Certificate</option>
            <option value="tax_clearance">TRA Tax Clearance</option>
            <option value="bank_confirmation">Bank Confirmation</option>
            <option value="owner_id">Director National ID</option>
          </select>
        </div>
      </div>

      {/* Documents Grid Table */}
      <div className="rounded-xl border border-border bg-card shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/30 text-xs font-black tracking-wider text-muted-foreground uppercase">
                <th className="p-4">Document Details</th>
                <th className="p-4">Vendor Partner</th>
                <th className="p-4">Expiry Tracking</th>
                <th className="p-4">Compliance Status</th>
                <th className="p-4">Inspection Schedules</th>
                {isSuperAdmin && <th className="p-4 text-center">Compliance Audit</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {filteredDocs.length > 0 ? (
                filteredDocs.map((d) => {
                  const v = vendors.find((vend) => vend.id === d.vendorId);
                  return (
                    <tr key={d.id} className="hover:bg-muted/10 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-2.5">
                          <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <FileText className="h-5 w-5" />
                          </div>
                          <div>
                            <div className="font-bold text-sm text-foreground">
                              {getDocTypeLabel(d.type)}
                            </div>
                            <div className="text-[10px] text-muted-foreground font-mono mt-0.5">
                              ID: {d.id} | Attached file.pdf
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="font-bold text-foreground">
                          {v ? v.businessName : "Unknown"}
                        </div>
                        <div className="text-[10px] text-muted-foreground uppercase font-mono mt-0.5">
                          ID: {d.vendorId}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="space-y-1">
                          <div className="text-muted-foreground flex items-center gap-1 font-mono">
                            <Calendar className="h-3.5 w-3.5" /> Expires: {d.expiryDate || "Never"}
                          </div>
                          {d.expiryDate && <div>{getExpiryBadge(d.expiryDate)}</div>}
                        </div>
                      </td>
                      <td className="p-4">{getStatusBadge(d.status)}</td>
                      <td className="p-4 text-muted-foreground font-mono">
                        {d.nextInspectionDate ? (
                          <Badge className="bg-blue-600 text-white font-black gap-1">
                            <Calendar className="h-3.5 w-3.5" /> Next: {d.nextInspectionDate}
                          </Badge>
                        ) : (
                          <span className="italic">Not scheduled</span>
                        )}
                      </td>
                      {isSuperAdmin && (
                        <td className="p-4 text-center">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleStartReview(d)}
                            className="gap-1.5 font-bold text-primary border-primary/20 hover:bg-primary/5"
                          >
                            <FileSignature className="h-4 w-4" /> Audit Doc
                          </Button>
                        </td>
                      )}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <FileText className="h-8 w-8 text-muted-foreground/50" />
                      <p className="font-semibold">No registered compliance folders.</p>
                      <p className="text-[11px]">
                        Upload mandatory files during vendor onboarding.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DOCUMENT AUDITOR DIALOG REVIEW */}
      <Dialog open={!!selectedDoc} onOpenChange={() => setSelectedDoc(null)}>
        <DialogContent className="max-w-md text-xs font-semibold">
          <DialogHeader>
            <DialogTitle>Compliance Document Audit Review</DialogTitle>
            <DialogDescription>
              Validate BRELA registration forms, TRA certifications, and schedule onsite sanitation
              audits.
            </DialogDescription>
          </DialogHeader>

          {selectedDoc && (
            <div className="space-y-4">
              <div className="p-3 bg-muted/40 rounded-xl space-y-1.5">
                <div className="text-[10px] text-muted-foreground uppercase font-black">
                  Validating Document
                </div>
                <div className="font-bold text-sm text-foreground">
                  {getDocTypeLabel(selectedDoc.type)}
                </div>
                <div className="text-[10px] text-muted-foreground font-mono">
                  Partner Entity ID: {selectedDoc.vendorId}
                </div>
              </div>

              {/* Status Select */}
              <div className="space-y-1.5">
                <Label className="text-xs">Compliance Audit Decision *</Label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as BusinessDocument["status"])}
                  className="w-full h-10 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs font-bold"
                >
                  <option value="verified">Approve Compliance (Verified)</option>
                  <option value="under_review">Mark Under Review (Further Inspection)</option>
                  <option value="rejected">Reject & Request Re-upload</option>
                </select>
              </div>

              {/* Rejection comment */}
              {status === "rejected" && (
                <div className="space-y-1.5 animate-fade-in">
                  <Label className="text-xs">Rejection Justification *</Label>
                  <Textarea
                    placeholder="Specify BRELA stamp discrepancies, expiry failures, low resolution file, etc."
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    required
                  />
                </div>
              )}

              {/* Physical Health and safety inspection date */}
              <div className="space-y-1.5">
                <Label className="text-xs">
                  Schedule On-site Sanitation/Health Inspection Date (Optional)
                </Label>
                <Input
                  type="date"
                  value={nextInspectionDate}
                  onChange={(e) => setNextInspectionDate(e.target.value)}
                />
              </div>
            </div>
          )}

          <DialogFooter className="bg-muted/10 p-3 -m-6 mt-4 border-t border-border/30 rounded-b-lg">
            <Button
              variant="ghost"
              onClick={() => setSelectedDoc(null)}
              className="font-semibold text-xs"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveReview}
              className="bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs"
            >
              Log Verification Decision
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
