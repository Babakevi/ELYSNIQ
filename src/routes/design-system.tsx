import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import {
  Bell,
  Check,
  Heart,
  Leaf,
  Loader2,
  Plus,
  Search,
  Settings,
  Star,
  Trash2,
  Upload,
  Utensils,
  Clock,
  ShoppingCart,
  AlertTriangle,
  Info,
  CheckCircle2,
  XCircle,
  Home,
  ChevronRight,
  Filter,
  MoreHorizontal,
  Download,
  ArrowUpRight,
} from "lucide-react";

import { Logo } from "@/components/elysniq/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { formatTZS } from "@/lib/elysniq-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/design-system")({
  component: DesignSystemPage,
  head: () => ({
    meta: [
      { title: "ELYSNIQ · Design System" },
      {
        name: "description",
        content:
          "The ELYSNIQ design system — tokens, components, and patterns powering every cafeteria experience.",
      },
    ],
  }),
});

/* ─────────────────────────────  Section shell  ───────────────────────────── */
function Section({
  id,
  eyebrow,
  title,
  description,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 space-y-6">
      <header className="space-y-1.5">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
        <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
        {description && <p className="text-muted-foreground max-w-2xl">{description}</p>}
      </header>
      {children}
    </section>
  );
}

function Tile({
  title,
  children,
  className,
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)]",
        className,
      )}
    >
      {title && (
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
          {title}
        </p>
      )}
      {children}
    </div>
  );
}

/* ─────────────────────────────  Tokens  ─────────────────────────────────── */
const COLORS: { name: string; token: string; hex: string; text?: string }[] = [
  { name: "Primary", token: "primary", hex: "#64CE6C" },
  { name: "Secondary", token: "secondary", hex: "#D46140" },
  { name: "Background", token: "background", hex: "#F8FAF8", text: "text-foreground" },
  { name: "Surface", token: "card", hex: "#FFFFFF", text: "text-foreground" },
  { name: "Foreground", token: "foreground", hex: "#202124" },
  { name: "Muted", token: "muted", hex: "#F3F4F6", text: "text-foreground" },
  { name: "Border", token: "border", hex: "#E5E7EB", text: "text-foreground" },
  { name: "Success", token: "success", hex: "#22C55E" },
  { name: "Warning", token: "warning", hex: "#F59E0B" },
  { name: "Danger", token: "destructive", hex: "#EF4444" },
  { name: "Info", token: "info", hex: "#3B82F6" },
  { name: "Selected", token: "primary-soft", hex: "#ECFDF3", text: "text-foreground" },
];

const SPACING = [4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96];

const TYPO = [
  {
    name: "Display Large",
    cls: "text-6xl lg:text-7xl font-black tracking-tight",
    sample: "Eat Smarter.",
  },
  { name: "Display Medium", cls: "text-5xl font-black tracking-tight", sample: "Order Faster." },
  { name: "Heading 1", cls: "text-4xl font-bold tracking-tight", sample: "Today's cafeterias" },
  { name: "Heading 2", cls: "text-3xl font-bold tracking-tight", sample: "Popular meals" },
  { name: "Heading 3", cls: "text-2xl font-semibold", sample: "Section title" },
  { name: "Heading 4", cls: "text-xl font-semibold", sample: "Card title" },
  {
    name: "Subtitle",
    cls: "text-base font-medium text-muted-foreground",
    sample: "Fresh from the kitchen",
  },
  {
    name: "Body Large",
    cls: "text-lg",
    sample: "Balanced grain bowl with chickpeas, roasted veg and tahini.",
  },
  { name: "Body Medium", cls: "text-base", sample: "Standard body text used across dashboards." },
  {
    name: "Body Small",
    cls: "text-sm text-muted-foreground",
    sample: "Small helper copy and metadata.",
  },
  {
    name: "Caption",
    cls: "text-xs text-muted-foreground uppercase tracking-wider",
    sample: "Prep · 6 min",
  },
];

const RADII = [
  { name: "Inputs", value: "12px", cls: "rounded-xl" },
  { name: "Buttons", value: "12px", cls: "rounded-xl" },
  { name: "Cards", value: "18px", cls: "rounded-[18px]" },
  { name: "Dialogs", value: "20px", cls: "rounded-[20px]" },
  { name: "Badges", value: "999px", cls: "rounded-full" },
];

