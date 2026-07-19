import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { useAuth, getUsers, ROLE_DEFS, getRoleDef, type Role } from "@/lib/auth/auth-context";
import { toast } from "sonner";
import { Eye, EyeOff, ShieldAlert } from "lucide-react";

const searchSchema = z.object({ redirect: z.string().optional() });

export const Route = createFileRoute("/auth/login")({
  head: () => ({ meta: [{ title: "Sign in — ELYSNIQ" }] }),
  validateSearch: searchSchema,
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const search = useSearch({ from: "/auth/login" });
  const { signIn, signInAs } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPw, setShowPw] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const locked = attempts >= 5;

  const routeAfterLogin = (role: Role) => {
    const target = search.redirect || getRoleDef(role).dashboardPath;
    navigate({ to: target });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (locked) return;
    try {
      const user = await signInAs(identifier.trim(), password);
      if (!user) {
        setAttempts((n) => n + 1);
        toast.error("Invalid credentials", {
          description: `Try one of the demo accounts below. (${5 - attempts - 1} attempts left)`,
        });
        return;
      }
      toast.success(`Welcome back, ${user.firstName}`);
      routeAfterLogin(user.role);
    } catch (err: unknown) {
      const error = err as Error;
      setAttempts((n) => n + 1);
      toast.error(error.message || "Invalid credentials", {
        description: `Try one of the demo accounts below. (${5 - attempts - 1} attempts left)`,
      });
    }
  };

  const quickLogin = async (role: Role) => {
    try {
      await signIn(role);
      toast.success(`Signed in as ${getRoleDef(role).name}`);
      routeAfterLogin(role);
    } catch (err: unknown) {
      const error = err as Error;
      toast.error(error.message || "Failed to sign in");
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue to your ELYSNIQ dashboard."
      footer={
        <span className="text-muted-foreground">
          New to ELYSNIQ?{" "}
          <Link to="/auth/register" className="text-primary font-semibold hover:underline">
            Create an account
          </Link>
        </span>
      }
    >
      {locked && (
        <div className="mb-4 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive flex items-start gap-2">
          <ShieldAlert className="h-4 w-4 mt-0.5" />
          <div>
            <p className="font-semibold">Account temporarily locked</p>
            <p className="text-xs mt-0.5">
              Too many failed attempts. Try again in a few minutes or reset your password.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <Label htmlFor="identifier">Email or phone</Label>
          <Input
            id="identifier"
            placeholder="you@company.co.tz"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            autoComplete="username"
            className="mt-1.5"
            disabled={locked}
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link to="/auth/forgot" className="text-xs font-medium text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative mt-1.5">
            <Input
              id="password"
              type={showPw ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              disabled={locked}
              className="pr-10"
            />
            <button
              type="button"
              aria-label={showPw ? "Hide password" : "Show password"}
              onClick={() => setShowPw((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={remember} onCheckedChange={(v) => setRemember(!!v)} />
          <span>Remember this device for 30 days</span>
        </label>

        <Button
          className="w-full bg-brand-gradient text-primary-foreground shadow-elegant"
          disabled={locked}
        >
          Sign in
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-xs uppercase tracking-widest text-muted-foreground">or</span>
        <Separator className="flex-1" />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          type="button"
          onClick={() => toast.info("Google SSO coming soon")}
        >
          <GoogleIcon /> Google
        </Button>
        <Button
          variant="outline"
          type="button"
          onClick={() => toast.info("Microsoft SSO coming soon")}
        >
          <MicrosoftIcon /> Microsoft
        </Button>
      </div>

      <div className="mt-8">
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
          Demo · quick sign-in
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {ROLE_DEFS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => quickLogin(r.id)}
              className="text-left rounded-lg border border-border bg-card px-3 py-2 hover:border-primary/60 hover:bg-primary/5 transition-all"
            >
              <span
                className="inline-block h-2 w-2 rounded-full mr-2"
                style={{ backgroundColor: r.color }}
              />
              <span className="text-xs font-semibold">{r.name}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground">
          Try any email above (e.g. <code>admin@elysniq.co.tz</code>) — password is not checked in
          demo mode.
        </p>
      </div>
    </AuthLayout>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
      />
    </svg>
  );
}
function MicrosoftIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4">
      <rect x="2" y="2" width="9" height="9" fill="#F25022" />
      <rect x="13" y="2" width="9" height="9" fill="#7FBA00" />
      <rect x="2" y="13" width="9" height="9" fill="#00A4EF" />
      <rect x="13" y="13" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}
