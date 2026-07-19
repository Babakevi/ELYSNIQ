import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { validatePassword, isPasswordStrong, useAuth } from "@/lib/auth/auth-context";
import { toast } from "sonner";
import { Check, X } from "lucide-react";

export const Route = createFileRoute("/auth/register")({
  head: () => ({ meta: [{ title: "Create account — ELYSNIQ" }] }),
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [institution, setInstitution] = useState("");
  const [department, setDepartment] = useState("");
  const [office, setOffice] = useState("");
  const [gender, setGender] = useState<string>("");
  const [dob, setDob] = useState("");
  const [terms, setTerms] = useState(false);
  const [promos, setPromos] = useState(true);

  const pwRules = useMemo(() => validatePassword(password), [password]);
  const passwordsMatch = password.length > 0 && password === confirm;
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const phoneValid = /^\+?[0-9\s-]{7,}$/.test(phone);

  const canSubmit =
    firstName &&
    lastName &&
    emailValid &&
    phoneValid &&
    isPasswordStrong(password) &&
    passwordsMatch &&
    terms;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) {
      toast.error("Please fix the highlighted fields.");
      return;
    }
    try {
      await signUp({
        firstName,
        lastName,
        email,
        phone,
        password,
        institution,
        department,
        office,
        dob,
      });
      toast.success("Account created successfully!");
      navigate({ to: "/auth/verify", search: { email } });
    } catch (err: unknown) {
      const error = err as Error;
      toast.error(error.message || "Failed to create account");
    }
  };

  return (
    <AuthLayout
      title="Create your ELYSNIQ account"
      subtitle="Join thousands of customers, vendors and institutions across Tanzania."
      footer={
        <span className="text-muted-foreground">
          Already have an account?{" "}
          <Link to="/auth/login" className="text-primary font-semibold hover:underline">
            Sign in
          </Link>
        </span>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="fn">First name*</Label>
            <Input
              id="fn"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="ln">Last name*</Label>
            <Input
              id="ln"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="mt-1.5"
            />
          </div>
        </div>
        <div>
          <Label htmlFor="mn">Middle name</Label>
          <Input
            id="mn"
            value={middleName}
            onChange={(e) => setMiddleName(e.target.value)}
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="email">Email address*</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5"
            placeholder="you@company.co.tz"
          />
          {email && !emailValid && (
            <p className="mt-1 text-xs text-destructive">Enter a valid email address.</p>
          )}
        </div>
        <div>
          <Label htmlFor="phone">Phone number*</Label>
          <Input
            id="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1.5"
            placeholder="+255 700 000 000"
          />
          {phone && !phoneValid && (
            <p className="mt-1 text-xs text-destructive">Use international format e.g. +255…</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="pw">Password*</Label>
            <Input
              id="pw"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="cpw">Confirm*</Label>
            <Input
              id="cpw"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="mt-1.5"
            />
            {confirm && !passwordsMatch && (
              <p className="mt-1 text-xs text-destructive">Passwords do not match.</p>
            )}
          </div>
        </div>

        {password && (
          <div className="rounded-lg bg-muted/50 p-3">
            <p className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground mb-2">
              Password strength
            </p>
            <ul className="grid grid-cols-2 gap-1 text-xs">
              <Rule ok={pwRules.length} label="8+ characters" />
              <Rule ok={pwRules.upper} label="Uppercase" />
              <Rule ok={pwRules.lower} label="Lowercase" />
              <Rule ok={pwRules.number} label="Number" />
              <Rule ok={pwRules.special} label="Special character" />
            </ul>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Gender</Label>
            <Select value={gender} onValueChange={setGender}>
              <SelectTrigger className="mt-1.5">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="other">Other</SelectItem>
                <SelectItem value="prefer_not">Prefer not to say</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="dob">Date of birth</Label>
            <Input
              id="dob"
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="mt-1.5"
            />
          </div>
        </div>

        <div className="grid gap-3">
          <div>
            <Label>Institution (optional)</Label>
            <Input
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              className="mt-1.5"
              placeholder="e.g. University of Dar es Salaam"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Department</Label>
              <Input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>Office</Label>
              <Input
                value={office}
                onChange={(e) => setOffice(e.target.value)}
                className="mt-1.5"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2 pt-2">
          <label className="flex items-start gap-2 text-sm">
            <Checkbox checked={terms} onCheckedChange={(v) => setTerms(!!v)} className="mt-0.5" />
            <span>
              I accept the{" "}
              <a className="text-primary font-medium hover:underline">Terms of Service</a> and{" "}
              <a className="text-primary font-medium hover:underline">Privacy Policy</a>.
            </span>
          </label>
          <label className="flex items-start gap-2 text-sm">
            <Checkbox checked={promos} onCheckedChange={(v) => setPromos(!!v)} className="mt-0.5" />
            <span>Send me promotions, new cafeteria launches & weekly digest.</span>
          </label>
        </div>

        <Button
          type="submit"
          disabled={!canSubmit}
          className="w-full bg-brand-gradient text-primary-foreground shadow-elegant"
        >
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}

function Rule({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li className={`flex items-center gap-1.5 ${ok ? "text-success" : "text-muted-foreground"}`}>
      {ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />} {label}
    </li>
  );
}
