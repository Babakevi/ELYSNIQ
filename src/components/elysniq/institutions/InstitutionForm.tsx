import { useState } from "react";
import {
  Building2,
  Check,
  ChevronRight,
  ChevronLeft,
  Upload,
  Globe,
  Settings,
  ShieldCheck,
  Smartphone,
  MapPin,
  Clock,
  Briefcase,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import type { Institution, InstitutionType } from "@/lib/elysniq-institutions-types";

interface InstitutionFormProps {
  initialData?: Institution;
  onSubmit: (data: Institution) => void;
  onCancel: () => void;
  existingInstitutions: Institution[];
}

export function InstitutionForm({
  initialData,
  onSubmit,
  onCancel,
  existingInstitutions,
}: InstitutionFormProps) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<Partial<Institution>>(
    initialData || {
      id: `inst-${Date.now()}`,
      name: "",
      code: "",
      registrationNumber: "",
      type: "University",
      customType: "",
      taxNumber: "",
      email: "",
      phone: "",
      website: "",
      logoUrl: "",
      bannerUrl: "",
      country: "Tanzania",
      region: "Dar es Salaam",
      district: "",
      city: "",
      postalCode: "",
      address: "",
      latitude: -6.7801,
      longitude: 39.2031,
      primaryContactName: "",
      primaryContactEmail: "",
      primaryContactPhone: "",
      timezone: "Africa/Dar_es_Salaam",
      currency: "TZS",
      language: "en",
      academicYear: "2025/2026",
      fiscalYear: "July - June",
      status: "active",
      features: {
        onlineOrdering: true,
        promotions: true,
        qrPickup: true,
        wallet: true,
        loyalty: true,
      },
    },
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateStep = (currentStep: number): boolean => {
    const stepErrors: Record<string, string> = {};

    if (currentStep === 1) {
      if (!form.name?.trim()) stepErrors.name = "Institution Name is required";
      else {
        const isDuplicate = existingInstitutions.some(
          (inst) => inst.name.toLowerCase() === form.name?.toLowerCase() && inst.id !== form.id,
        );
        if (isDuplicate) stepErrors.name = "Institution Name must be unique";
      }

      if (!form.code?.trim()) stepErrors.code = "Institution Code is required";
      else {
        const isDuplicate = existingInstitutions.some(
          (inst) => inst.code.toLowerCase() === form.code?.toLowerCase() && inst.id !== form.id,
        );
        if (isDuplicate) stepErrors.code = "Institution Code must be unique";
        if (form.code.length < 2 || form.code.length > 10) {
          stepErrors.code = "Code must be between 2 and 10 characters";
        }
      }

      if (!form.registrationNumber?.trim()) {
        stepErrors.registrationNumber = "Registration number is required";
      }
      if (!form.email?.trim()) stepErrors.email = "Primary Email is required";
      else if (!form.email.includes("@")) {
        stepErrors.email = "Please specify a valid email address";
      }
    }

    if (currentStep === 2) {
      if (!form.phone?.trim()) stepErrors.phone = "Phone number is required";
      if (!form.city?.trim()) stepErrors.city = "City is required";
      if (!form.address?.trim()) stepErrors.address = "Physical Address is required";
      if (!form.primaryContactName?.trim()) {
        stepErrors.primaryContactName = "Primary Contact Name is required";
      }
      if (!form.primaryContactEmail?.trim()) {
        stepErrors.primaryContactEmail = "Primary Contact Email is required";
      } else if (!form.primaryContactEmail.includes("@")) {
        stepErrors.primaryContactEmail = "Invalid email format";
      }
    }

    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => s + 1);
    } else {
      toast.error("Please resolve the marked errors before proceeding.");
    }
  };

  const handlePrev = () => {
    setStep((s) => s - 1);
  };

  const handleSave = () => {
    if (validateStep(step)) {
      onSubmit(form as Institution);
    } else {
      toast.error("Please correct any validation discrepancies.");
    }
  };

  const updateFeature = (key: keyof NonNullable<Institution["features"]>, val: boolean) => {
    setForm((f) => ({
      ...f,
      features: {
        ...((f.features || {
          onlineOrdering: true,
          promotions: true,
          qrPickup: true,
          wallet: true,
          loyalty: true,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
        }) as any),
        [key]: val,
      },
    }));
  };

  const stepItems = [
    { num: 1, name: "Core Branding" },
    { num: 2, name: "Contacts & GPS" },
    { num: 3, name: "Feature Controls" },
  ];

  return (
    <div className="rounded-2xl border border-border bg-card shadow-soft p-6 flex flex-col gap-6">
      {/* Wizard Header Progress Bar */}
      <div className="flex items-center justify-between border-b border-border pb-5 mb-1">
        <div className="flex flex-col">
          <h3 className="font-bold text-base text-foreground">
            {initialData ? "Modify Institution Records" : "Institution Onboarding Wizard"}
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Build and isolate multi-tenant structures for enterprise client modules.
          </p>
        </div>

        {/* Steps display nodes */}
        <div className="hidden sm:flex items-center gap-3">
          {stepItems.map((item, idx) => (
            <div key={item.num} className="flex items-center gap-2">
              <div
                className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  step === item.num
                    ? "bg-primary text-primary-foreground"
                    : step > item.num
                      ? "bg-primary/20 text-primary"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {step > item.num ? <Check className="h-3 w-3" /> : item.num}
              </div>
              <span
                className={`text-[11px] font-bold ${step === item.num ? "text-foreground" : "text-muted-foreground"}`}
              >
                {item.name}
              </span>
              {idx < stepItems.length - 1 && (
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* STEP 1: Core Profile */}
      {step === 1 && (
        <div className="grid md:grid-cols-2 gap-5 animate-in fade-in slide-in-from-right-3 duration-200">
          <div className="space-y-1.5">
            <Label htmlFor="name">Institution Full Name *</Label>
            <Input
              id="name"
              placeholder="e.g. University of Dar es Salaam"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={errors.name ? "border-destructive focus-visible:ring-destructive" : ""}
            />
            {errors.name && (
              <p className="text-[10px] text-destructive font-medium">{errors.name}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="code">Institution Unified Code *</Label>
            <Input
              id="code"
              placeholder="e.g. UDSM (Must be unique, 2-10 chars)"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              className={errors.code ? "border-destructive focus-visible:ring-destructive" : ""}
            />
            {errors.code && (
              <p className="text-[10px] text-destructive font-medium">{errors.code}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="registrationNumber">Commercial Registration Number *</Label>
            <Input
              id="registrationNumber"
              placeholder="e.g. CO-889-102"
              value={form.registrationNumber}
              onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
              className={
                errors.registrationNumber ? "border-destructive focus-visible:ring-destructive" : ""
              }
            />
            {errors.registrationNumber && (
              <p className="text-[10px] text-destructive font-medium">
                {errors.registrationNumber}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="type">Institution Category</Label>
            <Select
              value={form.type}
              onValueChange={(val: InstitutionType) => setForm({ ...form, type: val })}
            >
              <SelectTrigger id="type" className="w-full">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="University">University</SelectItem>
                <SelectItem value="College">College</SelectItem>
                <SelectItem value="School">School</SelectItem>
                <SelectItem value="Hospital">Hospital</SelectItem>
                <SelectItem value="Company">Company</SelectItem>
                <SelectItem value="Government Office">Government Office</SelectItem>
                <SelectItem value="NGO">Non-Governmental Organization</SelectItem>
                <SelectItem value="Hotel">Hotel / Hospitality</SelectItem>
                <SelectItem value="Restaurant Group">Restaurant Group</SelectItem>
                <SelectItem value="Private Organization">Private Organization</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="taxNumber">Tax Identification Number (TIN)</Label>
            <Input
              id="taxNumber"
              placeholder="e.g. 999-100-221"
              value={form.taxNumber}
              onChange={(e) => setForm({ ...form, taxNumber: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">Administrative Email Address *</Label>
            <Input
              id="email"
              type="email"
              placeholder="info@institution.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={errors.email ? "border-destructive focus-visible:ring-destructive" : ""}
            />
            {errors.email && (
              <p className="text-[10px] text-destructive font-medium">{errors.email}</p>
            )}
          </div>

          {/* Logo URL */}
          <div className="col-span-2 grid sm:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="logoUrl">Institution Emblem/Logo URL</Label>
              <div className="flex gap-2">
                <Input
                  id="logoUrl"
                  placeholder="https://..."
                  value={form.logoUrl}
                  onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                />
                <Button
                  variant="outline"
                  size="icon"
                  className="flex-shrink-0"
                  title="Upload Emblem"
                >
                  <Upload className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bannerUrl">Dashboard Brand Banner URL</Label>
              <div className="flex gap-2">
                <Input
                  id="bannerUrl"
                  placeholder="https://..."
                  value={form.bannerUrl}
                  onChange={(e) => setForm({ ...form, bannerUrl: e.target.value })}
                />
                <Button
                  variant="outline"
                  size="icon"
                  className="flex-shrink-0"
                  title="Upload Banner"
                >
                  <Upload className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Address & GPS Contacts */}
      {step === 2 && (
        <div className="grid md:grid-cols-2 gap-5 animate-in fade-in slide-in-from-right-3 duration-200">
          <div className="space-y-1.5">
            <Label htmlFor="phone">Official Telephone *</Label>
            <Input
              id="phone"
              placeholder="e.g. +255 22 241 0500"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={errors.phone ? "border-destructive focus-visible:ring-destructive" : ""}
            />
            {errors.phone && (
              <p className="text-[10px] text-destructive font-medium">{errors.phone}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="website">Website Portal URL</Label>
            <div className="relative">
              <Globe className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="website"
                placeholder="https://www.udsm.ac.tz"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="country">Country</Label>
            <Input
              id="country"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="city">City / Municipality *</Label>
            <Input
              id="city"
              placeholder="e.g. Dar es Salaam"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className={errors.city ? "border-destructive focus-visible:ring-destructive" : ""}
            />
            {errors.city && (
              <p className="text-[10px] text-destructive font-medium">{errors.city}</p>
            )}
          </div>

          <div className="space-y-1.5 col-span-2">
            <Label htmlFor="address">Physical Address *</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="address"
                placeholder="e.g. Mlimani Campus Road, Block C"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className={`pl-9 ${errors.address ? "border-destructive focus-visible:ring-destructive" : ""}`}
              />
            </div>
            {errors.address && (
              <p className="text-[10px] text-destructive font-medium">{errors.address}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="latitude">Geo GPS Latitude</Label>
            <Input
              id="latitude"
              type="number"
              step="any"
              value={form.latitude}
              onChange={(e) => setForm({ ...form, latitude: parseFloat(e.target.value) || 0 })}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="longitude">Geo GPS Longitude</Label>
            <Input
              id="longitude"
              type="number"
              step="any"
              value={form.longitude}
              onChange={(e) => setForm({ ...form, longitude: parseFloat(e.target.value) || 0 })}
            />
          </div>

          {/* Primary contact person */}
          <div className="col-span-2 border-t border-border pt-4 mt-1">
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wide mb-3">
              Primary Administrator Contact
            </h4>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="primaryContactName">Contact Person Name *</Label>
                <Input
                  id="primaryContactName"
                  placeholder="Prof. Juma"
                  value={form.primaryContactName}
                  onChange={(e) => setForm({ ...form, primaryContactName: e.target.value })}
                  className={errors.primaryContactName ? "border-destructive" : ""}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="primaryContactEmail">Contact Email *</Label>
                <Input
                  id="primaryContactEmail"
                  placeholder="juma@institution.com"
                  value={form.primaryContactEmail}
                  onChange={(e) => setForm({ ...form, primaryContactEmail: e.target.value })}
                  className={errors.primaryContactEmail ? "border-destructive" : ""}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="primaryContactPhone">Contact Phone *</Label>
                <Input
                  id="primaryContactPhone"
                  placeholder="+255 712..."
                  value={form.primaryContactPhone}
                  onChange={(e) => setForm({ ...form, primaryContactPhone: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: Multi-tenant Feature Modules */}
      {step === 3 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-3 duration-200">
          <div className="grid sm:grid-cols-3 gap-5 border-b border-border pb-5">
            <div className="space-y-1.5">
              <Label htmlFor="timezone">Default Timezone</Label>
              <Select
                value={form.timezone}
                onValueChange={(val) => setForm({ ...form, timezone: val })}
              >
                <SelectTrigger id="timezone" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Africa/Dar_es_Salaam">East Africa Time (EAT)</SelectItem>
                  <SelectItem value="Africa/Nairobi">Nairobi Time (EAT)</SelectItem>
                  <SelectItem value="UTC">Universal Time (UTC)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="currency">Default Billing Currency</Label>
              <Select
                value={form.currency}
                onValueChange={(val) => setForm({ ...form, currency: val })}
              >
                <SelectTrigger id="currency" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TZS">Tanzanian Shilling (TZS)</SelectItem>
                  <SelectItem value="KES">Kenyan Shilling (KES)</SelectItem>
                  <SelectItem value="USD">United States Dollar (USD)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fiscalYear">Fiscal Year Setting</Label>
              <Input
                id="fiscalYear"
                placeholder="e.g. July - June"
                value={form.fiscalYear}
                onChange={(e) => setForm({ ...form, fiscalYear: e.target.value })}
              />
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wide mb-4">
              Integrated Module Authorizations
            </h4>

            <div className="grid sm:grid-cols-2 gap-5">
              {/* Online Ordering toggle */}
              <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/10">
                <div className="space-y-0.5 max-w-[75%]">
                  <Label className="text-sm font-bold block">Online Mobile Ordering</Label>
                  <span className="text-[11px] text-muted-foreground block">
                    Authorizes staff and students to reserve cafeteria courses via the elysniq app.
                  </span>
                </div>
                <Switch
                  checked={form.features?.onlineOrdering}
                  onCheckedChange={(v) => updateFeature("onlineOrdering", v)}
                />
              </div>

              {/* Promotions toggle */}
              <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/10">
                <div className="space-y-0.5 max-w-[75%]">
                  <Label className="text-sm font-bold block">Meal Programs & Promos</Label>
                  <span className="text-[11px] text-muted-foreground block">
                    Permits kitchen operators to run custom subsidized cafeteria programs.
                  </span>
                </div>
                <Switch
                  checked={form.features?.promotions}
                  onCheckedChange={(v) => updateFeature("promotions", v)}
                />
              </div>

              {/* QR Pickup toggle */}
              <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/10">
                <div className="space-y-0.5 max-w-[75%]">
                  <Label className="text-sm font-bold block">QR Order Redemption</Label>
                  <span className="text-[11px] text-muted-foreground block">
                    Enables high-speed scanning cameras at serving lines to fulfill orders
                    instantly.
                  </span>
                </div>
                <Switch
                  checked={form.features?.qrPickup}
                  onCheckedChange={(v) => updateFeature("qrPickup", v)}
                />
              </div>

              {/* Wallet billing toggle */}
              <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/10">
                <div className="space-y-0.5 max-w-[75%]">
                  <Label className="text-sm font-bold block">Corporate Wallet Ledger</Label>
                  <span className="text-[11px] text-muted-foreground block">
                    Enables automated student or employee billing deductions via centralized
                    accounts.
                  </span>
                </div>
                <Switch
                  checked={form.features?.wallet}
                  onCheckedChange={(v) => updateFeature("wallet", v)}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Button Controls */}
      <div className="flex items-center justify-between border-t border-border pt-5 mt-2">
        <Button variant="outline" type="button" onClick={onCancel}>
          Cancel
        </Button>

        <div className="flex items-center gap-2">
          {step > 1 && (
            <Button variant="outline" type="button" onClick={handlePrev}>
              <ChevronLeft className="h-4 w-4 mr-1" /> Back
            </Button>
          )}

          {step < 3 ? (
            <Button
              type="button"
              onClick={handleNext}
              className="bg-primary text-primary-foreground font-bold"
            >
              Next Step <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          ) : (
            <Button
              type="button"
              onClick={handleSave}
              className="bg-brand-gradient text-primary-foreground font-bold"
            >
              <ShieldCheck className="h-4 w-4 mr-1" /> Onboard Institution
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
