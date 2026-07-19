import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { MailCheck } from "lucide-react";
import { toast } from "sonner";

const searchSchema = z.object({ email: z.string().optional() });

export const Route = createFileRoute("/auth/verify")({
  head: () => ({ meta: [{ title: "Verify your email — ELYSNIQ" }] }),
  validateSearch: searchSchema,
  component: VerifyPage,
});

function VerifyPage() {
  const { email } = Route.useSearch();
  const nav = useNavigate();
  return (
    <AuthLayout
      title="Verify your email"
      subtitle="We sent you a verification link. It expires in 24 hours."
    >
      <div className="rounded-2xl border border-border bg-card p-6 text-center">
        <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 grid place-items-center text-primary">
          <MailCheck className="h-6 w-6" />
        </div>
        <p className="mt-4 text-sm">
          Check <span className="font-semibold">{email || "your inbox"}</span> and click the
          confirmation link.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <Button
            className="bg-brand-gradient text-primary-foreground"
            onClick={() => {
              toast.success("Email verified (mock)");
              nav({ to: "/auth/login" });
            }}
          >
            I've verified — take me to sign in
          </Button>
          <Button variant="ghost" onClick={() => toast.info("Verification email resent")}>
            Resend email
          </Button>
          <Link to="/auth/otp" className="text-xs text-primary hover:underline">
            Verify by SMS OTP instead
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
