import { Link } from "@tanstack/react-router";

export function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const dim = size === "sm" ? "h-8 w-8" : size === "lg" ? "h-12 w-12" : "h-10 w-10";
  const text = size === "sm" ? "text-lg" : size === "lg" ? "text-3xl" : "text-2xl";
  return (
    <Link to="/" className="flex items-center gap-2.5 group">
      <div
        className={`${dim} rounded-xl bg-brand-gradient grid place-items-center shadow-elegant transition-transform group-hover:scale-105`}
      >
        <span className="text-primary-foreground font-black text-xl leading-none">E</span>
      </div>
      <div className="flex flex-col leading-none">
        <span className={`${text} font-black tracking-tight text-foreground`}>ELYSNIQ</span>
        {size !== "sm" && (
          <span className="text-[10px] font-medium text-muted-foreground tracking-widest uppercase">
            Eat Smarter · Order Faster
          </span>
        )}
      </div>
    </Link>
  );
}
