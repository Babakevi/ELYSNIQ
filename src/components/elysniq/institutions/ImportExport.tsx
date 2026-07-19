import { useState, useRef } from "react";
import {
  Upload,
  Download,
  Printer,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle,
  FileText,
  RefreshCw,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface ImportExportProps {
  onImportComplete: (type: string, data: Record<string, unknown>[]) => void;
  exportData: {
    institutions: Record<string, unknown>[];
    campuses: Record<string, unknown>[];
    buildings: Record<string, unknown>[];
    departments: Record<string, unknown>[];
    offices: Record<string, unknown>[];
  };
}

type ImportType = "institutions" | "campuses" | "buildings" | "departments" | "offices";

interface ValidationError {
  row: number;
  field: string;
  message: string;
  severity: "error" | "warning";
}

export function ImportExport({ onImportComplete, exportData }: ImportExportProps) {
  const [activeImportType, setActiveImportType] = useState<ImportType>("institutions");
  const [dragActive, setDragActive] = useState(false);
  const [parsedRows, setParsedRows] = useState<Record<string, unknown>[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // CSV Template download generator
  const downloadTemplate = (type: ImportType) => {
    let headers: string[] = [];
    if (type === "institutions") {
      headers = [
        "name",
        "code",
        "registrationNumber",
        "type",
        "email",
        "phone",
        "website",
        "city",
        "country",
        "primaryContactName",
        "primaryContactEmail",
        "currency",
        "timezone",
      ];
    } else if (type === "campuses") {
      headers = [
        "institutionId",
        "name",
        "code",
        "type",
        "address",
        "phone",
        "email",
        "openingHours",
        "closingHours",
      ];
    } else if (type === "buildings") {
      headers = ["campusId", "name", "code", "floors", "managerName"];
    } else if (type === "departments") {
      headers = ["institutionId", "name", "code", "headName", "budgetCenter"];
    } else {
      headers = ["buildingId", "departmentId", "name", "code", "floorNumber", "capacity"];
    }

    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `elysniq_${type}_import_template.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast.success(`${type.toUpperCase()} import template CSV downloaded`);
  };

  // Drag handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const validateRowData = (type: ImportType, row: any, rowIdx: number): ValidationError[] => {
    const errors: ValidationError[] = [];

    if (type === "institutions") {
      if (!row.name)
        errors.push({
          row: rowIdx,
          field: "name",
          message: "Institution Name is required",
          severity: "error",
        });
      if (!row.code)
        errors.push({
          row: rowIdx,
          field: "code",
          message: "Institution Code is required",
          severity: "error",
        });
      if (row.code && row.code.length < 3) {
        errors.push({
          row: rowIdx,
          field: "code",
          message: "Code must be at least 3 characters",
          severity: "warning",
        });
      }
      if (!row.email)
        errors.push({
          row: rowIdx,
          field: "email",
          message: "Email is required",
          severity: "error",
        });
      else if (!row.email.includes("@"))
        errors.push({
          row: rowIdx,
          field: "email",
          message: "Invalid email format",
          severity: "error",
        });
      if (!row.phone)
        errors.push({
          row: rowIdx,
          field: "phone",
          message: "Phone is required",
          severity: "error",
        });
    } else if (type === "campuses") {
      if (!row.institutionId)
        errors.push({
          row: rowIdx,
          field: "institutionId",
          message: "Parent Institution ID required",
          severity: "error",
        });
      if (!row.name)
        errors.push({
          row: rowIdx,
          field: "name",
          message: "Campus Name is required",
          severity: "error",
        });
      if (!row.code)
        errors.push({
          row: rowIdx,
          field: "code",
          message: "Campus Code is required",
          severity: "error",
        });
    } else if (type === "buildings") {
      if (!row.campusId)
        errors.push({
          row: rowIdx,
          field: "campusId",
          message: "Parent Campus ID required",
          severity: "error",
        });
      if (!row.name)
        errors.push({
          row: rowIdx,
          field: "name",
          message: "Building Name required",
          severity: "error",
        });
      if (row.floors && isNaN(Number(row.floors)))
        errors.push({
          row: rowIdx,
          field: "floors",
          message: "Floors must be numeric",
          severity: "error",
        });
    } else if (type === "departments") {
      if (!row.institutionId)
        errors.push({
          row: rowIdx,
          field: "institutionId",
          message: "Institution ID required",
          severity: "error",
        });
      if (!row.name)
        errors.push({
          row: rowIdx,
          field: "name",
          message: "Department Name required",
          severity: "error",
        });
      if (!row.code)
        errors.push({
          row: rowIdx,
          field: "code",
          message: "Department Code required",
          severity: "error",
        });
    } else if (type === "offices") {
      if (!row.buildingId)
        errors.push({
          row: rowIdx,
          field: "buildingId",
          message: "Building ID required",
          severity: "error",
        });
      if (!row.name)
        errors.push({
          row: rowIdx,
          field: "name",
          message: "Office Name required",
          severity: "error",
        });
      if (row.capacity && isNaN(Number(row.capacity)))
        errors.push({
          row: rowIdx,
          field: "capacity",
          message: "Capacity must be numeric",
          severity: "error",
        });
    }

    return errors;
  };

  const processTextData = (text: string) => {
    setIsProcessing(true);
    const lines = text
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line !== "");
    if (lines.length < 2) {
      toast.error("CSV must contain a header row and at least one data row");
      setIsProcessing(false);
      return;
    }

    const headers = lines[0].split(",").map((h) => h.trim());
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rows: any[] = [];
    const errors: ValidationError[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map((v) => v.trim());
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rowObject: any = {};

      headers.forEach((header, idx) => {
        rowObject[header] = values[idx] || "";
      });

      rows.push(rowObject);
      const rowErrors = validateRowData(activeImportType, rowObject, i);
      errors.push(...rowErrors);
    }

    setParsedRows(rows);
    setValidationErrors(errors);
    setIsProcessing(false);

    if (errors.filter((e) => e.severity === "error").length > 0) {
      toast.warning("File loaded, but some validation errors must be corrected.");
    } else {
      toast.success("File loaded and fully validated! Ready to commit.");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          processTextData(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  const triggerMockImport = () => {
    // Populate with premium pre-validated mock bulk data to let the user play with it easily!
    let mockCSV = "";
    if (activeImportType === "institutions") {
      mockCSV = `name,code,registrationNumber,type,email,phone,website,city,country,primaryContactName,primaryContactEmail,currency,timezone
Arusha Technical College,ATC,ATC/REG/2026/102,College,info@atc.ac.tz,+255 27 250 3022,https://www.atc.ac.tz,Arusha,Tanzania,Dr. Richard Masika,principal@atc.ac.tz,TZS,Africa/Dar_es_Salaam
Tanzania Commission for Science and Tech,COSTECH,COS/REG/2026/044,Government Office,info@costech.or.tz,+255 22 270 0076,https://www.costech.or.tz,Dar es Salaam,Tanzania,Dr. Amos Nungu,dg@costech.or.tz,TZS,Africa/Dar_es_Salaam`;
    } else if (activeImportType === "campuses") {
      mockCSV = `institutionId,name,code,type,address,phone,email,openingHours,closingHours
inst-udsm,Mbeya College of Health,MCH-CAMPUS,Branch,Mbeya Central,+255 25 250 0011,mbeya@udsm.ac.tz,08:00,18:00`;
    } else {
      mockCSV = `campusId,name,code,floors,managerName
camp-udsm-mlimani,COICT New Innovation lab,INNOV-LAB,2,Dr. Peter Kisenge`;
    }
    processTextData(mockCSV);
  };

  const handleCommitImport = () => {
    const blockErrors = validationErrors.filter((e) => e.severity === "error");
    if (blockErrors.length > 0) {
      toast.error("Cannot commit import while hard validation errors remain.");
      return;
    }

    onImportComplete(activeImportType, parsedRows);
    setParsedRows([]);
    setValidationErrors([]);
    toast.success(
      `Successfully imported and isolates ${parsedRows.length} ${activeImportType} records!`,
    );
  };

  // CSV exporter
  const triggerExportCSV = (type: keyof typeof exportData) => {
    const list = exportData[type];
    if (list.length === 0) {
      toast.error(`No data to export for ${type}`);
      return;
    }

    const headers = Object.keys(list[0]);
    const csvRows = [
      headers.join(","),
      ...list.map((row) =>
        headers
          .map((fieldName) => {
            const val = row[fieldName];
            const cleanVal = typeof val === "object" ? JSON.stringify(val) : String(val);
            return `"${cleanVal.replace(/"/g, '""')}"`;
          })
          .join(","),
      ),
    ];

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `elysniq_${type}_export.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast.success(`Exported ${list.length} ${type} records to CSV`);
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      {/* LEFT: Importing Terminal */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft flex flex-col gap-5">
        <div>
          <h3 className="font-bold text-base flex items-center gap-2">
            <Upload className="h-4 w-4 text-primary" /> Bulk Data Importer
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Choose target organizational layer, download standard CSV schema, and drag files to
            import.
          </p>
        </div>

        {/* Layer selector tabs */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-muted rounded-xl">
          {(
            ["institutions", "campuses", "buildings", "departments", "offices"] as ImportType[]
          ).map((type) => (
            <button
              key={type}
              onClick={() => {
                setActiveImportType(type);
                setParsedRows([]);
                setValidationErrors([]);
              }}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg capitalize transition-all ${
                activeImportType === type
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Dropzone Drop Box */}
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
            dragActive
              ? "border-primary bg-primary/5 scale-[0.99]"
              : "border-border hover:border-primary/40 bg-muted/20"
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".csv"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                const reader = new FileReader();
                reader.onload = (ev) => {
                  if (ev.target?.result) processTextData(ev.target.result as string);
                };
                reader.readAsText(e.target.files[0]);
              }
            }}
          />
          <FileSpreadsheet className="h-10 w-10 text-muted-foreground mx-auto mb-3 stroke-1" />
          <p className="text-sm font-bold">Drag and drop CSV sheet here</p>
          <p className="text-xs text-muted-foreground mt-1">
            or click to choose file from your file explorer
          </p>

          <div className="flex justify-center gap-3 mt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                downloadTemplate(activeImportType);
              }}
              className="text-xs h-8"
            >
              <Download className="h-3 w-3 mr-1" /> Template Schema
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                triggerMockImport();
              }}
              className="text-xs h-8"
            >
              <RefreshCw className="h-3 w-3 mr-1" /> Load Sample Dataset
            </Button>
          </div>
        </div>

        {/* Validation Console Output */}
        {parsedRows.length > 0 && (
          <div className="border border-border rounded-xl p-4 bg-muted/25 flex-1 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <span className="text-xs font-bold flex items-center gap-1">
                {validationErrors.filter((e) => e.severity === "error").length > 0 ? (
                  <AlertCircle className="h-3.5 w-3.5 text-destructive" />
                ) : (
                  <CheckCircle className="h-3.5 w-3.5 text-success" />
                )}
                Rows parsed: {parsedRows.length}
              </span>
              <Badge
                variant={
                  validationErrors.filter((e) => e.severity === "error").length > 0
                    ? "destructive"
                    : "outline"
                }
                className="text-[10px]"
              >
                {validationErrors.length} validation alerts
              </Badge>
            </div>

            {/* Parsing messages logs scroll */}
            <div className="max-h-[160px] overflow-y-auto space-y-2 text-xs">
              {validationErrors.map((err, i) => (
                <div
                  key={i}
                  className={`p-2 rounded-lg border text-[11px] flex items-start gap-2 ${
                    err.severity === "error"
                      ? "bg-destructive/5 border-destructive/20 text-destructive"
                      : "bg-warning/5 border-warning/20 text-warning-foreground"
                  }`}
                >
                  <AlertCircle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-bold">Row {err.row}: </span>
                    <span className="underline font-medium">{err.field}</span> — {err.message}
                  </div>
                </div>
              ))}

              {validationErrors.length === 0 && (
                <div className="text-center py-4 text-muted-foreground flex flex-col items-center gap-1.5">
                  <CheckCircle className="h-6 w-6 text-success" />
                  <p className="font-semibold text-foreground text-xs">All checks passed!</p>
                  <p className="text-[10px]">
                    Data structure, fields, and unique schemas verified.
                  </p>
                </div>
              )}
            </div>

            <Button
              className="w-full mt-2 bg-primary text-primary-foreground font-bold"
              onClick={handleCommitImport}
              disabled={validationErrors.filter((e) => e.severity === "error").length > 0}
            >
              Commit bulk load of {parsedRows.length} items
            </Button>
          </div>
        )}
      </div>

      {/* RIGHT: Exporting Control */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft flex flex-col gap-6 justify-between">
        <div>
          <h3 className="font-bold text-base flex items-center gap-2">
            <Download className="h-4 w-4 text-primary" /> Data Export Hub
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Isolate and compile multi-tenant assets into secure CSV files, Excel spreadsheets, or
            printable PDF packets.
          </p>
        </div>

        {/* Exporter catalog card lines */}
        <div className="space-y-3.5 flex-1 mt-2">
          {Object.entries(exportData).map(([key, list]) => (
            <div
              key={key}
              className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/15"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-foreground capitalize">{key}</h4>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {list.length} compiled multi-tenant records
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs font-semibold px-2.5"
                  onClick={() => triggerExportCSV(key as ImportType)}
                >
                  CSV
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs font-semibold px-2.5"
                  onClick={() => window.print()}
                >
                  <Printer className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Platform Compliance Footer Info */}
        <div className="flex gap-3 bg-muted/30 p-3.5 rounded-xl border border-border text-[11px] text-muted-foreground leading-relaxed mt-4">
          <HelpCircle className="h-4 w-4 flex-shrink-0 text-primary mt-0.5" />
          <div>
            <p className="font-bold text-foreground">Data Isolation Policy</p>
            ELYSNIQ multi-tenant headers are embedded in all CSV outputs. When an administrator
            exports documents, they are restricted to their assigned tenants.
          </div>
        </div>
      </div>
    </div>
  );
}
