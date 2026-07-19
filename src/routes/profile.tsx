import { createFileRoute, Link } from "@tanstack/react-router";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell, PageTitle } from "@/components/elysniq/DashboardShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth, getRoleDef, PERMISSIONS } from "@/lib/auth/auth-context";
import {
  Home,
  User,
  Settings as SettingsIcon,
  Shield,
  Bell,
  KeyRound,
  Mail,
  Phone,
  Building2,
  Calendar,
  Clock,
  Edit3,
  Smartphone,
} from "lucide-react";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Profile — ELYSNIQ" }] }),
  component: ProfilePage,
});

const nav = [
  { label: "Dashboard", path: "/", icon: <Home className="h-4 w-4" /> },
  { label: "Profile", path: "/profile", icon: <User className="h-4 w-4" /> },
  { label: "Settings", path: "/settings", icon: <SettingsIcon className="h-4 w-4" /> },
];

function ProfilePage() {
  return (
    <ProtectedRoute>
      <DashboardShell nav={nav}>
        <ProfileContent />
      </DashboardShell>
    </ProtectedRoute>
  );
}

function ProfileContent() {
  const { user } = useAuth();
  if (!user) return null;
  const role = getRoleDef(user.role);
  const perms = role.permissions.includes("*") ? PERMISSIONS.map((p) => p.key) : role.permissions;

  return (
    <>
      <PageTitle
        title="My profile"
        subtitle="Personal information, security & role"
        actions={
          <>
            <Link to="/settings">
              <Button variant="outline">
                <Edit3 className="h-4 w-4 mr-1" />
                Edit profile
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-border bg-card p-6 text-center">
          <Avatar className="mx-auto h-24 w-24">
            <AvatarFallback className="bg-brand-gradient text-primary-foreground text-3xl font-black">
              {user.avatarInitials}
            </AvatarFallback>
          </Avatar>
          <h2 className="mt-4 text-xl font-bold">
            {user.firstName} {user.lastName}
          </h2>
          <p className="text-sm text-muted-foreground">{user.email}</p>
          <Badge className="mt-3" style={{ backgroundColor: role.color, color: "white" }}>
            {role.name}
          </Badge>

          <div className="mt-6 space-y-2 text-sm text-left">
            <Row
              icon={<Mail className="h-4 w-4" />}
              label="Email"
              value={user.email}
              verified={user.emailVerified}
            />
            <Row
              icon={<Phone className="h-4 w-4" />}
              label="Phone"
              value={user.phone}
              verified={user.phoneVerified}
            />
            <Row
              icon={<Building2 className="h-4 w-4" />}
              label="Institution"
              value={user.institution ?? "—"}
            />
            <Row
              icon={<Calendar className="h-4 w-4" />}
              label="Member since"
              value={user.createdAt}
            />
            <Row
              icon={<Clock className="h-4 w-4" />}
              label="Last login"
              value={user.lastLoginAt ?? "—"}
            />
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <section className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold">Security</h3>
              <Link to="/settings">
                <Button variant="ghost" size="sm">
                  <Shield className="h-4 w-4 mr-1" />
                  Manage
                </Button>
              </Link>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <SecurityCard
                icon={<KeyRound className="h-5 w-5" />}
                title="Password"
                value="Set"
                hint="Last changed 42 days ago"
              />
              <SecurityCard
                icon={<Smartphone className="h-5 w-5" />}
                title="2FA"
                value={user.twoFactorEnabled ? "Enabled" : "Disabled"}
                hint={user.twoFactorEnabled ? "Authenticator app" : "Recommended"}
              />
              <SecurityCard
                icon={<Shield className="h-5 w-5" />}
                title="Trusted devices"
                value={String(user.trustedDevices)}
                hint="Active sessions"
              />
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6">
            <h3 className="font-bold mb-2">Role & permissions</h3>
            <p className="text-sm text-muted-foreground mb-4">{role.description}</p>
            <div className="flex flex-wrap gap-1.5">
              {perms.slice(0, 20).map((p) => (
                <Badge key={p} variant="secondary" className="text-[10px] font-mono">
                  {p}
                </Badge>
              ))}
              {role.permissions.includes("*") && (
                <Badge className="bg-secondary text-secondary-foreground text-[10px]">
                  FULL ACCESS
                </Badge>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold">Notifications</h3>
              <Link to="/settings">
                <Button variant="ghost" size="sm">
                  <Bell className="h-4 w-4 mr-1" />
                  Preferences
                </Button>
              </Link>
            </div>
            <ul className="text-sm divide-y divide-border">
              {[
                "Order confirmations & updates",
                "New device sign-in alerts",
                "Password & security changes",
                "Promotions & weekly digest",
              ].map((n) => (
                <li key={n} className="py-2 flex items-center justify-between">
                  <span>{n}</span>
                  <Badge variant="outline" className="text-[10px]">
                    Email · Push
                  </Badge>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}

function Row({
  icon,
  label,
  value,
  verified,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  verified?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-muted/40 p-2.5">
      <span className="text-muted-foreground">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</p>
        <p className="text-sm font-medium truncate">{value}</p>
      </div>
      {verified !== undefined && (
        <Badge
          variant={verified ? "default" : "outline"}
          className={verified ? "bg-success text-white text-[10px]" : "text-[10px]"}
        >
          {verified ? "Verified" : "Unverified"}
        </Badge>
      )}
    </div>
  );
}

function SecurityCard({
  icon,
  title,
  value,
  hint,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-xl bg-muted/40 p-4">
      <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary grid place-items-center">
        {icon}
      </div>
      <p className="mt-3 text-xs uppercase tracking-widest text-muted-foreground">{title}</p>
      <p className="text-lg font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
