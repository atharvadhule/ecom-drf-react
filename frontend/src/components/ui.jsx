import { Link } from "react-router-dom";
import { buttonClasses } from "./uiUtils";

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, fullWidth, className })}
      {...props}
    />
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  ...props
}) {
  return (
    <Link
      className={buttonClasses({ variant, size, fullWidth, className })}
      {...props}
    />
  );
}

export function Surface({ elevated = false, className = "", children, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-[#dce3ea] bg-white ${
        elevated ? "shadow-[0_4px_16px_rgba(37,43,51,0.06)]" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function PageHeader({ title, subtitle, meta, className = "" }) {
  return (
    <header
      className={`mb-7 flex flex-col gap-2 border-b border-[#dce3ea] pb-5 sm:mb-8 sm:flex-row sm:items-end sm:justify-between ${className}`}
    >
      <div>
        <h1 className="m-0 text-[26px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#252b33] sm:text-[30px]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1.5 max-w-xl text-[14px] leading-6 text-[#5f6770]">
            {subtitle}
          </p>
        )}
      </div>
      {meta && (
        <div className="shrink-0 text-[13px] font-medium text-[#5f6770]">
          {meta}
        </div>
      )}
    </header>
  );
}

export function Notice({ tone = "info", role, className = "", children }) {
  const styles =
    tone === "error"
      ? "border-l-[#9b3b35] text-[#9b3b35]"
      : "border-l-[#2563eb] text-[#252b33]";

  return (
    <p
      role={role || (tone === "error" ? "alert" : "status")}
      className={`rounded-xl border border-[#dce3ea] border-l-[3px] bg-white px-4 py-3 text-[13px] leading-5 ${styles} ${className}`}
    >
      {children}
    </p>
  );
}

export function EmptyState({ title, description, action, className = "" }) {
  return (
    <Surface className={`px-6 py-14 text-center sm:py-16 ${className}`}>
      <h2 className="m-0 text-[20px] font-semibold tracking-[-0.015em] text-[#252b33]">
        {title}
      </h2>
      {description && (
        <p className="mx-auto mt-2 max-w-sm text-[14px] leading-6 text-[#5f6770]">
          {description}
        </p>
      )}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </Surface>
  );
}

export function StatusTag({ children, className = "" }) {
  return (
    <span
      className={`inline-flex items-center rounded-lg border border-[#dce3ea] bg-[#f7f8fa] px-2.5 py-0.5 text-[12px] font-medium text-[#2563eb] ${className}`}
    >
      {children}
    </span>
  );
}
