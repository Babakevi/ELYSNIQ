import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { z } from "zod";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { validatePassword, isPasswordStrong } from "@/lib/auth/auth-context";
import { toast } from "sonner";
import { Check, X } from "lucide-react";

const searchSchema = z.object({ token: z.string().optional() });

export const Route = createFileRoute("/auth/reset")({
  head: () => ({ meta: [{ title: "Set new password — ELYSNIQ" }] }),
  validateSearch: searchSchema,
  component: ResetPage,
});

function ResetPage() {
  const nav = useNavigate();
  const [pw, setPw] = useState("");
  const [cp, setCp] = useState("");
  const rules = useMemo(() => validatePassword(pw), [pw]);
  const match = pw && pw === cp;
  const ok = isPasswordStrong(pw) && match;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ok) return;
    toast.success("Password updated. Please sign in.");
    nav({ to: "/auth/login" });
  };

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong password you don't use anywhere else."
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label htmlFor="pw">New password</Label>
          <Input
            id="pw"
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="cp">Confirm password</Label>
          <Input
            id="cp"
            type="password"
            value={cp}
            onChange={(e) => setCp(e.target.value)}
            className="mt-1.5"
          />
          {cp && !match && <p className="mt-1 text-xs text-destructive">Passwords don't match.</p>}
        </div>
        <div className="rounded-lg bg-muted/50 p-3">
          <ul className="grid grid-cols-2 gap-1 text-xs">
            {[
              ["8+ characters", rules.length],
              ["Uppercase", rules.upper],
              ["Lowercase", rules.lower],
              ["Number", rules.number],
              ["Special", rules.special],
            ].map(([l, v]) => (
              <li
                key={l as string}
                className={`flex items-center gap-1.5 ${v ? "text-success" : "text-muted-foreground"}`}
              >
                {v ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />} {l as string}
              </li>
            ))}
          </ul>
        </div>
        <Button className="w-full bg-brand-gradient text-primary-foreground" disabled={!ok}>
          Update password
        </Button>
      </form>
    </AuthLayout>
  );
}
