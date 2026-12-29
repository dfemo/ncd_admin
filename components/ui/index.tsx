"use client";

import { forwardRef, useEffect, useRef } from "react";
import { initials, STATUS_LABEL } from "@/lib/api";

type BtnVariant = "primary" | "dark" | "outline" | "ghost" | "danger";
const btn: Record<BtnVariant, string> = {
  primary: "bg-wine text-white hover:bg-wine-deep",
  dark: "bg-wine-deep text-white hover:bg-wine",
  outline: "border border-line bg-white hover:bg-soft",
  ghost: "hover:bg-soft",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

export function Button({
  variant = "primary", loading, className = "", children, ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; loading?: boolean }) {
  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2 font-display text-[1.0625rem] transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${btn[variant]} ${className}`}
    >
      {loading && <Spinner small />}
      {children}
    </button>
  );
}

export function Spinner({ small }: { small?: boolean }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${small ? "h-4 w-4" : "h-6 w-6"}`}
    />
  );
}

export function PageLoader() {
  return <div className="grid min-h-[40vh] place-items-center text-wine"><Spinner /></div>;
}

export function Field({ label, hint, error, children, htmlFor }: { label: string; hint?: string; error?: string | null; children: React.ReactNode; htmlFor?: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium">{label}</label>
      {children}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

const control = "w-full rounded-lg border border-[#a89c90] bg-white px-4 py-3 text-sm outline-none transition placeholder:text-muted focus:border-gold focus:ring-3 focus:ring-gold/40 disabled:bg-soft";

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input({ className = "", ...p }, ref) {
  return <input ref={ref} {...p} className={`${control} ${className}`} />;
});

export function Textarea({ className = "", ...p }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...p} className={`${control} min-h-28 ${className}`} />;
}

export function Select({ className = "", children, ...p }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...p} className={`${control} select-arrow appearance-none pr-10 ${className}`}>{children}</select>;
}

export function Alert({ tone = "error", children }: { tone?: "error" | "success" | "info" | "warning"; children: React.ReactNode }) {
  const t = {
    error: "bg-red-50 text-red-700 border-red-100",
    success: "bg-emerald-50 text-emerald-700 border-emerald-100",
    info: "bg-wine/5 text-wine-deep border-wine/10",
    warning: "bg-gold/25 text-ink border-gold/40",
  }[tone];
  return <div role={tone === "error" ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-sm ${t}`}>{children}</div>;
}

export function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`rounded-xl bg-white p-5 sm:p-6 ${className}`}>{children}</div>;
}

const badgeTone: Record<string, string> = {
  Active: "bg-emerald-100 text-emerald-800",
  Approved: "bg-emerald-100 text-emerald-800",
  Listed: "bg-emerald-100 text-emerald-800",
  Available: "bg-emerald-100 text-emerald-800",
  Fulfilled: "bg-wine/10 text-wine-deep",
  Given: "bg-wine/10 text-wine-deep",
  Reserved: "bg-gold/40 text-ink",
  Pending: "bg-gold/40 text-ink",
  PendingApproval: "bg-gold/40 text-ink",
  PendingBranchApproval: "bg-gold/40 text-ink",
  PendingDistrictApproval: "bg-steel/15 text-indigo",
  Rejected: "bg-red-100 text-red-700",
  Suspended: "bg-red-100 text-red-700",
  Revoked: "bg-soft text-muted",
  Withdrawn: "bg-soft text-muted",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${badgeTone[status] ?? "bg-soft text-muted"}`}>{STATUS_LABEL[status] ?? status}</span>;
}

export function Badge({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`inline-flex rounded-full bg-soft px-2.5 py-1 text-xs ${className}`}>{children}</span>;
}

const avatarTones = ["bg-plum", "bg-teal", "bg-steel", "bg-bronze", "bg-indigo"];
export function Avatar({ name, url, size = 44 }: { name: string; url?: string | null; size?: number }) {
  const tone = avatarTones[(name.charCodeAt(0) + name.length) % avatarTones.length];
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span className={`grid shrink-0 place-items-center rounded-full text-white ${tone}`} style={{ width: size, height: size, fontSize: size * 0.36 }} aria-hidden>
      {initials(name)}
    </span>
  );
}

export function Empty({ title, children, action }: { title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-ink/15 bg-white/60 px-6 py-14 text-center">
      <p className="font-display text-xl">{title}</p>
      {children && <p className="mx-auto mt-2 max-w-md text-sm text-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose?: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => { if (!onClose) e.preventDefault(); else onClose(); }}
      className={`m-auto w-[calc(100%-1.5rem)] rounded-[1.25rem] bg-white p-0 shadow-2xl backdrop:bg-ink/40 backdrop:backdrop-blur-sm ${wide ? "max-w-2xl" : "max-w-lg"}`}
      aria-labelledby="modal-title"
    >
      {open && (
        <div className="p-6 sm:p-8">
          <div className="mb-5 flex items-start justify-between gap-4">
            <h2 id="modal-title" className="text-2xl">{title}</h2>
            {onClose && (
              <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full hover:bg-soft" aria-label="Close">✕</button>
            )}
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}

export function Pager({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <div className="mt-6 flex items-center justify-center gap-3 text-sm">
      <Button variant="outline" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</Button>
      <span className="text-muted">Page {page} of {pages}</span>
      <Button variant="outline" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</Button>
    </div>
  );
}

export function PageHeader({ title, lead, action }: { title: string; lead?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl sm:text-4xl">{title}</h1>
        <span aria-hidden className="mt-4 block h-[3px] w-20 bg-gold" />
        {lead && <p className="mt-4 max-w-2xl text-muted">{lead}</p>}
      </div>
      {action}
    </div>
  );
}

export function Tabs<T extends string>({ value, onChange, tabs }: { value: T; onChange: (v: T) => void; tabs: { value: T; label: string; count?: number }[] }) {
  return (
    <div role="tablist" className="mb-6 flex flex-wrap gap-x-7 border-b border-line">
      {tabs.map((t) => (
        <button
          key={t.value}
          role="tab"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={`-mb-px border-b-[3px] py-2 font-display text-lg transition-colors ${value === t.value ? "border-gold" : "border-transparent text-muted hover:border-gold/50 hover:text-ink"}`}
        >
          {t.label}
          {t.count !== undefined && t.count > 0 && (
            <span className="ml-2 rounded-full bg-gold/30 px-2 py-0.5 font-sans text-xs text-ink">{t.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}
