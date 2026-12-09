import type { ReactNode } from "react";

export function Container({
  children,
  className = "",
  wide = false,
}: {
  children: ReactNode;
  className?: string;
  wide?: boolean;
}) {
  return (
    <div className={`mx-auto w-full px-5 sm:px-8 lg:px-10 ${wide ? "max-w-wide" : "max-w-site"} ${className}`}>
      {children}
    </div>
  );
}

type ButtonVariant = "primary" | "secondary" | "green" | "onDark" | "tertiary";

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-control font-semibold transition-colors duration-150 select-none focus-visible:shadow-[0_0_0_3px_var(--color-focus)] disabled:opacity-50";

const buttonSizes = {
  md: "min-h-11 px-5 text-[15px]",
  lg: "min-h-12 px-6 text-base",
  /** Compact on phones, regular from sm up (header actions). */
  header: "min-h-10 px-3.5 text-sm sm:min-h-11 sm:px-5 sm:text-[15px]",
};
type ButtonSize = keyof typeof buttonSizes;

const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-navy text-white hover:bg-navy-hover active:bg-navy-pressed",
  secondary: "bg-white text-navy border-[1.5px] border-navy hover:bg-tint-navy active:bg-[#E3E9F4]",
  green: "bg-green text-ink-on-green hover:bg-green-hover active:bg-green-deep active:text-white",
  onDark: "bg-white text-navy hover:bg-beige active:bg-canvas",
  tertiary: "bg-transparent text-green-deep hover:underline underline-offset-4 px-2",
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", extra = "") {
  return `${buttonBase} ${buttonSizes[size]} ${buttonVariants[variant]} ${extra}`;
}
