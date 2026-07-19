import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardShell, PageTitle } from "@/components/elysniq/DashboardShell";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth/auth-context";
import { toast } from "sonner";
import { Home, User, Settings as SettingsIcon, Shield, Bell, KeyRound, LogOut } from "lucide-react";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — ELYSNIQ" }] }),
  component: SettingsPage,
});

const nav = [
  { label: "Dashboard", path: "/", icon: <Home className="h-4 w-4" /> },
  { label: "Profile", path: "/profile", icon: <User className="h-4 w-4" /> },
  { label: "Settings", path: "/settings", icon: <SettingsIcon className="h-4 w-4" /> },
];

function SettingsPage() {
  return (
    <ProtectedRoute>
      <DashboardShell nav={nav}>
        <SettingsContent />
      </DashboardShell>
    </ProtectedRoute>
  );
}

function SettingsContent() {
  const { user, updateUser } = useAuth();
  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName, setLastName] = useState(user?.lastName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [language, setLanguage] = useState(user?.language ?? "en");
  const [timezone, setTimezone] = useState(user?.timezone ?? "Africa/Dar_es_Salaam");
  const [twoFA, setTwoFA] = useState(user?.twoFactorEnabled ?? false);

  const save = () => {
    updateUser({ firstName, lastName, phone, language, timezone, twoFactorEnabled: twoFA });
    toast.success("Settings saved");
  };

  return (
    <>
      <PageTitle
        title="Account settings"
        subtitle="Manage your profile, security and preferences"
      />

      <Tabs defaultValue="account" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="account">
            <User className="h-4 w-4 mr-1" />
            Account
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="h-4 w-4 mr-1" />
            Security
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="h-4 w-4 mr-1" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="sessions">
            <LogOut className="h-4 w-4 mr-1" />
            Sessions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="account" className="space-y-6">
          <Card title="Personal information">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="First name">
                <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </Field>
              <Field label="Last name">
                <Input value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </Field>
              <Field label="Email">
                <Input value={user?.email} disabled />
              </Field>
              <Field label="Phone">
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
              </Field>
              <Field label="Institution">
                <Input value={user?.institution ?? ""} disabled />
              </Field>
              <Field label="Department">
                <Input value={user?.department ?? ""} disabled />
              </Field>
            </div>
          </Card>

          <Card title="Localization">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Language">
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="sw">Kiswahili</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Timezone">
                <Select value={timezone} onValueChange={setTimezone}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Africa/Dar_es_Salaam">Africa/Dar es Salaam (EAT)</SelectItem>
                    <SelectItem value="Africa/Nairobi">Africa/Nairobi (EAT)</SelectItem>
                    <SelectItem value="UTC">UTC</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>
          </Card>

          <div className="flex justify-end">
            <Button onClick={save} className="bg-brand-gradient text-primary-foreground">
              Save changes
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card title="Password">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Current password">
                <Input type="password" placeholder="••••••••" />
              </Field>
              <div />
              <Field label="New password">
                <Input type="password" placeholder="••••••••" />
              </Field>
              <Field label="Confirm new password">
                <Input type="password" placeholder="••••••••" />
              </Field>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <KeyRound className="h-3 w-3" />
                Passwords are Argon2 hashed and never stored in plaintext.
              </p>
              <Button variant="outline" onClick={() => toast.success("Password updated")}>
                Update password
              </Button>
            </div>
          </Card>

          <Card title="Two-factor authentication">
            <ToggleRow
              label="Authenticator app (TOTP)"
              hint="Use Google Authenticator, 1Password or Authy to generate 6-digit codes."
              checked={twoFA}
              onChange={setTwoFA}
            />
            <ToggleRow
              label="SMS backup"
              hint="Receive backup codes on your registered phone."
              checked={false}
              onChange={() => {}}
            />
          </Card>

          <Card title="Advanced">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">Force sign out on all other devices</p>
                <p className="text-sm text-muted-foreground">
                  Invalidate every active session except this one.
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => toast.success("All other sessions signed out")}
              >
                Sign out others
              </Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card title="Notification preferences">
            {[
              ["Order updates", "Every status change (preparing, ready, delivered).", true],
              ["Security alerts", "Sign-ins from new devices and password changes.", true],
              ["Promotions & offers", "Discounts, new menus, weekly digest.", false],
              ["Institution announcements", "Messages from your institution admin.", true],
            ].map(([label, hint, def]) => (
              <ToggleRow
                key={label as string}
                label={label as string}
                hint={hint as string}
                checked={def as boolean}
                onChange={() => {}}
              />
            ))}
          </Card>
        </TabsContent>

        <TabsContent value="sessions" className="space-y-6">
          <Card title="Active sessions">
            <ul className="divide-y divide-border">
              {[
                {
                  d: "Chrome · macOS",
                  ip: "41.86.12.4",
                  loc: "Dar es Salaam, TZ",
                  current: true,
                  when: "Now",
                },
                {
                  d: "ELYSNIQ iOS",
                  ip: "196.44.7.11",
                  loc: "Dar es Salaam, TZ",
                  current: false,
                  when: "3 h ago",
                },
                {
                  d: "Safari · iPad",
                  ip: "102.221.11.9",
                  loc: "Arusha, TZ",
                  current: false,
                  when: "Yesterday",
                },
              ].map((s) => (
                <li key={s.d + s.when} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm">
                      {s.d}{" "}
                      {s.current && (
                        <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-success text-white">
                          This device
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {s.loc} · {s.ip} · {s.when}
                    </p>
                  </div>
                  {!s.current && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toast.success("Session revoked")}
                    >
                      Revoke
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-6">
      <h3 className="font-bold mb-4">{title}</h3>
      {children}
    </section>
  );
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-xs font-medium">{label}</Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}
function ToggleRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
      <div className="pr-4">
        <p className="font-semibold text-sm">{label}</p>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
