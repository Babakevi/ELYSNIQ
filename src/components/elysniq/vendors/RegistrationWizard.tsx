import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Building2,
  User,
  MapPin,
  DollarSign,
  FileText,
  Check,
  AlertTriangle,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import type { Vendor } from "@/lib/elysniq-vendors-types";

export interface OnboardDocument {
  name: string;
  file: File | null;
}

interface RegistrationWizardProps {
  onComplete: (vendor: Vendor, documents: OnboardDocument[]) => void;
  onCancel: () => void;
  existingBusinessNames: string[];
  existingRegNumbers: string[];
  existingTins: string[];
}

export function RegistrationWizard({
  onComplete,
  onCancel,
  existingBusinessNames,
  existingRegNumbers,
  existingTins,
}: RegistrationWizardProps) {
  const [step, setStep] = useState(1);

  // Form States
  const [businessName, setBusinessName] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [taxNumber, setTaxNumber] = useState("");
  const [tin, setTin] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [institution, setInstitution] = useState("University of Dar es Salaam");
  const [description, setDescription] = useState("");

  const [ownerName, setOwnerName] = useState("");
  const [ownerDob, setOwnerDob] = useState("");
  const [ownerGender, setOwnerGender] = useState("Male");
  const [ownerAddress, setOwnerAddress] = useState("");
  const [ownerIdType, setOwnerIdType] = useState("National ID");
  const [ownerIdNumber, setOwnerIdNumber] = useState("");

  const [country, setCountry] = useState("Tanzania");
  const [region, setRegion] = useState("Dar es Salaam");
  const [district, setDistrict] = useState("Ubungo");
  const [city, setCity] = useState("Dar es Salaam");
  const [street, setStreet] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [latitude, setLatitude] = useState(-6.7801);
  const [longitude, setLongitude] = useState(39.2031);

  const [bankName, setBankName] = useState("CRDB Bank");
  const [bankBranch, setBankBranch] = useState("");
  const [bankAccountName, setBankAccountName] = useState("");
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  const [mobileMoneyNumber, setMobileMoneyNumber] = useState("");
  const [preferredPaymentMethod, setPreferredPaymentMethod] = useState<"bank" | "mobile_money">(
    "bank",
  );
  const [settlementFrequency, setSettlementFrequency] = useState<"daily" | "weekly" | "monthly">(
    "weekly",
  );

  // Document attachments simulation
  const [docBusinessLicense, setDocBusinessLicense] = useState<File | null>(null);
  const [docTinCert, setDocTinCert] = useState<File | null>(null);
  const [docTaxClearance, setDocTaxClearance] = useState<File | null>(null);
  const [docBankConfirm, setDocBankConfirm] = useState<File | null>(null);
  const [docOwnerId, setDocOwnerId] = useState<File | null>(null);

  // Validation
  const validateStep = () => {
    if (step === 1) {
      if (!businessName || !registrationNumber || !tin || !email || !phone) {
        toast.error("Please fill in all required fields in Step 1.");
        return false;
      }
      if (existingBusinessNames.includes(businessName.trim())) {
        toast.error("Business Name is already registered.");
        return false;
      }
      if (existingRegNumbers.includes(registrationNumber.trim())) {
        toast.error("Registration Number is already registered.");
        return false;
      }
      if (existingTins.includes(tin.trim())) {
        toast.error("TIN is already registered.");
        return false;
      }
      if (!email.includes("@")) {
        toast.error("Invalid email address.");
        return false;
      }
    } else if (step === 2) {
      if (!ownerName || !ownerDob || !ownerAddress || !ownerIdNumber) {
        toast.error("Please fill in all owner fields in Step 2.");
        return false;
      }
    } else if (step === 3) {
      if (!street) {
        toast.error("Please specify your physical street address.");
        return false;
      }
    } else if (step === 4) {
      if (preferredPaymentMethod === "bank" && (!bankAccountNumber || !bankAccountName)) {
        toast.error("Please fill in your banking coordinates.");
        return false;
      }
      if (preferredPaymentMethod === "mobile_money" && !mobileMoneyNumber) {
        toast.error("Please provide your mobile money wallet number.");
        return false;
      }
    } else if (step === 5) {
      // Mandated documents
      if (!docBusinessLicense || !docTinCert || !docOwnerId) {
        toast.error("Please upload the required compliance files: License, TIN, and Owner ID.");
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep()) {
      setStep(step + 1);
    }
  };

  const handlePrev = () => {
    setStep(step - 1);
  };

  const handleSubmit = () => {
    if (!validateStep()) return;

    // Build unique vendor object
    const vendorId = `vendor-${Math.random().toString(36).substring(2, 9)}`;
    const newVendor: Vendor = {
      id: vendorId,
      businessName: businessName.trim(),
      ownerName: ownerName.trim(),
      registrationNumber: registrationNumber.trim(),
      taxNumber: taxNumber.trim() || tin.trim(),
      tin: tin.trim(),
      email: email.trim(),
      phone: phone.trim(),
      institution,
      country,
      region,
      district,
      city,
      street,
      postalCode,
      latitude,
      longitude,
      logoUrl:
        "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=128&h=128&fit=crop&q=80", // standard gourmet fallback logo
      bannerUrl:
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=300&fit=crop&q=80",
      description,
      ownerDob,
      ownerGender,
      ownerAddress,
      ownerIdType,
      ownerIdNumber,
      bankName,
      bankBranch,
      bankAccountName,
      bankAccountNumber,
      mobileMoneyNumber,
      preferredPaymentMethod,
      settlementFrequency,
      verificationStatus: "pending",
      status: "inactive",
      verificationNotes: "Awaiting Super Admin checklist audit.",
      joinedDate: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Construct dummy document files lists
    const uploadedDocs = [
      { name: "business_license", file: docBusinessLicense },
      { name: "tin_certificate", file: docTinCert },
      { name: "tax_clearance", file: docTaxClearance },
      { name: "bank_confirmation", file: docBankConfirm },
      { name: "owner_id", file: docOwnerId },
    ].filter((x) => x.file !== null);

    onComplete(newVendor, uploadedDocs);
  };

  return (
    <Card className="max-w-4xl mx-auto shadow-md border-border/80">
      <CardHeader className="bg-muted/30 border-b border-border/40 p-6">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-xl font-bold text-foreground">
              New Vendor Onboarding Portal
            </CardTitle>
            <CardDescription>
              Enterprise verification and multi-tenant billing workspace enrollment.
            </CardDescription>
          </div>
          <Badge className="bg-primary text-primary-foreground font-black">Step {step} of 5</Badge>
        </div>

        {/* Horizontal Process Steps Bar */}
        <div className="grid grid-cols-5 gap-2 mt-6">
          {[
            { label: "Business", icon: <Building2 className="h-4 w-4" /> },
            { label: "Owner", icon: <User className="h-4 w-4" /> },
            { label: "Address", icon: <MapPin className="h-4 w-4" /> },
            { label: "Financial", icon: <DollarSign className="h-4 w-4" /> },
            { label: "Uploads", icon: <FileText className="h-4 w-4" /> },
          ].map((s, idx) => {
            const stepNum = idx + 1;
            const isActive = step === stepNum;
            const isCompleted = step > stepNum;
            return (
              <div
                key={s.label}
                className={`flex flex-col items-center p-2 rounded-xl border text-center transition-all ${
                  isActive
                    ? "bg-primary/10 border-primary text-primary font-bold"
                    : isCompleted
                      ? "bg-emerald-500/10 border-emerald-500 text-emerald-600 font-bold"
                      : "bg-muted/40 border-border/60 text-muted-foreground"
                }`}
              >
                <div className="flex items-center gap-1">
                  {isCompleted ? <Check className="h-3 w-3" /> : s.icon}
                  <span className="text-[10px] uppercase tracking-wide hidden sm:inline">
                    {s.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </CardHeader>

      <CardContent className="p-6">
        {/* STEP 1: BUSINESS INFO */}
        {step === 1 && (
          <div className="space-y-4 animate-fade-in text-xs font-semibold">
            <h4 className="text-sm font-bold text-foreground mb-4">Step 1: Business Information</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="b-name" className="text-xs">
                  Business Name *
                </Label>
                <Input
                  id="b-name"
                  placeholder="e.g. Mlimani Gourmet Ltd"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="b-reg" className="text-xs">
                  Business Registration Number (VRN) *
                </Label>
                <Input
                  id="b-reg"
                  placeholder="e.g. VRN-102938-A"
                  value={registrationNumber}
                  onChange={(e) => setRegistrationNumber(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="b-tin" className="text-xs">
                  Tax Identification Number (TIN) *
                </Label>
                <Input
                  id="b-tin"
                  placeholder="e.g. 987-654-321"
                  value={tin}
                  onChange={(e) => setTin(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="b-taxno" className="text-xs">
                  VAT Number (Optional)
                </Label>
                <Input
                  id="b-taxno"
                  placeholder="e.g. VAT-888-222"
                  value={taxNumber}
                  onChange={(e) => setTaxNumber(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="b-email" className="text-xs">
                  Business Email Address *
                </Label>
                <Input
                  id="b-email"
                  type="email"
                  placeholder="e.g. orders@mlimanigourmet.co.tz"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="b-phone" className="text-xs">
                  Business Contact Phone *
                </Label>
                <Input
                  id="b-phone"
                  placeholder="e.g. +255 754 888 999"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="b-inst" className="text-xs">
                  Host educational/corporate tenant institution *
                </Label>
                <select
                  id="b-inst"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="w-full h-10 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs"
                >
                  <option value="University of Dar es Salaam">University of Dar es Salaam</option>
                  <option value="Muhimbili University of Health and Allied Sciences">
                    Muhimbili University of Health and Allied Sciences
                  </option>
                  <option value="Cargill Tanzania Limited">Cargill Tanzania Limited</option>
                </select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="b-desc" className="text-xs">
                  Business Description
                </Label>
                <Textarea
                  id="b-desc"
                  placeholder="Describe your cafeteria specialties, menus, operational goals..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-20"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: OWNER INFO */}
        {step === 2 && (
          <div className="space-y-4 animate-fade-in text-xs font-semibold">
            <h4 className="text-sm font-bold text-foreground mb-4">Step 2: Owner Information</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="o-name" className="text-xs">
                  Owner / Managing Director Full Name *
                </Label>
                <Input
                  id="o-name"
                  placeholder="e.g. David Ndewiro"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="o-dob" className="text-xs">
                  Date of Birth *
                </Label>
                <Input
                  id="o-dob"
                  type="date"
                  value={ownerDob}
                  onChange={(e) => setOwnerDob(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="o-gender" className="text-xs">
                  Gender *
                </Label>
                <select
                  id="o-gender"
                  value={ownerGender}
                  onChange={(e) => setOwnerGender(e.target.value)}
                  className="w-full h-10 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Rather not say">Rather not say</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="o-idtype" className="text-xs">
                  Identity Identification Type *
                </Label>
                <select
                  id="o-idtype"
                  value={ownerIdType}
                  onChange={(e) => setOwnerIdType(e.target.value)}
                  className="w-full h-10 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs"
                >
                  <option value="National ID">National ID (NIDA)</option>
                  <option value="Passport">Passport</option>
                  <option value="Voters Card">Voters Card</option>
                  <option value="Driving License">Driving License</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="o-idnum" className="text-xs">
                  ID Number *
                </Label>
                <Input
                  id="o-idnum"
                  placeholder="e.g. 19800512-11102-00001-22"
                  value={ownerIdNumber}
                  onChange={(e) => setOwnerIdNumber(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="o-addr" className="text-xs">
                  Residential Address *
                </Label>
                <Input
                  id="o-addr"
                  placeholder="e.g. Mikocheni B, Block 4, House 12, Dar es Salaam"
                  value={ownerAddress}
                  onChange={(e) => setOwnerAddress(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: PHYSICAL ADDRESS */}
        {step === 3 && (
          <div className="space-y-4 animate-fade-in text-xs font-semibold">
            <h4 className="text-sm font-bold text-foreground mb-4">
              Step 3: Business Physical Location
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="a-country" className="text-xs">
                  Country *
                </Label>
                <Input
                  id="a-country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  disabled
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="a-region" className="text-xs">
                  Region / State *
                </Label>
                <Input
                  id="a-region"
                  placeholder="e.g. Dar es Salaam"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="a-dist" className="text-xs">
                  District *
                </Label>
                <Input
                  id="a-dist"
                  placeholder="e.g. Ubungo / Ilala / Temeke"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="a-city" className="text-xs">
                  City *
                </Label>
                <Input
                  id="a-city"
                  placeholder="e.g. Dar es Salaam"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="a-street" className="text-xs">
                  Street Address (Full Location description) *
                </Label>
                <Input
                  id="a-street"
                  placeholder="e.g. Mlimani Main Road, Adjacent to Engineering Blocks"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="a-post" className="text-xs">
                  Postal Box Code
                </Label>
                <Input
                  id="a-post"
                  placeholder="e.g. P.O. Box 35091"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">GIS Coordinates</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    placeholder="Latitude"
                    type="number"
                    step="0.0001"
                    value={latitude}
                    onChange={(e) => setLatitude(parseFloat(e.target.value) || 0)}
                  />
                  <Input
                    placeholder="Longitude"
                    type="number"
                    step="0.0001"
                    value={longitude}
                    onChange={(e) => setLongitude(parseFloat(e.target.value) || 0)}
                  />
                </div>
              </div>
              <div className="sm:col-span-2 p-3 bg-muted/40 rounded-xl flex items-start gap-2 text-[11px] text-muted-foreground font-medium">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
                <p>
                  Setting accurate coordinates guarantees student customers are directed to the
                  correct campus pickup hubs during pre-ordering cycles.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: FINANCIAL INFO */}
        {step === 4 && (
          <div className="space-y-4 animate-fade-in text-xs font-semibold">
            <h4 className="text-sm font-bold text-foreground mb-4">
              Step 4: Financial & Settlement Information
            </h4>
            <div className="space-y-3">
              <Label className="text-xs">Preferred Settlement Channel</Label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPreferredPaymentMethod("bank")}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    preferredPaymentMethod === "bank"
                      ? "border-primary bg-primary/10 text-foreground font-bold"
                      : "border-border bg-card text-muted-foreground"
                  }`}
                >
                  <Building2 className="h-5 w-5 mb-1.5" />
                  <div className="font-bold">Direct Bank Transfer</div>
                  <div className="text-[10px] opacity-80 font-normal">
                    Real-time settlement to corporate banking hubs.
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setPreferredPaymentMethod("mobile_money")}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    preferredPaymentMethod === "mobile_money"
                      ? "border-primary bg-primary/10 text-foreground font-bold"
                      : "border-border bg-card text-muted-foreground"
                  }`}
                >
                  <DollarSign className="h-5 w-5 mb-1.5" />
                  <div className="font-bold">Mobile Money Wallet</div>
                  <div className="text-[10px] opacity-80 font-normal">
                    TigoPesa, M-Pesa or AirtelMoney payouts.
                  </div>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border/30">
              {preferredPaymentMethod === "bank" ? (
                <>
                  <div className="space-y-1.5">
                    <Label htmlFor="f-bank" className="text-xs">
                      Bank Name *
                    </Label>
                    <select
                      id="f-bank"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full h-10 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs"
                    >
                      <option value="CRDB Bank">CRDB Bank PLC</option>
                      <option value="NMB Bank">NMB Bank PLC</option>
                      <option value="Standard Chartered">Standard Chartered Bank</option>
                      <option value="Exim Bank">Exim Bank Tanzania</option>
                      <option value="KCB Bank">KCB Bank Tanzania</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="f-branch" className="text-xs">
                      Branch Name *
                    </Label>
                    <Input
                      id="f-branch"
                      placeholder="e.g. Mlimani City Branch"
                      value={bankBranch}
                      onChange={(e) => setBankBranch(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="f-accname" className="text-xs">
                      Bank Account Holder Name *
                    </Label>
                    <Input
                      id="f-accname"
                      placeholder="e.g. Mlimani Gourmet Limited"
                      value={bankAccountName}
                      onChange={(e) => setBankAccountName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="f-accnum" className="text-xs">
                      Bank Account Number *
                    </Label>
                    <Input
                      id="f-accnum"
                      placeholder="e.g. 0150293847500"
                      value={bankAccountNumber}
                      onChange={(e) => setBankAccountNumber(e.target.value)}
                      required
                    />
                  </div>
                </>
              ) : (
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="f-momo" className="text-xs">
                    Registered Mobile Money Phone Number (TigoPesa/M-Pesa/AirtelMoney) *
                  </Label>
                  <Input
                    id="f-momo"
                    placeholder="e.g. +255 754 888 999"
                    value={mobileMoneyNumber}
                    onChange={(e) => setMobileMoneyNumber(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs">Settlement Payout Frequency *</Label>
                <div className="grid grid-cols-3 gap-2">
                  {(["daily", "weekly", "monthly"] as const).map((freq) => (
                    <button
                      key={freq}
                      type="button"
                      onClick={() => setSettlementFrequency(freq)}
                      className={`h-10 rounded-lg border text-center font-bold text-xs capitalize transition-all ${
                        settlementFrequency === freq
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-card text-muted-foreground border-border hover:bg-muted/40"
                      }`}
                    >
                      {freq}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: COMPLIANCE UPLOADS */}
        {step === 5 && (
          <div className="space-y-6 animate-fade-in text-xs font-semibold">
            <div className="border-b border-border/30 pb-3">
              <h4 className="text-sm font-bold text-foreground">
                Step 5: Compliance Verification Documents
              </h4>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                All uploaded documents will undergo security hashing and Super Admin inspection.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DocUploadItem
                label="Business Registration License *"
                subtitle="BRELA commercial trading registration license."
                file={docBusinessLicense}
                onSelect={setDocBusinessLicense}
              />
              <DocUploadItem
                label="TIN Registration Certificate *"
                subtitle="TRA tax identification certificate validation."
                file={docTinCert}
                onSelect={setDocTinCert}
              />
              <DocUploadItem
                label="Tax Clearance Certificate"
                subtitle="Latest TRA corporate fiscal clearance document."
                file={docTaxClearance}
                onSelect={setDocTaxClearance}
              />
              <DocUploadItem
                label="Owner National ID or Passport *"
                subtitle="Certified photocopy of primary director's identification."
                file={docOwnerId}
                onSelect={setDocOwnerId}
              />
              <DocUploadItem
                label="Official Bank Confirmation Letter"
                subtitle="Formal bank letter validating corporate account coordinates."
                file={docBankConfirm}
                onSelect={setDocBankConfirm}
              />
            </div>
          </div>
        )}
      </CardContent>

      {/* FOOTER CONTROLS */}
      <div className="bg-muted/30 border-t border-border/40 p-4 rounded-b-xl flex items-center justify-between">
        <Button variant="ghost" onClick={onCancel} className="font-semibold text-xs">
          Cancel Onboarding
        </Button>

        <div className="flex gap-2">
          {step > 1 && (
            <Button variant="outline" onClick={handlePrev} className="font-semibold text-xs">
              Back
            </Button>
          )}

          {step < 5 ? (
            <Button
              onClick={handleNext}
              className="bg-primary hover:bg-primary-hover font-bold text-xs text-primary-foreground"
            >
              Continue
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              className="bg-emerald-500 hover:bg-emerald-600 font-bold text-xs text-white"
            >
              Complete Onboarding
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

// Sub-component Document Uploader UI
interface DocUploadItemProps {
  label: string;
  subtitle: string;
  file: File | null;
  onSelect: (f: File | null) => void;
}

function DocUploadItem({ label, subtitle, file, onSelect }: DocUploadItemProps) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onSelect(e.target.files[0]);
    }
  };

  return (
    <div className="p-4 rounded-xl border border-border/70 bg-card hover:bg-muted/10 transition-colors flex flex-col justify-between">
      <div className="mb-3 space-y-0.5">
        <div className="text-xs font-bold text-foreground">{label}</div>
        <div className="text-[10px] text-muted-foreground font-normal">{subtitle}</div>
      </div>

      {file ? (
        <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 font-mono text-[10px]">
          <span className="truncate max-w-[150px]">{file.name}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const fileInput = document.getElementById(`f-${label}`) as HTMLInputElement;
              if (fileInput) fileInput.value = "";
              onSelect(null);
            }}
            className="h-6 w-12 text-destructive font-black"
          >
            Clear
          </Button>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center border border-dashed border-border/80 rounded-xl p-4 cursor-pointer hover:border-primary/40 text-center transition-all">
          <UploadCloud className="h-5 w-5 text-muted-foreground mb-1" />
          <span className="text-[10px] text-primary font-bold">Upload PDF or JPG</span>
          <input
            id={`f-${label}`}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      )}
    </div>
  );
}
