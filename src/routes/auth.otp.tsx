import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/auth/otp")({
  head: () => ({ meta: [{ title: "Enter OTP — ELYSNIQ" }] }),
  component: OtpPage,
});

function OtpPage() {
  const nav = useNavigate();
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [secondsLeft, setSecondsLeft] = useState(60);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    const id = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);

  const setDigit = (i: number, v: string) => {
    const clean = v.replace(/\D/g, "").slice(0, 1);
    const next = [...digits];
    next[i] = clean;
    setDigits(next);
    if (clean && i < 5) inputs.current[i + 1]?.focus();
  };

  const verify = () => {
    if (digits.join("").length !== 6) {
      toast.error("Enter the full 6-digit code");
      return;
    }
    toast.success("Phone verified");
    nav({ to: "/auth/login" });
  };

  return (
    <AuthLayout
      title="Enter verification code"
      subtitle="Enter the 6-digit code we sent to your phone. Code expires in 5 minutes."
    >
      <div className="flex justify-between gap-2">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => {
              inputs.current[i] = el;
            }}
            value={d}
            onChange={(e) => setDigit(i, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !digits[i] && i > 0) inputs.current[i - 1]?.focus();
            }}
            inputMode="numeric"
            maxLength={1}
            className="h-14 w-12 rounded-xl border border-input bg-card text-center text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-ring"
            aria-label={`Digit ${i + 1}`}
          />
        ))}
      </div>

      <Button onClick={verify} className="w-full mt-6 bg-brand-gradient text-primary-foreground">
        Verify
      </Button>

      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          {secondsLeft > 0 ? `Resend in ${secondsLeft}s` : "Didn't receive it?"}
        </span>
        <button
          disabled={secondsLeft > 0}
          onClick={() => {
            setSecondsLeft(60);
            toast.info("Code resent");
          }}
          className="text-primary font-semibold disabled:opacity-40"
        >
          Resend
        </button>
      </div>
    </AuthLayout>
  );
}
