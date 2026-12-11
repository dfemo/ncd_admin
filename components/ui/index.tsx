"use client";

import { forwardRef, useEffect, useRef } from "react";
import { initials, STATUS_LABEL } from "@/lib/api";

type BtnVariant = "primary" | "dark" | "outline" | "ghost" | "danger";
const btn: Record<BtnVariant, string> = {
  primary: "bg-violet text-white shadow-lg shadow-violet/25 hover:bg-violet-deep",
  dark: "bg-ink text-white hover:bg-ink/85",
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
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${btn[variant]} ${className}`}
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
  return <div className="grid min-h-[40vh] place-items-center text-violet"><Spinner /></div>;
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

const control = "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none transition placeholder:text-muted/70 focus:border-violet focus:ring-4 focus:ring-violet/10 disabled:bg-soft";

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input({ className = "", ...p }, ref) {
  return <input ref={ref} {...p} className={`${control} ${className}`} />;
});

export function Textarea({ className = "", ...p }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...p} className={`${control} min-h-28 ${className}`} />;
}

export function Select({ className = "", children, ...p }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...p} className={`${control} appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22><path d=%22M2 4l4 4 4-4%22 stroke=%22%235c5d66%22 fill=%22none%22 stroke-width=%221.5%22/></svg>')] bg-[length:12px] bg-[right_1rem_center] bg-no-repeat pr-10 ${className}`}>{children}</select>;
}

export function Alert({ tone = "error", children }: { tone?: "error" | "success" | "info" | "warning"; children: React.ReactNode }) {
  const t = {
    error: "bg-red-50 text-red-700 border-red-100",
    success: "bg-emerald-50 text-emerald-700 border-emerald-100",
    info: "bg-violet/5 text-violet-deep border-violet/10",
    warning: "bg-sun/25 text-ink border-sun/40",
  }[tone];
  return <div role={tone === "error" ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-sm ${t}`}>{children}</div>;
}

export function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`rounded-[1.5rem] bg-white p-5 sm:p-6 ${className}`}>{children}</div>;
}

const badgeTone: Record<string, string> = {
  Active: "bg-emerald-100 text-emerald-800",
  Approved: "bg-emerald-100 text-emerald-800",
  Listed: "bg-emerald-100 text-emerald-800",
  Available: "bg-emerald-100 text-emerald-800",
  Fulfilled: "bg-violet/10 text-violet-deep",
  Given: "bg-violet/10 text-violet-deep",
  Reserved: "bg-sun/40 text-ink",
  Pending: "bg-sun/40 text-ink",
  PendingApproval: "bg-sun/40 text-ink",
  PendingBranchApproval: "bg-sun/40 text-ink",
  PendingDistrictApproval: "bg-periwinkle/25 text-violet-deep",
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

const avatarTones = ["bg-violet", "bg-rose", "bg-ember", "bg-periwinkle", "bg-violet-deep"];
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
    <div className="rounded-[1.5rem] border border-dashed border-ink/15 bg-white/60 px-6 py-14 text-center">
      <p className="text-lg">{title}</p>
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
      className={`m-auto w-[calc(100%-1.5rem)] rounded-[1.75rem] bg-white p-0 shadow-2xl backdrop:bg-ink/40 backdrop:backdrop-blur-sm ${wide ? "max-w-2xl" : "max-w-lg"}`}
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
        <h1 className="display text-3xl sm:text-4xl">{title}</h1>
        {lead && <p className="mt-1 text-sm text-muted">{lead}</p>}
      </div>
      {action}
    </div>
  );
}

export function Tabs<T extends string>({ value, onChange, tabs }: { value: T; onChange: (v: T) => void; tabs: { value: T; label: string; count?: number }[] }) {
  return (
    <div role="tablist" className="mb-5 inline-flex flex-wrap gap-1 rounded-2xl bg-white p-1">
      {tabs.map((t) => (
        <button
          key={t.value}
          role="tab"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={`rounded-xl px-4 py-2 text-sm transition ${value === t.value ? "bg-ink text-white" : "hover:bg-soft"}`}
        >
          {t.label}
          {t.count !== undefined && t.count > 0 && (
            <span className={`ml-2 rounded-full px-1.5 text-xs ${value === t.value ? "bg-white/20" : "bg-soft"}`}>{t.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}
