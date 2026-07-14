import { cloneElement, isValidElement } from "react";
import type { ButtonHTMLAttributes, ReactElement, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
  asChild?: boolean;
  children: ReactNode;
};

const variantClasses = {
  primary: "bg-brand-500 text-white hover:bg-brand-600",
  secondary: "border border-line bg-white text-ink hover:bg-slate-50",
  ghost: "bg-transparent text-ink hover:bg-slate-100",
  danger: "bg-red-50 text-red-600 hover:bg-red-100",
};

const sizeClasses = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5 text-sm",
};

export function Button({
  variant = "primary",
  size = "md",
  asChild = false,
  className,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-md font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
    variantClasses[variant],
    sizeClasses[size],
    className,
  );

  if (asChild) {
    const child = children as ReactElement<{ className?: string }>;
    if (isValidElement(child)) {
      return cloneElement(child, {
        className: cn(classes, child.props.className),
      });
    }
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
