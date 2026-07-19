import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  SlidersHorizontal,
  MoreVertical,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Building,
  User,
  Eye,
  Edit2,
  Trash2,
  FileText,
  Activity,
  Utensils,
  Ban,
  ShieldCheck,
  Building2,
  MapPin,
  RefreshCw,
} from "lucide-react";
import type { Vendor, Cafeteria } from "@/lib/elysniq-vendors-types";

interface VendorsDirectoryTabProps {
  vendors: Vendor[];
  cafeterias: Cafeteria[];
  onViewProfile: (v: Vendor) => void;
  onEdit: (v: Vendor) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (v: Vendor) => void;
  onVerifyDocs: (v: Vendor) => void;
  onManageCafeterias: (v: Vendor) => void;
  onManageStaff: (v: Vendor) => void;
  onViewAnalytics: (v: Vendor) => void;
  onApprove: (v: Vendor) => void;
  onReject: (v: Vendor) => void;
  isSuperAdmin: boolean;
}

export function VendorsDirectoryTab({
  vendors,
  cafeterias,
  onViewProfile,
  onEdit,
  onDelete,
  onToggleStatus,
  onVerifyDocs,
  onManageCafeterias,
  onManageStaff,
  onViewAnalytics,
  onApprove,
  onReject,
  isSuperAdmin,
}: VendorsDirectoryTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterVerification, setFilterVerification] = useState<string>("all");
  const [filterInstitution, setFilterInstitution] = useState<string>("all");
  const [filterCity, setFilterCity] = useState<string>("all");

  const uniqueInstitutions = useMemo(() => {
    return Array.from(new Set(vendors.map((v) => v.institution).filter(Boolean)));
  }, [vendors]);

  const uniqueCities = useMemo(() => {
    return Array.from(new Set(vendors.map((v) => v.city).filter(Boolean)));
  }, [vendors]);

  const filteredVendors = useMemo(() => {
    return vendors.filter((v) => {
      // 1. Search Query
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        v.businessName.toLowerCase().includes(query) ||
        v.ownerName.toLowerCase().includes(query) ||
        v.tin.toLowerCase().includes(query) ||
        v.registrationNumber.toLowerCase().includes(query) ||
        v.email.toLowerCase().includes(query) ||
        v.phone.includes(query) ||
        v.institution.toLowerCase().includes(query);

      // 2. Filters
      const matchesStatus = filterStatus === "all" || v.status === filterStatus;
      const matchesVerification =
        filterVerification === "all" || v.verificationStatus === filterVerification;
      const matchesInstitution = filterInstitution === "all" || v.institution === filterInstitution;
      const matchesCity = filterCity === "all" || v.city === filterCity;

      return (
        matchesSearch && matchesStatus && matchesVerification && matchesInstitution && matchesCity
      );
    });
  }, [vendors, searchQuery, filterStatus, filterVerification, filterInstitution, filterCity]);

  const getCafeCount = (vendorId: string) => {
    return cafeterias.filter((c) => c.vendorId === vendorId).length;
  };

  const getVerificationBadge = (status: Vendor["verificationStatus"]) => {
    switch (status) {
      case "verified":
        return (
          <Badge className="bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 border-none font-bold text-xs gap-1">
            <CheckCircle className="h-3 w-3" /> Verified
          </Badge>
        );
      case "under_review":
        return (
          <Badge className="bg-blue-500/15 text-blue-600 hover:bg-blue-500/25 border-none font-bold text-xs gap-1 animate-pulse">
            <RefreshCw className="h-3 w-3 animate-spin" /> In Review
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 border-none font-bold text-xs gap-1">
            <Clock className="h-3 w-3" /> Pending
          </Badge>
        );
      case "rejected":
        return (
          <Badge className="bg-rose-500/15 text-rose-600 hover:bg-rose-500/25 border-none font-bold text-xs gap-1">
            <XCircle className="h-3 w-3" /> Rejected
          </Badge>
        );
      case "suspended":
        return (
          <Badge className="bg-zinc-500/15 text-zinc-600 hover:bg-zinc-500/25 border-none font-bold text-xs gap-1">
            <Ban className="h-3 w-3" /> Suspended
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getStatusBadge = (status: Vendor["status"]) => {
    switch (status) {
      case "active":
        return <Badge className="bg-emerald-500 text-white font-bold text-xs">Active</Badge>;
      case "inactive":
        return (
          <Badge variant="secondary" className="font-bold text-xs">
            Inactive
          </Badge>
        );
      case "suspended":
        return <Badge className="bg-rose-600 text-white font-bold text-xs">Suspended</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const clearFilters = () => {
    setFilterStatus("all");
    setFilterVerification("all");
    setFilterInstitution("all");
    setFilterCity("all");
    setSearchQuery("");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Search and Filters Controls */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 bg-muted/30 p-4 rounded-xl border border-border/40">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by vendor, owner, TIN, VRN, phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10 w-full"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={showFilters ? "secondary" : "outline"}
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="h-10 gap-2 font-semibold"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
            {(filterStatus !== "all" ||
              filterVerification !== "all" ||
              filterInstitution !== "all" ||
              filterCity !== "all") && (
              <Badge className="ml-1 bg-primary text-primary-foreground h-5 w-5 rounded-full p-0 flex items-center justify-center text-[10px]">
                !
              </Badge>
            )}
          </Button>
          {(filterStatus !== "all" ||
            filterVerification !== "all" ||
            filterInstitution !== "all" ||
            filterCity !== "all" ||
            searchQuery) && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="h-10 font-medium">
              Clear All
            </Button>
          )}
        </div>
      </div>

      {/* Expanded filters panel */}
      {showFilters && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl border border-border/60 bg-card shadow-soft animate-fade-in text-xs font-semibold">
          <div className="space-y-1.5">
            <span className="text-muted-foreground">Business Status</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full h-9 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="text-muted-foreground">Compliance Verification</span>
            <select
              value={filterVerification}
              onChange={(e) => setFilterVerification(e.target.value)}
              className="w-full h-9 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs"
            >
              <option value="all">All Verification</option>
              <option value="pending">Pending</option>
              <option value="under_review">In Review</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="text-muted-foreground">Assigned Institution</span>
            <select
              value={filterInstitution}
              onChange={(e) => setFilterInstitution(e.target.value)}
              className="w-full h-9 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs"
            >
              <option value="all">All Institutions</option>
              {uniqueInstitutions.map((inst) => (
                <option key={inst} value={inst}>
                  {inst}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="text-muted-foreground">City</span>
            <select
              value={filterCity}
              onChange={(e) => setFilterCity(e.target.value)}
              className="w-full h-9 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs"
            >
              <option value="all">All Cities</option>
              {uniqueCities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Directory Table Grid */}
      <div className="rounded-xl border border-border bg-card shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/30 text-xs font-black tracking-wider text-muted-foreground uppercase">
                <th className="p-4 w-12">Logo</th>
                <th className="p-4">Business & Owner</th>
                <th className="p-4 hidden lg:table-cell">Reg & TIN</th>
                <th className="p-4">Contact</th>
                <th className="p-4 hidden md:table-cell">Institution</th>
                <th className="p-4">Cafes</th>
                <th className="p-4">Verification</th>
                <th className="p-4">Status</th>
                <th className="p-4 w-12 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {filteredVendors.length > 0 ? (
                filteredVendors.map((v) => (
                  <tr key={v.id} className="hover:bg-muted/10 transition-colors">
                    <td className="p-4">
                      {v.logoUrl ? (
                        <img
                          src={v.logoUrl}
                          alt={v.businessName}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-xl object-cover border border-border bg-muted"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                          {v.businessName.charAt(0)}
                        </div>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-sm text-foreground">{v.businessName}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <User className="h-3.5 w-3.5 shrink-0" /> {v.ownerName}
                      </div>
                    </td>
                    <td className="p-4 hidden lg:table-cell space-y-1">
                      <div>
                        <span className="text-[10px] text-muted-foreground uppercase font-mono mr-1">
                          TIN:
                        </span>
                        <span className="font-mono">{v.tin}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted-foreground uppercase font-mono mr-1">
                          VRN:
                        </span>
                        <span className="font-mono text-muted-foreground">
                          {v.registrationNumber}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 space-y-0.5">
                      <div className="font-medium text-foreground">{v.email}</div>
                      <div className="text-muted-foreground font-mono">{v.phone}</div>
                    </td>
                    <td className="p-4 hidden md:table-cell">
                      <div className="flex items-center gap-1.5 font-medium text-foreground">
                        <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
                        <span className="truncate max-w-[150px]">{v.institution}</span>
                      </div>
                      <div className="text-muted-foreground flex items-center gap-1 mt-0.5 text-[10px]">
                        <MapPin className="h-3 w-3" /> {v.city}, {v.region}
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge variant="outline" className="gap-1 font-bold">
                        <Utensils className="h-3.5 w-3.5 text-primary" /> {getCafeCount(v.id)}
                      </Badge>
                    </td>
                    <td className="p-4">{getVerificationBadge(v.verificationStatus)}</td>
                    <td className="p-4">{getStatusBadge(v.status)}</td>
                    <td className="p-4 text-center">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-52">
                          <DropdownMenuLabel>Vendor Operations</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => onViewProfile(v)}>
                            <Eye className="h-4 w-4 mr-2" /> View Full Profile
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onViewAnalytics(v)}>
                            <Activity className="h-4 w-4 mr-2" /> View Analytics
                          </DropdownMenuItem>

                          <DropdownMenuSeparator />
                          <DropdownMenuLabel>Compliance</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => onVerifyDocs(v)}>
                            <FileText className="h-4 w-4 mr-2" /> Verify Documents
                          </DropdownMenuItem>
                          {isSuperAdmin && v.verificationStatus === "pending" && (
                            <>
                              <DropdownMenuItem
                                onClick={() => onApprove(v)}
                                className="text-emerald-600 focus:text-emerald-600"
                              >
                                <CheckCircle className="h-4 w-4 mr-2" /> Approve Vendor
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => onReject(v)}
                                className="text-rose-600 focus:text-rose-600"
                              >
                                <XCircle className="h-4 w-4 mr-2" /> Reject Vendor
                              </DropdownMenuItem>
                            </>
                          )}

                          <DropdownMenuSeparator />
                          <DropdownMenuLabel>Configurations</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => onManageCafeterias(v)}>
                            <Utensils className="h-4 w-4 mr-2" /> Manage Cafeterias
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onManageStaff(v)}>
                            <User className="h-4 w-4 mr-2" /> Manage Staff
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onEdit(v)}>
                            <Edit2 className="h-4 w-4 mr-2" /> Edit Information
                          </DropdownMenuItem>

                          {isSuperAdmin && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => onToggleStatus(v)}>
                                <Ban className="h-4 w-4 mr-2 text-rose-500" /> Toggle Status
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  if (
                                    confirm(
                                      `Are you absolutely sure you want to delete ${v.businessName}? This is permanent.`,
                                    )
                                  ) {
                                    onDelete(v.id);
                                  }
                                }}
                                className="text-destructive focus:text-destructive focus:bg-destructive/10"
                              >
                                <Trash2 className="h-4 w-4 mr-2" /> Delete Vendor
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-muted-foreground">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <AlertTriangle className="h-8 w-8 text-muted-foreground/60" />
                      <p className="font-semibold">No vendor matches found</p>
                      <p className="text-xs">Try clearing your filters or adjustment parameters.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
