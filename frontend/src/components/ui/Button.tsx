"use client";

import { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
}

export function Button({
  className = "",
  variant = "primary",
  ...props
}: ButtonProps) {
  const styles = {
    primary:
      "bg-accent hover:bg-accentLight text-white border border-accent/40 shadow-glow disabled:shadow-none",
    secondary:
      "bg-white/10 hover:bg-white/15 text-white border border-white/15",
    ghost: "bg-transparent hover:bg-white/10 text-white border border-white/10",
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-control px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`}
      {...props}
    />
  );
}