const SHADOWS = [
  { name: "sm", cls: "shadow-sm" },
  { name: "md", cls: "shadow-md" },
  { name: "lg", cls: "shadow-lg" },
  { name: "xl", cls: "shadow-xl" },
  { name: "elegant", cls: "shadow-elegant" },
];

/* ─────────────────────────────  Page  ────────────────────────────────────── */
function DesignSystemPage() {
  const [otp, setOtp] = useState("");
  const [progress] = useState(64);

  const nav = [
    { id: "foundations", label: "Foundations" },
    { id: "typography", label: "Typography" },
    { id: "buttons", label: "Buttons" },
    { id: "forms", label: "Forms" },
    { id: "cards", label: "Cards" },
    { id: "tables", label: "Tables" },
    { id: "feedback", label: "Feedback" },
    { id: "navigation", label: "Navigation" },
    { id: "empty-loading", label: "Empty & loading" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6 min-w-0">
            <Logo />
            <Badge
              variant="secondary"
              className="hidden sm:inline-flex bg-primary-soft text-accent-foreground border-transparent"
            >
              Design System v1.0
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/">
              <Button variant="ghost" size="sm">
                Home
              </Button>
            </Link>
            <Link to="/customer">
              <Button size="sm" className="bg-primary text-primary-foreground">
                Open app
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10 grid lg:grid-cols-[220px_1fr] gap-10">
        {/* Side nav */}
        <aside className="hidden lg:block">
          <nav className="sticky top-24 space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground mb-3">
              Sections
            </p>
            {nav.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                className="block rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                {n.label}
              </a>
            ))}
          </nav>
        </aside>

        <div className="space-y-16 min-w-0">
          {/* Hero */}
          <div className="rounded-[24px] bg-brand-gradient p-8 lg:p-12 text-primary-foreground shadow-elegant relative overflow-hidden">
            <div className="absolute inset-0 bg-mesh opacity-30" />
            <div className="relative max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] opacity-80">
                ELYSNIQ · Design
              </p>
              <h1 className="mt-3 text-4xl lg:text-5xl font-black tracking-tight">
                The design language behind every meal.
              </h1>
              <p className="mt-4 opacity-90">
                A modern, enterprise-grade system built on Inter, an 8-point grid, and the ELYSNIQ
                green & orange. All components below are the real primitives used across customer,
                vendor, kitchen, cashier, institution and admin surfaces.
              </p>
            </div>
          </div>

          {/* Foundations */}
          <Section
            id="foundations"
            eyebrow="Foundations"
            title="Color, spacing, radius & elevation"
            description="Tokens are defined once in src/styles.css and consumed via Tailwind utilities. Never hardcode hex values in components."
          >
            <Tile title="Color tokens">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {COLORS.map((c) => (
                  <div key={c.name} className="rounded-xl border border-border overflow-hidden">
                    <div
                      className={cn(
                        "h-20 flex items-end p-3 text-xs font-semibold",
                        c.text ?? "text-white",
                      )}
                      style={{ backgroundColor: c.hex }}
                    >
                      {c.hex}
                    </div>
                    <div className="p-3">
                      <p className="text-sm font-semibold">{c.name}</p>
                      <p className="text-xs text-muted-foreground font-mono">--{c.token}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Tile>

            <div className="grid lg:grid-cols-2 gap-6">
              <Tile title="Spacing · 8-pt grid">
                <div className="space-y-2">
                  {SPACING.map((s) => (
                    <div key={s} className="flex items-center gap-3">
                      <span className="w-10 text-xs font-mono text-muted-foreground">{s}px</span>
                      <div className="h-3 rounded bg-primary/70" style={{ width: `${s * 2}px` }} />
                    </div>
                  ))}
                </div>
              </Tile>

              <Tile title="Radius">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {RADII.map((r) => (
                    <div key={r.name} className="text-center">
                      <div
                        className={cn("h-20 bg-primary/15 border border-primary/30 mx-auto", r.cls)}
                      />
                      <p className="mt-2 text-sm font-semibold">{r.name}</p>
                      <p className="text-xs text-muted-foreground font-mono">{r.value}</p>
                    </div>
                  ))}
                </div>
              </Tile>
            </div>

            <Tile title="Elevation">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {SHADOWS.map((s) => (
                  <div key={s.name} className="text-center">
                    <div className={cn("h-20 rounded-xl bg-card border border-border", s.cls)} />
                    <p className="mt-2 text-xs font-mono text-muted-foreground">{s.name}</p>
                  </div>
                ))}
              </div>
            </Tile>
          </Section>

          {/* Typography */}
          <Section
            id="typography"
            eyebrow="Type"
            title="Inter"
            description="A single humanist-sans family covers the full hierarchy — display down to caption."
          >
            <Tile>
              <div className="space-y-6">
                {TYPO.map((t) => (
                  <div
                    key={t.name}
                    className="grid sm:grid-cols-[160px_1fr] gap-2 sm:gap-6 items-baseline border-b border-border/50 last:border-0 pb-4 last:pb-0"
                  >
                    <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                      {t.name}
                    </p>
                    <p className={t.cls}>{t.sample}</p>
                  </div>
                ))}
              </div>
            </Tile>
          </Section>

          {/* Buttons */}
          <Section
            id="buttons"
            eyebrow="Actions"
            title="Buttons"
            description="Primary, secondary, outlined, ghost, danger, icon-only and FAB — all keyboard & focus accessible."
          >
            <Tile title="Variants">
              <div className="flex flex-wrap gap-3">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Primary
                </Button>
                <Button
                  variant="secondary"
                  className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
                >
                  Secondary
                </Button>
                <Button variant="outline">Outlined</Button>
                <Button variant="ghost">Text</Button>
                <Button variant="destructive">Danger</Button>
                <Button disabled>Disabled</Button>
                <Button className="bg-primary text-primary-foreground" disabled>
                  <Loader2 className="animate-spin" /> Loading
                </Button>
              </div>
            </Tile>

            <div className="grid md:grid-cols-2 gap-6">
              <Tile title="With icons">
                <div className="flex flex-wrap gap-3">
                  <Button className="bg-primary text-primary-foreground">
                    <Plus /> Add meal
                  </Button>
                  <Button variant="outline">
                    <Download /> Export
                  </Button>
                  <Button variant="ghost">
                    <Filter /> Filter
                  </Button>
                  <Button variant="destructive">
                    <Trash2 /> Delete
                  </Button>
                </div>
              </Tile>
              <Tile title="Icon & FAB">
                <div className="flex flex-wrap items-center gap-4">
                  <Button size="icon" variant="outline" aria-label="Search">
                    <Search />
                  </Button>
                  <Button size="icon" variant="ghost" aria-label="Notifications">
                    <Bell />
                  </Button>
                  <Button
                    size="icon"
                    className="bg-primary text-primary-foreground"
                    aria-label="Settings"
                  >
                    <Settings />
                  </Button>
                  <Button
                    size="icon"
                    className="h-14 w-14 rounded-full bg-brand-gradient text-primary-foreground shadow-elegant"
                    aria-label="Add"
                  >
                    <Plus className="!h-6 !w-6" />
                  </Button>
                </div>
              </Tile>
            </div>

            <Tile title="Sizes">
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm" className="bg-primary text-primary-foreground">
                  Small
                </Button>
                <Button className="bg-primary text-primary-foreground">Default</Button>
                <Button size="lg" className="bg-primary text-primary-foreground">
                  Large
                </Button>
              </div>
            </Tile>
          </Section>

          {/* Forms */}
          <Section
            id="forms"
            eyebrow="Input"
            title="Form controls"
            description="Consistent inputs with helper, error and success states — all built on shadcn primitives."
          >
            <div className="grid lg:grid-cols-2 gap-6">
              <Tile title="Text inputs">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="ds-email">Email</Label>
                    <Input id="ds-email" type="email" placeholder="you@elysniq.co.tz" />
                    <p className="text-xs text-muted-foreground">We'll send order updates here.</p>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ds-search">Search</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="ds-search"
                        placeholder="Search meals, cafeterias…"
                        className="pl-9"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ds-err">Password</Label>
                    <Input
                      id="ds-err"
                      type="password"
                      defaultValue="short"
                      aria-invalid
                      className="border-destructive focus-visible:ring-destructive/30"
                    />
                    <p className="text-xs text-destructive">Must be at least 8 characters.</p>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ds-ok">Full name</Label>
                    <div className="relative">
                      <Input
                        id="ds-ok"
                        defaultValue="Amina Juma"
                        className="border-success/70 focus-visible:ring-success/30"
                      />
                      <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-success" />
                    </div>
                    <p className="text-xs text-success">Looks good.</p>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ds-desc">Description</Label>
                    <Textarea id="ds-desc" placeholder="Tell us about the meal…" rows={3} />
                  </div>
                </div>
              </Tile>

              <Tile title="Selection & toggles">
                <div className="space-y-6">
                  <div className="space-y-1.5">
                    <Label>Cafeteria</Label>
                    <Select defaultValue="udsm">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="udsm">UDSM Main Cafeteria</SelectItem>
                        <SelectItem value="muhas">MUHAS Health Café</SelectItem>
                        <SelectItem value="ardhi">Ardhi Bistro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Dietary preferences</Label>
                    <div className="flex flex-wrap gap-4">
                      <label className="flex items-center gap-2 text-sm">
                        <Checkbox defaultChecked /> Vegetarian
                      </label>
                      <label className="flex items-center gap-2 text-sm">
                        <Checkbox /> Vegan
                      </label>
                      <label className="flex items-center gap-2 text-sm">
                        <Checkbox defaultChecked /> Halal
                      </label>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Delivery</Label>
                    <RadioGroup defaultValue="pickup" className="flex gap-4">
                      <label className="flex items-center gap-2 text-sm">
                        <RadioGroupItem value="pickup" /> Pickup
                      </label>
                      <label className="flex items-center gap-2 text-sm">
                        <RadioGroupItem value="dinein" /> Dine-in
                      </label>
                      <label className="flex items-center gap-2 text-sm">
                        <RadioGroupItem value="deliver" /> Deliver
                      </label>
                    </RadioGroup>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-border p-4">
                    <div>
                      <p className="text-sm font-semibold">Order notifications</p>
                      <p className="text-xs text-muted-foreground">
                        Get pinged when your meal is ready.
                      </p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="space-y-2">
                    <Label>Spice level</Label>
                    <Slider defaultValue={[40]} max={100} step={10} />
                  </div>
                </div>
              </Tile>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Tile title="OTP · one-time code">
                <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                  <InputOTPGroup>
                    {Array.from({ length: 6 }).map((_, i) => (
                      <InputOTPSlot key={i} index={i} />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
                <p className="mt-3 text-xs text-muted-foreground">Sent to +255 7•• ••• 421</p>
              </Tile>
              <Tile title="File upload">
                <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border p-8 text-center cursor-pointer hover:bg-muted/50 transition-colors">
                  <Upload className="h-6 w-6 text-muted-foreground" />
                  <p className="text-sm font-medium">Drop meal photo here</p>
                  <p className="text-xs text-muted-foreground">PNG or JPG · up to 5 MB</p>
                  <input type="file" className="hidden" />
                </label>
              </Tile>
            </div>
          </Section>

          {/* Cards */}
          <Section
            id="cards"
            eyebrow="Surfaces"
            title="Cards"
            description="Dashboard stats, meal cards, promotions and quick-actions built from the same tokens."
          >
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  l: "Revenue today",
                  v: formatTZS(4820000),
                  t: "▲ 12.4%",
                  i: ShoppingCart,
                  tint: "primary",
                },
                { l: "Orders", v: "1,284", t: "▲ 8.1%", i: Utensils, tint: "secondary" },
                { l: "Avg prep", v: "6.2m", t: "▼ 0.8m", i: Clock, tint: "info" },
                { l: "Rating", v: "4.8★", t: "▲ 0.1", i: Star, tint: "warning" },
              ].map((s) => (
                <Card key={s.l} className="rounded-[18px]">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {s.l}
                      </p>
                      <div
                        className={cn(
                          "h-9 w-9 grid place-items-center rounded-lg",
                          s.tint === "primary" && "bg-primary/10 text-primary",
                          s.tint === "secondary" && "bg-secondary/10 text-secondary",
                          s.tint === "info" && "bg-info/10 text-info",
                          s.tint === "warning" && "bg-warning/10 text-warning",
                        )}
                      >
                        <s.i className="h-4 w-4" />
                      </div>
                    </div>
                    <p className="mt-3 text-2xl font-bold">{s.v}</p>
                    <p className="mt-1 text-xs text-success">{s.t}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* Meal card */}
              <Card className="rounded-[18px] overflow-hidden group">
                <div className="relative h-40 bg-brand-gradient">
                  <div className="absolute inset-0 bg-mesh opacity-40" />
                  <button
                    aria-label="Favorite"
                    className="absolute top-3 right-3 h-9 w-9 grid place-items-center rounded-full bg-card/90 backdrop-blur text-secondary hover:scale-105 transition-transform"
                  >
                    <Heart className="h-4 w-4" />
                  </button>
                  <div className="absolute bottom-3 left-3 flex gap-1.5">
                    <Badge className="bg-success/90 text-white border-0">
                      <Leaf className="h-3 w-3" /> Healthy
                    </Badge>
                    <Badge className="bg-secondary text-white border-0">-15%</Badge>
                  </div>
                </div>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-bold truncate">Grain Bowl Deluxe</h4>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                        Chickpeas, roasted veg, quinoa and tahini dressing.
                      </p>
                    </div>
                    <span className="flex items-center gap-1 text-xs font-semibold shrink-0">
                      <Star className="h-3 w-3 fill-warning text-warning" /> 4.9
                    </span>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold">{formatTZS(9500)}</p>
                      <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" /> 6 min
                      </p>
                    </div>
                    <Button size="sm" className="bg-primary text-primary-foreground">
                      <Plus /> Add
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Order card */}
              <Card className="rounded-[18px]">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Order #EL-2384</CardTitle>
                    <Badge className="bg-primary-soft text-accent-foreground border-transparent">
                      Preparing
                    </Badge>
                  </div>
                  <CardDescription>UDSM Main Cafeteria · Amina J.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Grain Bowl Deluxe × 1</span>
                    <span>{formatTZS(9500)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Fresh juice × 2</span>
                    <span>{formatTZS(6000)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span>{formatTZS(15500)}</span>
                  </div>
                </CardContent>
                <CardFooter className="gap-2">
                  <Button variant="outline" className="flex-1">
                    Details
                  </Button>
                  <Button className="flex-1 bg-primary text-primary-foreground">Mark ready</Button>
                </CardFooter>
              </Card>

              {/* Promotion */}
              <Card className="rounded-[18px] overflow-hidden bg-warm-gradient text-white border-0">
                <CardContent className="p-6 relative">
                  <div className="absolute inset-0 bg-mesh opacity-25" />
                  <div className="relative">
                    <Badge className="bg-white/20 text-white border-0 backdrop-blur">Limited</Badge>
                    <h4 className="mt-4 text-2xl font-black">20% off healthy meals</h4>
                    <p className="mt-1 text-sm opacity-90">Every weekday at MUHAS Health Café.</p>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="mt-4 bg-white text-secondary hover:bg-white/90"
                    >
                      Redeem <ArrowUpRight className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </Section>

          {/* Tables */}
          <Section
            id="tables"
            eyebrow="Data"
            title="Enterprise data tables"
            description="Sortable, searchable, filterable — with row selection, sticky headers and bulk actions."
          >
            <Tile>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="relative flex-1 min-w-[220px] max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search orders…" className="pl-9" />
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Filter /> Filter
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download /> Export
                  </Button>
                </div>
              </div>
              <div className="rounded-xl border border-border overflow-hidden">
                <Table>
                  <TableHeader className="bg-muted/60">
                    <TableRow>
                      <TableHead className="w-10">
                        <Checkbox />
                      </TableHead>
                      <TableHead>Order</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Cafeteria</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="w-10" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[
                      {
                        id: "EL-2384",
                        c: "Amina Juma",
                        caf: "UDSM Main",
                        s: "Preparing",
                        amt: 15500,
                        tone: "primary",
                      },
                      {
                        id: "EL-2383",
                        c: "Baraka Mushi",
                        caf: "MUHAS Café",
                        s: "Ready",
                        amt: 8200,
                        tone: "success",
                      },
                      {
                        id: "EL-2382",
                        c: "Fatma Said",
                        caf: "Ardhi Bistro",
                        s: "Paid",
                        amt: 22400,
                        tone: "info",
                      },
                      {
                        id: "EL-2381",
                        c: "Neema Chacha",
                        caf: "UDSM Main",
                        s: "Cancelled",
                        amt: 5000,
                        tone: "danger",
                      },
                    ].map((r) => (
                      <TableRow key={r.id} className="hover:bg-muted/40">
                        <TableCell>
                          <Checkbox />
                        </TableCell>
                        <TableCell className="font-mono text-xs">{r.id}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-7 w-7">
                              <AvatarFallback className="text-[10px]">
                                {r.c
                                  .split(" ")
                                  .map((x) => x[0])
                                  .join("")}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm">{r.c}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{r.caf}</TableCell>
                        <TableCell>
                          <Badge
                            className={cn(
                              "border-transparent",
                              r.tone === "primary" && "bg-primary-soft text-accent-foreground",
                              r.tone === "success" && "bg-success/15 text-success",
                              r.tone === "info" && "bg-info/15 text-info",
                              r.tone === "danger" && "bg-destructive/15 text-destructive",
                            )}
                          >
                            {r.s}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatTZS(r.amt)}
                        </TableCell>
                        <TableCell>
                          <Button size="icon" variant="ghost" aria-label="More">
                            <MoreHorizontal />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                <span>Showing 1–4 of 128</span>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    Previous
                  </Button>
                  <Button size="sm" variant="outline">
                    Next
                  </Button>
                </div>
              </div>
            </Tile>
          </Section>

          {/* Feedback */}
          <Section id="feedback" eyebrow="Feedback" title="Alerts, dialogs & toasts">
            <div className="grid md:grid-cols-2 gap-4">
              <Alert className="border-info/30 bg-info/5">
                <Info className="h-4 w-4 text-info" />
                <AlertTitle>Heads up</AlertTitle>
                <AlertDescription>
                  Kitchen closes at 21:00. Orders after 20:30 may be delayed.
                </AlertDescription>
              </Alert>
              <Alert className="border-success/30 bg-success/5">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <AlertTitle>Payment received</AlertTitle>
                <AlertDescription>
                  Order #EL-2382 confirmed for {formatTZS(22400)}.
                </AlertDescription>
              </Alert>
              <Alert className="border-warning/30 bg-warning/5">
                <AlertTriangle className="h-4 w-4 text-warning" />
                <AlertTitle>Low stock</AlertTitle>
                <AlertDescription>
                  Chapati inventory is below 20 units at UDSM Main.
                </AlertDescription>
              </Alert>
              <Alert className="border-destructive/30 bg-destructive/5">
                <XCircle className="h-4 w-4 text-destructive" />
                <AlertTitle>Payment failed</AlertTitle>
                <AlertDescription>
                  Card declined. Ask the customer to retry with M-Pesa.
                </AlertDescription>
              </Alert>
            </div>

            <Tile title="Dialog & toast">
              <div className="flex flex-wrap gap-3">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline">Open dialog</Button>
                  </DialogTrigger>
                  <DialogContent className="rounded-[20px]">
                    <DialogHeader>
                      <DialogTitle>Cancel order #EL-2384?</DialogTitle>
                      <DialogDescription>
                        This will refund the customer and notify the kitchen. This action can't be
                        undone.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button variant="outline">Keep order</Button>
                      <Button variant="destructive">Cancel order</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <Button
                  onClick={() =>
                    toast.success("Order marked ready", {
                      description: "Customer has been notified.",
                    })
                  }
                >
                  Trigger toast
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => toast.error("Payment failed", { description: "Card declined." })}
                >
                  Error toast
                </Button>
              </div>
            </Tile>

            <Tile title="Progress">
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Order preparation</span>
                    <span className="font-semibold">{progress}%</span>
                  </div>
                  <Progress value={progress} />
                </div>
                <div className="flex items-center gap-3">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  <span className="text-sm text-muted-foreground">Syncing kitchen display…</span>
                </div>
              </div>
            </Tile>
          </Section>

          {/* Navigation */}
          <Section id="navigation" eyebrow="Wayfinding" title="Navigation">
            <Tile title="Breadcrumbs">
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link to="/">Home</Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link to="/admin">Admin</Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Design system</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </Tile>

            <div className="grid md:grid-cols-2 gap-6">
              <Tile title="Tabs">
                <Tabs defaultValue="overview">
                  <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="orders">Orders</TabsTrigger>
                    <TabsTrigger value="menu">Menu</TabsTrigger>
                    <TabsTrigger value="team">Team</TabsTrigger>
                  </TabsList>
                  <TabsContent value="overview" className="pt-4 text-sm text-muted-foreground">
                    Today: 128 orders · {formatTZS(4820000)} revenue.
                  </TabsContent>
                  <TabsContent value="orders" className="pt-4 text-sm text-muted-foreground">
                    Live orders queue.
                  </TabsContent>
                  <TabsContent value="menu" className="pt-4 text-sm text-muted-foreground">
                    Menu editor.
                  </TabsContent>
                  <TabsContent value="team" className="pt-4 text-sm text-muted-foreground">
                    Staff roster & shifts.
                  </TabsContent>
                </Tabs>
              </Tile>

              <Tile title="Mobile bottom nav">
                <div className="mx-auto max-w-xs rounded-[28px] border border-border bg-card p-2 shadow-elegant">
                  <div className="grid grid-cols-5 gap-1">
                    {[
                      { i: Home, l: "Home", active: true },
                      { i: Search, l: "Search" },
                      { i: ShoppingCart, l: "Cart" },
                      { i: Bell, l: "Alerts" },
                      { i: Settings, l: "Me" },
                    ].map((n) => (
                      <button
                        key={n.l}
                        className={cn(
                          "flex flex-col items-center justify-center gap-1 py-2 rounded-xl transition-colors",
                          n.active
                            ? "bg-primary-soft text-primary"
                            : "text-muted-foreground hover:bg-muted",
                        )}
                      >
                        <n.i className="h-5 w-5" />
                        <span className="text-[10px] font-semibold">{n.l}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </Tile>
            </div>

            <Tile title="Sidebar item">
              <div className="max-w-sm rounded-xl border border-border bg-card p-2 space-y-1">
                {[
                  { i: Home, l: "Dashboard", active: true, badge: null },
                  { i: ShoppingCart, l: "Orders", active: false, badge: "12" },
                  { i: Utensils, l: "Menu", active: false, badge: null },
                  { i: Bell, l: "Notifications", active: false, badge: "3" },
                  { i: Settings, l: "Settings", active: false, badge: null },
                ].map((n) => (
                  <button
                    key={n.l}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                      n.active
                        ? "bg-primary-soft text-primary font-semibold"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <n.i className="h-4 w-4" />
                    <span className="flex-1 text-left">{n.l}</span>
                    {n.badge && (
                      <Badge className="bg-secondary text-white border-0">{n.badge}</Badge>
                    )}
                    <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                  </button>
                ))}
              </div>
            </Tile>
          </Section>

          {/* Empty & loading */}
          <Section id="empty-loading" eyebrow="States" title="Empty & loading">
            <div className="grid md:grid-cols-2 gap-6">
              <Tile>
                <div className="text-center py-8">
                  <div className="mx-auto h-16 w-16 rounded-2xl bg-primary-soft grid place-items-center text-primary">
                    <ShoppingCart className="h-7 w-7" />
                  </div>
                  <h4 className="mt-4 font-bold text-lg">No orders yet</h4>
                  <p className="text-sm text-muted-foreground mt-1 max-w-xs mx-auto">
                    New orders from your cafeteria will show up here in real-time.
                  </p>
                  <Button className="mt-5 bg-primary text-primary-foreground">
                    <Plus /> Add first menu item
                  </Button>
                </div>
              </Tile>
              <Tile title="Skeleton shimmer">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-12 w-12 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-3 w-2/3" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                  </div>
                  <Skeleton className="h-32 w-full rounded-xl" />
                  <div className="flex gap-2">
                    <Skeleton className="h-8 w-24 rounded-lg" />
                    <Skeleton className="h-8 w-24 rounded-lg" />
                  </div>
                </div>
              </Tile>
            </div>
          </Section>

          {/* Principles footer */}
          <div className="rounded-[24px] border border-border bg-card p-8">
            <h3 className="text-xl font-bold">Design principles</h3>
            <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  t: "Modern & minimal",
                  d: "Every screen earns its ink. Whitespace is a feature.",
                },
                { t: "Mobile-first", d: "44px tap targets, thumb-friendly nav, bottom sheets." },
                { t: "Accessible", d: "WCAG AA contrast, keyboard flows, visible focus." },
                { t: "Tokenized", d: "Colors, radius and spacing come from one source of truth." },
              ].map((p) => (
                <div key={p.t}>
                  <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary grid place-items-center mb-2">
                    <Check className="h-4 w-4" />
                  </div>
                  <p className="font-semibold">{p.t}</p>
                  <p className="text-sm text-muted-foreground mt-1">{p.d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
