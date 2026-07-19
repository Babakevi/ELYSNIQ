import { useState, useMemo } from "react";
import {
  ChevronRight,
  ChevronDown,
  Search,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Printer,
  Download,
  Building,
  MapPin,
  Home,
  Briefcase,
  Layers,
  User,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import type {
  Institution,
  Campus,
  Building as BuildingType,
  Department,
  Office,
} from "@/lib/elysniq-institutions-types";

interface HierarchyViewProps {
  institutions: Institution[];
  campuses: Campus[];
  buildings: BuildingType[];
  departments: Department[];
  offices: Office[];
}

export function HierarchyView({
  institutions,
  campuses,
  buildings,
  departments,
  offices,
}: HierarchyViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [zoomLevel, setZoomLevel] = useState(100);
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    "inst-udsm": true,
    "camp-udsm-mlimani": true,
  });

  const toggleNode = (nodeId: string) => {
    setExpandedNodes((prev) => ({
      ...prev,
      [nodeId]: !prev[nodeId],
    }));
  };

  const handleZoom = (direction: "in" | "out" | "reset") => {
    if (direction === "in") setZoomLevel((z) => Math.min(z + 10, 150));
    else if (direction === "out") setZoomLevel((z) => Math.max(z - 10, 60));
    else setZoomLevel(100);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExport = () => {
    // Generate a downloadable JSON map or trigger CSV
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(
        JSON.stringify({ institutions, campuses, buildings, departments, offices }, null, 2),
      );
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "elysniq_organizational_hierarchy.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success("Hierarchy exported as JSON structural map");
  };

  // Build filtered structure based on search
  const matchesSearch = (text?: string) => {
    if (!text) return false;
    return text.toLowerCase().includes(searchTerm.toLowerCase());
  };

  const filteredData = useMemo(() => {
    if (!searchTerm) return institutions;

    // Filter institutions that have matching child items or matches name directly
    return institutions.filter((inst) => {
      const matchInst = matchesSearch(inst.name) || matchesSearch(inst.code);
      const matchCamp = campuses.some(
        (c) => c.institutionId === inst.id && (matchesSearch(c.name) || matchesSearch(c.code)),
      );
      const matchBld = buildings.some(
        (b) => b.institutionId === inst.id && (matchesSearch(b.name) || matchesSearch(b.code)),
      );
      const matchDept = departments.some(
        (d) => d.institutionId === inst.id && (matchesSearch(d.name) || matchesSearch(d.code)),
      );
      const matchOff = offices.some(
        (o) => o.institutionId === inst.id && (matchesSearch(o.name) || matchesSearch(o.code)),
      );

      return matchInst || matchCamp || matchBld || matchDept || matchOff;
    });
  }, [searchTerm, institutions, campuses, buildings, departments, offices]);

  return (
    <div className="flex flex-col gap-4">
      {/* Visual Canvas Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-xl border border-border bg-card shadow-soft">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search hierarchy..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <div className="flex items-center bg-muted rounded-lg p-0.5 border border-border">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => handleZoom("out")}
              title="Zoom Out"
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <span className="text-xs px-2 font-mono min-w-[3rem] text-center">{zoomLevel}%</span>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => handleZoom("in")}
              title="Zoom In"
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => handleZoom("reset")}
              title="Reset Zoom"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </Button>
          </div>

          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-1" />
            Print
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4 mr-1" />
            Export Hierarchy
          </Button>
        </div>
      </div>

      {/* Hierarchy Canvas */}
      <div className="overflow-auto border border-border rounded-xl bg-muted/20 p-6 min-h-[500px]">
        <div
          style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: "top left" }}
          className="transition-transform duration-200"
        >
          {filteredData.map((inst) => {
            const instCampuses = campuses.filter((c) => c.institutionId === inst.id);
            const isInstExpanded = expandedNodes[inst.id] || searchTerm !== "";

            return (
              <div key={inst.id} className="mb-6 last:mb-0">
                {/* Institution Level Node */}
                <div className="flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 p-0"
                    onClick={() => toggleNode(inst.id)}
                  >
                    {isInstExpanded ? (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>

                  <div className="flex items-center gap-3 p-3 bg-primary/10 border border-primary/30 rounded-xl min-w-[280px] shadow-sm hover:border-primary/60 transition-colors">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
                      <Building className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-foreground">{inst.name}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Badge
                          variant="outline"
                          className="text-[10px] font-mono leading-none py-0.5 px-1 bg-background"
                        >
                          {inst.code}
                        </Badge>
                        <span className="text-[11px] text-muted-foreground uppercase tracking-wide">
                          {inst.type}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Campus Level Nodes */}
                {isInstExpanded && (
                  <div className="pl-6 mt-2 border-l border-border ml-3 space-y-4">
                    {instCampuses.map((campus) => {
                      const campusBlds = buildings.filter((b) => b.campusId === campus.id);
                      const campusDepts = departments.filter((d) => d.campusId === campus.id);
                      const isCampExpanded = expandedNodes[campus.id] || searchTerm !== "";

                      return (
                        <div key={campus.id} className="relative">
                          {/* Node Connector Line */}
                          <div className="absolute -left-3 top-4 w-3 border-t border-border" />

                          <div className="flex items-center gap-3">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 p-0"
                              onClick={() => toggleNode(campus.id)}
                            >
                              {isCampExpanded ? (
                                <ChevronDown className="h-4 w-4 text-muted-foreground" />
                              ) : (
                                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                              )}
                            </Button>

                            <div className="flex items-center gap-2.5 p-2.5 bg-card border border-border rounded-lg min-w-[260px] shadow-sm hover:border-muted-foreground/30 transition-colors">
                              <MapPin className="h-4 w-4 text-secondary" />
                              <div>
                                <h5 className="font-semibold text-xs">{campus.name}</h5>
                                <span className="text-[10px] text-muted-foreground">
                                  {campus.type} · {campus.city}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Children of Campus: Buildings and Departments */}
                          {isCampExpanded && (
                            <div className="pl-6 mt-2 border-l border-border ml-3 space-y-3">
                              {/* Campus Departments */}
                              {campusDepts.map((dept) => {
                                const deptOffices = offices.filter(
                                  (o) => o.departmentId === dept.id,
                                );
                                const isDeptExpanded = expandedNodes[dept.id] || searchTerm !== "";

                                return (
                                  <div key={dept.id} className="relative">
                                    <div className="absolute -left-3 top-4.5 w-3 border-t border-border" />

                                    <div className="flex items-center gap-2">
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-5 w-5 p-0"
                                        onClick={() => toggleNode(dept.id)}
                                      >
                                        {isDeptExpanded ? (
                                          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                                        ) : (
                                          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                                        )}
                                      </Button>

                                      <div className="flex items-center gap-2 px-2.5 py-2 bg-secondary/5 border border-secondary/20 rounded-lg min-w-[240px] shadow-sm">
                                        <Briefcase className="h-3.5 w-3.5 text-secondary" />
                                        <div>
                                          <p className="font-semibold text-xs">{dept.name}</p>
                                          {dept.headName && (
                                            <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                                              <User className="h-2.5 w-2.5" /> Head: {dept.headName}
                                            </p>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    {/* Department Offices */}
                                    {isDeptExpanded && deptOffices.length > 0 && (
                                      <div className="pl-5 mt-1 border-l border-border ml-2.5 space-y-1.5">
                                        {deptOffices.map((off) => (
                                          <div
                                            key={off.id}
                                            className="relative flex items-center gap-2 py-1"
                                          >
                                            <div className="absolute -left-2.5 top-3.5 w-2.5 border-t border-border" />
                                            <div className="h-1.5 w-1.5 rounded-full bg-border" />
                                            <div className="text-[11px] bg-background border border-border p-1.5 rounded-md min-w-[180px] flex items-center gap-1.5 justify-between">
                                              <span className="font-medium">{off.name}</span>
                                              <Badge
                                                variant="outline"
                                                className="text-[9px] scale-90 px-1 font-mono"
                                              >
                                                Lvl {off.floorNumber}
                                              </Badge>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}

                              {/* Campus Buildings */}
                              {campusBlds.map((building) => {
                                const bldOffices = offices.filter(
                                  (o) => o.buildingId === building.id && !o.departmentId,
                                );
                                const isBldExpanded =
                                  expandedNodes[building.id] || searchTerm !== "";

                                return (
                                  <div key={building.id} className="relative">
                                    <div className="absolute -left-3 top-4.5 w-3 border-t border-border" />

                                    <div className="flex items-center gap-2">
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-5 w-5 p-0"
                                        onClick={() => toggleNode(building.id)}
                                      >
                                        {isBldExpanded ? (
                                          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                                        ) : (
                                          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                                        )}
                                      </Button>

                                      <div className="flex items-center gap-2 px-2.5 py-2 bg-info/5 border border-info/20 rounded-lg min-w-[240px] shadow-sm">
                                        <Home className="h-3.5 w-3.5 text-info" />
                                        <div>
                                          <p className="font-semibold text-xs">{building.name}</p>
                                          <p className="text-[10px] text-muted-foreground">
                                            {building.floors} Floors · Code: {building.code}
                                          </p>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Building Offices (that don't belong to a department) */}
                                    {isBldExpanded && bldOffices.length > 0 && (
                                      <div className="pl-5 mt-1 border-l border-border ml-2.5 space-y-1.5">
                                        {bldOffices.map((off) => (
                                          <div
                                            key={off.id}
                                            className="relative flex items-center gap-2 py-1"
                                          >
                                            <div className="absolute -left-2.5 top-3.5 w-2.5 border-t border-border" />
                                            <div className="h-1.5 w-1.5 rounded-full bg-border" />
                                            <div className="text-[11px] bg-background border border-border p-1.5 rounded-md min-w-[180px] flex items-center gap-1.5 justify-between">
                                              <span className="font-medium">{off.name}</span>
                                              <Badge
                                                variant="outline"
                                                className="text-[9px] scale-90 px-1 bg-muted"
                                              >
                                                Cap: {off.capacity}
                                              </Badge>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
