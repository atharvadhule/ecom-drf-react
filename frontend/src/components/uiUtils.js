const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

export function formatCurrency(value) {
  return currencyFormatter.format(Number(value || 0));
}

const BUTTON_VARIANTS = {
  primary:
    "bg-[#2563eb] text-white border border-[#2563eb] hover:bg-[#1d4ed8] hover:border-[#1d4ed8] disabled:bg-[#2563eb]/50 disabled:border-[#2563eb]/50",
  secondary:
    "bg-white text-[#252b33] border border-[#dce3ea] hover:border-[#2563eb] hover:text-[#2563eb] disabled:opacity-50",
  ghost:
    "bg-transparent text-[#5f6770] border border-transparent hover:text-[#2563eb] disabled:opacity-50",
};

const BUTTON_SIZES = {
  sm: "h-9 px-3.5 text-[13px]",
  md: "h-10 px-4 text-[14px]",
  lg: "h-11 px-6 text-[14px]",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
} = {}) {
  return [
    "inline-flex items-center justify-center rounded-xl font-medium no-underline transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/30 focus-visible:ring-offset-1",
    BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary,
    BUTTON_SIZES[size] || BUTTON_SIZES.md,
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export function fieldInputClasses(hasError = false) {
  return [
    "h-11 w-full rounded-xl border bg-white px-3.5 text-[14px] text-[#252b33] outline-none transition-colors duration-150 placeholder:text-[#78818b]",
    hasError
      ? "border-[#9b3b35] focus:border-[#9b3b35] focus:ring-2 focus:ring-[#9b3b35]/15"
      : "border-[#dce3ea] focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15",
  ].join(" ");
}
