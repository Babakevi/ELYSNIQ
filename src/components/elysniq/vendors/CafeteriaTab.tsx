import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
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
  Plus,
  Utensils,
  MapPin,
  Clock,
  Settings2,
  Check,
  AlertTriangle,
  Mail,
  Phone,
  Power,
  Printer,
  Bell,
  MonitorPlay,
  Heart,
  Globe,
  Truck,
  QrCode,
} from "lucide-react";
import { toast } from "sonner";
import { formatTZS } from "@/lib/elysniq-data";
import type { Cafeteria, Vendor } from "@/lib/elysniq-vendors-types";

interface CafeteriaTabProps {
  cafeterias: Cafeteria[];
  vendors: Vendor[];
  onSaveCafeteria: (cafe: Cafeteria) => void;
  onDeleteCafeteria: (cafeId: string, vendorId: string) => void;
  isSuperAdmin: boolean;
  actor: { id: string; name: string; role: string };
}

export function CafeteriaTab({
  cafeterias,
  vendors,
  onSaveCafeteria,
  onDeleteCafeteria,
  isSuperAdmin,
  actor,
}: CafeteriaTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInstitution, setSelectedInstitution] = useState("all");

  // Edit/Config state management
  const [selectedCafe, setSelectedCafe] = useState<Cafeteria | null>(null);
  const [isAddingCafe, setIsAddingCafe] = useState(false);
  const [isEditingSettings, setIsEditingSettings] = useState(false);

  // Form States for creating/editing Cafeteria
  const [vendorId, setVendorId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [institution, setInstitution] = useState("University of Dar es Salaam");
  const [campus, setCampus] = useState("");
  const [building, setBuilding] = useState("");
  const [floor, setFloor] = useState("");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [openingTime, setOpeningTime] = useState("07:00");
  const [closingTime, setClosingTime] = useState("21:00");
  const [maxDailyOrders, setMaxDailyOrders] = useState(1000);
  const [estPrepTime, setEstPrepTime] = useState(12);
  const [seatingCapacity, setSeatingCapacity] = useState(100);
  const [pickupLocation, setPickupLocation] = useState("");

  const [qrPickupEnabled, setQrPickupEnabled] = useState(true);
  const [healthyMealsEnabled, setHealthyMealsEnabled] = useState(false);
  const [internationalKitchenEnabled, setInternationalKitchenEnabled] = useState(false);
  const [deliveryEnabled, setDeliveryEnabled] = useState(false);

  // Settings Panel configuration states
  const [taxRate, setTaxRate] = useState(18);
  const [serviceCharge, setServiceCharge] = useState(1000);
  const [ipAddress, setIpAddress] = useState("192.168.1.150");
  const [paperWidth, setPaperWidth] = useState("80mm");
  const [autoPrint, setAutoPrint] = useState(true);
  const [notifySms, setNotifySms] = useState(true);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifyPush, setNotifyPush] = useState(true);

  const activeVendors = useMemo(() => {
    return vendors.filter((v) => v.status === "active");
  }, [vendors]);

  const uniqueInstitutions = useMemo(() => {
    return Array.from(new Set(cafeterias.map((c) => c.institution)));
  }, [cafeterias]);

  const filteredCafeterias = useMemo(() => {
    return cafeterias.filter((c) => {
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        c.name.toLowerCase().includes(query) ||
        c.building.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query) ||
        c.vendorName.toLowerCase().includes(query);

      const matchesInst = selectedInstitution === "all" || c.institution === selectedInstitution;

      return matchesSearch && matchesInst;
    });
  }, [cafeterias, searchQuery, selectedInstitution]);

  const handleStartCreate = () => {
    if (activeVendors.length === 0) {
      toast.error("You must have at least one active, verified vendor to create a cafeteria.");
      return;
    }
    setVendorId(activeVendors[0].id);
    setName("");
    setDescription("");
    setInstitution(activeVendors[0].institution);
    setCampus("");
    setBuilding("");
    setFloor("");
    setLocation("");
    setPhone("");
    setEmail("");
    setOpeningTime("07:00");
    setClosingTime("21:00");
    setMaxDailyOrders(1000);
    setEstPrepTime(12);
    setSeatingCapacity(100);
    setPickupLocation("");
    setQrPickupEnabled(true);
    setHealthyMealsEnabled(false);
    setInternationalKitchenEnabled(false);
    setDeliveryEnabled(false);
    setIsAddingCafe(true);
  };

  const handleSaveCafeSubmit = () => {
    if (!name || !building || !pickupLocation) {
      toast.error("Please fill in cafeteria name, building, and pickup location.");
      return;
    }

    const selectedVendor = vendors.find((v) => v.id === vendorId);
    if (!selectedVendor) return;

    const newCafe: Cafeteria = {
      id: selectedCafe ? selectedCafe.id : `cafe-${Math.random().toString(36).substring(2, 9)}`,
      vendorId,
      vendorName: selectedVendor.businessName,
      logoUrl: selectedVendor.logoUrl,
      bannerUrl: selectedVendor.bannerUrl,
      name,
      description,
      institution,
      campus,
      building,
      floor,
      location,
      latitude: selectedVendor.latitude,
      longitude: selectedVendor.longitude,
      phone,
      email,
      website: `https://${name.toLowerCase().replace(/\s+/g, "")}.com`,
      openingTime,
      closingTime,
      operatingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      maxDailyOrders,
      estPrepTime,
      seatingCapacity,
      pickupLocation,
      qrPickupEnabled,
      healthyMealsEnabled,
      internationalKitchenEnabled,
      deliveryEnabled,
      status: selectedCafe ? selectedCafe.status : "active",
      ordersToday: selectedCafe ? selectedCafe.ordersToday : 0,
      revenueToday: selectedCafe ? selectedCafe.revenueToday : 0,
      rating: selectedCafe ? selectedCafe.rating : 4.5,
      orderingHoursStart: openingTime,
      orderingHoursEnd: closingTime,
      taxRate: selectedCafe ? selectedCafe.taxRate : 18,
      serviceCharge: selectedCafe ? selectedCafe.serviceCharge : 1000,
      paymentMethods: ["credit_card", "mobile_money", "wallet"],
      holidaySchedule: "Closed on Public Holidays",
      notificationSettings: selectedCafe
        ? selectedCafe.notificationSettings
        : { email: true, sms: true, push: true },
      printerSettings: selectedCafe
        ? selectedCafe.printerSettings
        : { autoPrint: true, ipAddress: "192.168.1.150", paperWidth: "80mm" },
      kitchenDisplaySettings: selectedCafe
        ? selectedCafe.kitchenDisplaySettings
        : { autoLayout: true, theme: "dark" },
    };

    onSaveCafeteria(newCafe);
    setIsAddingCafe(false);
    setSelectedCafe(null);
    toast.success(`Cafeteria ${name} saved successfully.`);
  };

  const handleStartConfigure = (cafe: Cafeteria) => {
    setSelectedCafe(cafe);
    setTaxRate(cafe.taxRate);
    setServiceCharge(cafe.serviceCharge);
    setIpAddress(cafe.printerSettings.ipAddress);
    setPaperWidth(cafe.printerSettings.paperWidth);
    setAutoPrint(cafe.printerSettings.autoPrint);
    setNotifySms(cafe.notificationSettings.sms);
    setNotifyEmail(cafe.notificationSettings.email);
    setNotifyPush(cafe.notificationSettings.push);
    setIsEditingSettings(true);
  };

  const handleSaveConfigSettings = () => {
    if (!selectedCafe) return;

    const updatedCafe: Cafeteria = {
      ...selectedCafe,
      taxRate,
      serviceCharge,
      notificationSettings: {
        email: notifyEmail,
        sms: notifySms,
        push: notifyPush,
      },
      printerSettings: {
        autoPrint,
        ipAddress,
        paperWidth,
      },
    };

    onSaveCafeteria(updatedCafe);
    setIsEditingSettings(false);
    setSelectedCafe(null);
    toast.success("Cafeteria operational configurations saved successfully.");
  };

  const handleToggleActiveStatus = (cafe: Cafeteria) => {
    const nextStatus = cafe.status === "active" ? "inactive" : "active";
    const updated = { ...cafe, status: nextStatus as "active" | "inactive" };
    onSaveCafeteria(updated);
    toast.success(`Cafeteria is now ${nextStatus.toUpperCase()}`);
  };

  return (
    <div className="space-y-6 animate-fade-in text-xs font-semibold">
      {/* Top action controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search cafeterias, buildings, vendors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 w-full"
            />
          </div>
          <select
            value={selectedInstitution}
            onChange={(e) => setSelectedInstitution(e.target.value)}
            className="h-10 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs font-bold"
          >
            <option value="all">All Institutions</option>
            {uniqueInstitutions.map((inst) => (
              <option key={inst} value={inst}>
                {inst}
              </option>
            ))}
          </select>
        </div>

        <Button
          onClick={handleStartCreate}
          className="bg-primary hover:bg-primary-hover text-primary-foreground h-10 gap-2 font-bold"
        >
          <Plus className="h-4 w-4" /> Add Cafeteria
        </Button>
      </div>

      {/* Cafeterias Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCafeterias.length > 0 ? (
          filteredCafeterias.map((c) => (
            <Card
              key={c.id}
              className="shadow-soft hover:shadow-md transition-shadow duration-300 border-border overflow-hidden flex flex-col justify-between h-full bg-card"
            >
              {/* Banner Area */}
              <div className="h-28 bg-muted relative overflow-hidden">
                {c.bannerUrl ? (
                  <img
                    src={c.bannerUrl}
                    alt={c.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-brand-gradient opacity-60" />
                )}
                <div className="absolute top-3 right-3 flex items-center gap-1.5">
                  <Badge
                    className={
                      c.status === "active" ? "bg-emerald-500 text-white" : "bg-zinc-500 text-white"
                    }
                  >
                    {c.status.toUpperCase()}
                  </Badge>
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={() => handleToggleActiveStatus(c)}
                    className="h-7 w-7 rounded-lg bg-white/90 hover:bg-white text-foreground"
                    title="Toggle Operating Status"
                  >
                    <Power
                      className={`h-3.5 w-3.5 ${c.status === "active" ? "text-emerald-500" : "text-muted-foreground"}`}
                    />
                  </Button>
                </div>
              </div>

              {/* Core Content */}
              <CardContent className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1">
                  <div className="text-[10px] text-muted-foreground uppercase font-black tracking-wider">
                    {c.vendorName}
                  </div>
                  <h4 className="text-base font-black text-foreground line-clamp-1">{c.name}</h4>
                  <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
                    {c.description || "No description provided."}
                  </p>
                </div>

                <div className="space-y-2 pt-3 border-t border-border/30 text-[11px]">
                  <div className="flex items-center gap-1.5 text-foreground">
                    <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="truncate">
                      {c.building}, {c.floor} ({c.institution})
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-foreground">
                    <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span>
                      Hours: {c.openingTime} - {c.closingTime}
                    </span>
                  </div>
                </div>

                {/* Performance numbers */}
                <div className="grid grid-cols-2 gap-2 bg-muted/30 p-2.5 rounded-xl text-center">
                  <div>
                    <div className="text-[10px] text-muted-foreground uppercase">
                      Today's Orders
                    </div>
                    <div className="text-sm font-bold mt-0.5">{c.ordersToday} orders</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted-foreground uppercase">
                      Today's Revenue
                    </div>
                    <div className="text-sm font-bold text-emerald-600 mt-0.5">
                      {formatTZS(c.revenueToday)}
                    </div>
                  </div>
                </div>

                {/* Feature Tags list */}
                <div className="flex flex-wrap gap-1 pt-1">
                  {c.healthyMealsEnabled && (
                    <Badge
                      variant="outline"
                      className="text-emerald-600 border-emerald-500/30 gap-1 text-[10px] h-5 py-0"
                    >
                      <Heart className="h-3 w-3" /> Healthy
                    </Badge>
                  )}
                  {c.internationalKitchenEnabled && (
                    <Badge
                      variant="outline"
                      className="text-blue-600 border-blue-500/30 gap-1 text-[10px] h-5 py-0"
                    >
                      <Globe className="h-3 w-3" /> International
                    </Badge>
                  )}
                  {c.deliveryEnabled && (
                    <Badge
                      variant="outline"
                      className="text-purple-600 border-purple-500/30 gap-1 text-[10px] h-5 py-0"
                    >
                      <Truck className="h-3 w-3" /> Delivery
                    </Badge>
                  )}
                  {c.qrPickupEnabled && (
                    <Badge
                      variant="outline"
                      className="text-primary border-primary/30 gap-1 text-[10px] h-5 py-0"
                    >
                      <QrCode className="h-3 w-3" /> QR Pickup
                    </Badge>
                  )}
                </div>
              </CardContent>

              {/* Action Buttons */}
              <CardFooter className="bg-muted/10 border-t border-border/30 p-3 flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedCafe(c);
                    setName(c.name);
                    setDescription(c.description);
                    setVendorId(c.vendorId);
                    setInstitution(c.institution);
                    setCampus(c.campus);
                    setBuilding(c.building);
                    setFloor(c.floor);
                    setLocation(c.location);
                    setPhone(c.phone);
                    setEmail(c.email);
                    setOpeningTime(c.openingTime);
                    setClosingTime(c.closingTime);
                    setMaxDailyOrders(c.maxDailyOrders);
                    setEstPrepTime(c.estPrepTime);
                    setSeatingCapacity(c.seatingCapacity);
                    setPickupLocation(c.pickupLocation);
                    setQrPickupEnabled(c.qrPickupEnabled);
                    setHealthyMealsEnabled(c.healthyMealsEnabled);
                    setInternationalKitchenEnabled(c.internationalKitchenEnabled);
                    setDeliveryEnabled(c.deliveryEnabled);
                    setIsAddingCafe(true);
                  }}
                  className="flex-1 font-bold"
                >
                  Edit details
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleStartConfigure(c)}
                  className="gap-1 font-bold text-primary border-primary/30 hover:bg-primary/5"
                >
                  <Settings2 className="h-4 w-4" /> Config
                </Button>
                {isSuperAdmin && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (confirm(`Deassign and permanently delete cafeteria ${c.name}?`)) {
                        onDeleteCafeteria(c.id, c.vendorId);
                        toast.success("Cafeteria permanently deleted.");
                      }
                    }}
                    className="text-destructive font-bold hover:bg-destructive/10"
                  >
                    Delete
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))
        ) : (
          <div className="col-span-full p-12 text-center text-muted-foreground bg-card border border-dashed border-border rounded-2xl">
            <div className="flex flex-col items-center space-y-2">
              <Utensils className="h-10 w-10 text-muted-foreground/50" />
              <p className="font-semibold">No registered cafeterias match your filter.</p>
              <p className="text-[11px]">
                Click 'Add Cafeteria' above to assign a dining station to an active vendor.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* MODAL 1: ADD / EDIT CAFETERIA */}
      <Dialog open={isAddingCafe} onOpenChange={setIsAddingCafe}>
        <DialogContent className="max-w-2xl text-xs font-semibold">
          <DialogHeader>
            <DialogTitle>
              {selectedCafe ? "Modify Cafeteria Information" : "Register New Campus Cafeteria"}
            </DialogTitle>
            <DialogDescription>
              Assign dynamic food courts and kiosks directly to certified third-party vendor
              companies.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4 max-h-[450px] overflow-y-auto pr-2">
            <div className="space-y-1.5 col-span-2">
              <Label className="text-xs">Assigned Operating Vendor *</Label>
              <select
                value={vendorId}
                onChange={(e) => {
                  setVendorId(e.target.value);
                  const selectedV = vendors.find((v) => v.id === e.target.value);
                  if (selectedV) setInstitution(selectedV.institution);
                }}
                disabled={!!selectedCafe}
                className="w-full h-10 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs"
              >
                {activeVendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.businessName} ({v.institution})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 col-span-2">
              <Label className="text-xs">Cafeteria Display Name *</Label>
              <Input
                placeholder="e.g. UDSM COET Canteen"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5 col-span-2">
              <Label className="text-xs">Cafeteria Description</Label>
              <Textarea
                placeholder="Operational description or specialty cuisines..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Building Name *</Label>
              <Input
                placeholder="e.g. Engineering Block A"
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Floor Level</Label>
              <Input
                placeholder="e.g. Ground Floor"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Campus Area Name</Label>
              <Input
                placeholder="e.g. Mlimani Campus"
                value={campus}
                onChange={(e) => setCampus(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Specific Landmark Location</Label>
              <Input
                placeholder="e.g. Behind COET lecture theatre"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Operating Opening Hours</Label>
              <Input
                type="time"
                value={openingTime}
                onChange={(e) => setOpeningTime(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Operating Closing Hours</Label>
              <Input
                type="time"
                value={closingTime}
                onChange={(e) => setClosingTime(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Order Preparation Time (Mins)</Label>
              <Input
                type="number"
                value={estPrepTime}
                onChange={(e) => setEstPrepTime(parseInt(e.target.value) || 12)}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Pickup Location Counter *</Label>
              <Input
                placeholder="e.g. Counter A (Pre-ordered pickups)"
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                required
              />
            </div>

            {/* Feature Checkboxes */}
            <div className="col-span-2 pt-2 border-t border-border/30 space-y-3">
              <Label className="text-xs">Service & Ordering Capabilities</Label>
              <div className="grid grid-cols-2 gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={qrPickupEnabled}
                    onChange={(e) => setQrPickupEnabled(e.target.checked)}
                    className="h-4 w-4 rounded text-primary border-border focus:ring-primary"
                  />
                  <span>Allow QR Pickup Codes</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={healthyMealsEnabled}
                    onChange={(e) => setHealthyMealsEnabled(e.target.checked)}
                    className="h-4 w-4 rounded text-primary border-border focus:ring-primary"
                  />
                  <span>Feature Healthy Choice Meals</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={internationalKitchenEnabled}
                    onChange={(e) => setInternationalKitchenEnabled(e.target.checked)}
                    className="h-4 w-4 rounded text-primary border-border focus:ring-primary"
                  />
                  <span>Incorporate International Kitchens</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={deliveryEnabled}
                    onChange={(e) => setDeliveryEnabled(e.target.checked)}
                    className="h-4 w-4 rounded text-primary border-border focus:ring-primary"
                  />
                  <span>Allow Campus Delivery Cycle</span>
                </label>
              </div>
            </div>
          </div>

          <DialogFooter className="bg-muted/10 p-3 -m-6 mt-4 border-t border-border/30 rounded-b-lg">
            <Button
              variant="ghost"
              onClick={() => setIsAddingCafe(false)}
              className="font-semibold text-xs"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveCafeSubmit}
              className="bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs"
            >
              Save Cafeteria Details
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MODAL 2: OPERATIONAL SETTINGS / CONFIGS */}
      <Dialog open={isEditingSettings} onOpenChange={setIsEditingSettings}>
        <DialogContent className="max-w-xl text-xs font-semibold">
          <DialogHeader>
            <DialogTitle>Configure Cafeteria Settings</DialogTitle>
            <DialogDescription>
              Tailor billing VAT tax rates, automated receipt printers, KDS layouts, and alerts.
            </DialogDescription>
          </DialogHeader>

          {selectedCafe && (
            <div className="space-y-6">
              {/* Billing Taxes section */}
              <div className="space-y-3">
                <h5 className="font-bold border-b border-border/30 pb-1.5 flex items-center gap-1.5">
                  <Settings2 className="h-4 w-4 text-primary" /> Multi-tenant Billing Config
                </h5>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs">TRA VAT Rate (%)</Label>
                    <Input
                      type="number"
                      value={taxRate}
                      onChange={(e) => setTaxRate(parseInt(e.target.value) || 0)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Base Convenience Service Charge (TZS)</Label>
                    <Input
                      type="number"
                      value={serviceCharge}
                      onChange={(e) => setServiceCharge(parseInt(e.target.value) || 0)}
                    />
                  </div>
                </div>
              </div>

              {/* Printing settings */}
              <div className="space-y-3">
                <h5 className="font-bold border-b border-border/30 pb-1.5 flex items-center gap-1.5">
                  <Printer className="h-4 w-4 text-primary" /> Kitchen Thermal Printer Config
                </h5>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Thermal Printer IP Address</Label>
                    <Input value={ipAddress} onChange={(e) => setIpAddress(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Paper Print Width</Label>
                    <select
                      value={paperWidth}
                      onChange={(e) => setPaperWidth(e.target.value)}
                      className="w-full h-10 rounded-lg border border-border bg-background px-3 py-1 outline-none text-xs font-bold"
                    >
                      <option value="80mm">80mm (Standard roll)</option>
                      <option value="58mm">58mm (Kiosk pocket)</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoPrint}
                        onChange={(e) => setAutoPrint(e.target.checked)}
                        className="h-4 w-4 rounded text-primary border-border focus:ring-primary"
                      />
                      <span>Auto-print incoming order receipts immediately upon confirmation</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Notification preferences */}
              <div className="space-y-3">
                <h5 className="font-bold border-b border-border/30 pb-1.5 flex items-center gap-1.5">
                  <Bell className="h-4 w-4 text-primary" /> Notification Dispatch Settings
                </h5>
                <div className="flex justify-between p-2 rounded-lg bg-muted/40">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifyEmail}
                      onChange={(e) => setNotifyEmail(e.target.checked)}
                      className="h-4 w-4 rounded text-primary border-border focus:ring-primary"
                    />
                    <span>Email Orders</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifySms}
                      onChange={(e) => setNotifySms(e.target.checked)}
                      className="h-4 w-4 rounded text-primary border-border focus:ring-primary"
                    />
                    <span>SMS Payout Logs</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifyPush}
                      onChange={(e) => setNotifyPush(e.target.checked)}
                      className="h-4 w-4 rounded text-primary border-border focus:ring-primary"
                    />
                    <span>Push Alerts (Tablet/KDS)</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="bg-muted/10 p-3 -m-6 mt-4 border-t border-border/30 rounded-b-lg">
            <Button
              variant="ghost"
              onClick={() => setIsEditingSettings(false)}
              className="font-semibold text-xs"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveConfigSettings}
              className="bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs"
            >
              Save Operational Configurations
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
