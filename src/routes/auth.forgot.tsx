import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Mail } from "lucide-react";

export const Route = createFileRoute("/auth/forgot")({
  head: () => ({ meta: [{ title: "Reset password — ELYSNIQ" }] }),
  component: ForgotPage,
});

function ForgotPage() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSent(true);
    toast.success("Reset link sent (mock)", { description: "The link expires in 30 minutes." });
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter the email tied to your account and we'll send you a secure reset link."
      footer={
        <span className="text-muted-foreground">
          Remembered it?{" "}
          <Link to="/auth/login" className="text-primary font-semibold hover:underline">
            Back to sign in
          </Link>
        </span>
      }
    >
      {sent ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 grid place-items-center text-primary">
            <Mail className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-bold">Check your email</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            We sent a reset link to <span className="font-medium text-foreground">{email}</span>.
            Link expires in 30 minutes.
          </p>
          <Button
            onClick={() => nav({ to: "/auth/reset", search: { token: "demo" } })}
            className="mt-4 w-full"
          >
            Simulate reset link →
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5"
              placeholder="you@company.co.tz"
            />
          </div>
          <Button className="w-full bg-brand-gradient text-primary-foreground">
            Send reset link
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
