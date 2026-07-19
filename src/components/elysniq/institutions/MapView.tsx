import { useState, useMemo } from "react";
import {
  MapPin,
  Search,
  Navigation,
  ZoomIn,
  ZoomOut,
  SlidersHorizontal,
  Compass,
  Phone,
  Mail,
  Building2,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import type { Institution } from "@/lib/elysniq-institutions-types";

interface MapViewProps {
  institutions: Institution[];
}

export function MapView({ institutions }: MapViewProps) {
  const [search, setSearch] = useState("");
  const [selectedInst, setSelectedInst] = useState<Institution | null>(institutions[0] || null);
  const [zoom, setZoom] = useState(12);
  const [viewMode, setViewMode] = useState<"standard" | "satellite" | "terrain">("standard");

  const filteredInstitutions = useMemo(() => {
    return institutions.filter(
      (inst) =>
        inst.name.toLowerCase().includes(search.toLowerCase()) ||
        inst.city.toLowerCase().includes(search.toLowerCase()) ||
        inst.code.toLowerCase().includes(search.toLowerCase()),
    );
  }, [institutions, search]);

  const handleDirections = (inst: Institution) => {
    toast.success(`Calculating best route to ${inst.name} from current location...`);
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6 rounded-2xl border border-border bg-card overflow-hidden h-[600px] shadow-soft">
      {/* Search and Sidebar Panel */}
      <div className="p-5 flex flex-col h-full border-r border-border bg-muted/10">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search city, code or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-background"
          />
        </div>

        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-muted-foreground">
            {filteredInstitutions.length} Locations Found
          </span>
          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground">
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Location List */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {filteredInstitutions.map((inst) => {
            const isSelected = selectedInst?.id === inst.id;
            return (
              <button
                key={inst.id}
                onClick={() => setSelectedInst(inst)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                  isSelected
                    ? "bg-primary/5 border-primary shadow-sm"
                    : "bg-background border-border hover:border-muted-foreground/30"
                }`}
              >
                <div
                  className={`p-2 rounded-lg flex-shrink-0 ${
                    isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                  }`}
                >
                  <MapPin className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-xs text-foreground truncate">{inst.name}</h4>
                  <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
                    {inst.address}, {inst.city}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge
                      variant="outline"
                      className="text-[9px] font-mono py-0 px-1 bg-background"
                    >
                      {inst.code}
                    </Badge>
                    <span className="text-[9px] text-muted-foreground">
                      Lat: {inst.latitude.toFixed(3)}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}

          {filteredInstitutions.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Compass className="h-8 w-8 mx-auto stroke-1 mb-2 text-muted-foreground/50 animate-pulse" />
              <p className="text-xs">No institutions match the search criteria.</p>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Map Visual Stage */}
      <div className="lg:col-span-2 relative h-full bg-slate-900 overflow-hidden flex flex-col justify-end">
        {/* Map Background (Styled GIS Vector grid simulation) */}
        <div className="absolute inset-0 bg-slate-950 flex items-center justify-center pointer-events-none select-none opacity-90">
          <svg className="w-full h-full text-slate-800" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.5"
                  strokeDasharray="1 3"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />

            {/* Simulated Landmass / Topography */}
            <path
              d="M 50 150 Q 150 100 250 150 T 450 150 T 650 350 T 750 450"
              fill="none"
              stroke="#64CE6C"
              strokeWidth="2"
              strokeOpacity="0.15"
            />
            <path
              d="M 120 280 Q 220 200 320 280 T 520 280 T 720 480"
              fill="none"
              stroke="#D46140"
              strokeWidth="1.5"
              strokeOpacity="0.12"
            />

            {/* Visual Ring clusters around Dar es Salaam / Dodoma */}
            <circle
              cx="350"
              cy="220"
              r="80"
              fill="none"
              stroke="#64CE6C"
              strokeWidth="1"
              strokeDasharray="5 5"
              strokeOpacity="0.2"
            />
            <circle
              cx="350"
              cy="220"
              r="140"
              fill="none"
              stroke="#64CE6C"
              strokeWidth="1"
              strokeDasharray="5 5"
              strokeOpacity="0.1"
            />
          </svg>
        </div>

        {/* Map Control Tools Overlay */}
        <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
          <div className="flex bg-slate-900/90 border border-slate-800 rounded-lg p-0.5 shadow-lg">
            <Button
              variant="ghost"
              size="icon"
              className={`h-8 w-8 text-white hover:bg-slate-800 ${viewMode === "standard" ? "bg-slate-800" : ""}`}
              onClick={() => setViewMode("standard")}
              title="Standard Map"
            >
              <span className="text-[10px] font-bold">MAP</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={`h-8 w-8 text-white hover:bg-slate-800 ${viewMode === "satellite" ? "bg-slate-800" : ""}`}
              onClick={() => setViewMode("satellite")}
              title="Satellite View"
            >
              <span className="text-[10px] font-bold">SAT</span>
            </Button>
          </div>

          <div className="flex flex-col bg-slate-900/90 border border-slate-800 rounded-lg shadow-lg">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-white hover:bg-slate-800 border-b border-slate-800"
              onClick={() => setZoom((z) => Math.min(z + 1, 18))}
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-white hover:bg-slate-800"
              onClick={() => setZoom((z) => Math.max(z - 1, 4))}
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Map Markers Overlay */}
        <div className="absolute inset-0 z-0">
          {filteredInstitutions.map((inst, idx) => {
            // Position markers dynamically across the canvas coordinates
            const x = 120 + ((idx * 160) % 360);
            const y = 100 + ((idx * 110) % 240);
            const isSelected = selectedInst?.id === inst.id;

            return (
              <div
                key={inst.id}
                className="absolute transition-all duration-300"
                style={{ left: `${x}px`, top: `${y}px` }}
              >
                <button
                  onClick={() => setSelectedInst(inst)}
                  className="relative group flex flex-col items-center"
                >
                  {/* Glow circle for active selection */}
                  {isSelected && (
                    <span className="absolute inline-flex h-8 w-8 rounded-full bg-primary/30 animate-ping" />
                  )}

                  {/* Marker Pin */}
                  <div
                    className={`h-7 w-7 rounded-full flex items-center justify-center border-2 shadow-md transition-transform duration-200 hover:scale-110 ${
                      isSelected
                        ? "bg-primary border-white text-primary-foreground"
                        : "bg-slate-800 border-primary text-primary"
                    }`}
                  >
                    <Building2 className="h-3.5 w-3.5" />
                  </div>

                  {/* Little Tooltip overlay */}
                  <div className="absolute top-8 bg-slate-950 border border-slate-800 text-white rounded-md py-1 px-2 whitespace-nowrap text-[9px] shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
                    <span className="font-bold">{inst.name}</span> · {inst.city}
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {/* Selected Location Card Panel (Slid overlay at the bottom) */}
        {selectedInst && (
          <div className="m-4 p-4 rounded-xl bg-slate-900/95 border border-slate-800 text-white shadow-2xl relative z-10 animate-in fade-in slide-in-from-bottom-3 duration-200">
            <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className="bg-primary text-primary-foreground border-none text-[10px] font-bold">
                    {selectedInst.type}
                  </Badge>
                  <span className="text-slate-400 text-xs font-mono">{selectedInst.code}</span>
                </div>
                <h3 className="text-base font-bold text-white mt-1.5">{selectedInst.name}</h3>
                <p className="text-xs text-slate-400 mt-1">
                  {selectedInst.address}, {selectedInst.city}
                </p>

                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-3 pt-3 border-t border-slate-800 text-[11px] text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Phone className="h-3 w-3 text-primary" /> {selectedInst.phone}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Mail className="h-3 w-3 text-primary" /> {selectedInst.email}
                  </span>
                  <span className="col-span-2 text-slate-400">
                    Timezone: <span className="font-mono text-white">{selectedInst.timezone}</span>
                  </span>
                </div>
              </div>

              <div className="flex sm:flex-col gap-2 w-full sm:w-auto">
                <Button
                  onClick={() => handleDirections(selectedInst)}
                  size="sm"
                  className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-bold"
                >
                  <Navigation className="h-3.5 w-3.5 mr-1" />
                  Route Guidelines
                </Button>
                <div className="text-[10px] text-slate-400 bg-slate-950 p-2 rounded-lg font-mono text-center sm:text-left">
                  <p className="font-bold text-white">GPS Coordinates</p>
                  <p>{selectedInst.latitude.toFixed(5)}° S</p>
                  <p>{selectedInst.longitude.toFixed(5)}° E</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
