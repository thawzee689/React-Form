import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "./icons";

export const control = (invalid?: boolean) => (invalid ? "form-control is-invalid" : "form-control");
export const selectControl = (invalid?: boolean) => (invalid ? "form-select is-invalid" : "form-select");

export function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-3">
      <label htmlFor={htmlFor} className="form-label fw-medium">
        {label}
      </label>
      {children}
      {error ? (
        <div id={`${htmlFor}-error`} role="alert" className="invalid-feedback d-block">
          {error}
        </div>
      ) : hint ? (
        <div className="form-text">{hint}</div>
      ) : null}
    </div>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div role="alert" className="alert alert-danger py-2 small">
      {message}
    </div>
  );
}

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="d-flex justify-content-center p-5">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">{label}</span>
      </div>
    </div>
  );
}


export function PasswordInput({ invalid, ...props }: React.ComponentProps<"input"> & { invalid?: boolean }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="input-group">
      <input {...props} type={visible ? "text" : "password"} aria-invalid={invalid || undefined} className={control(invalid)} />
      <button
        type="button"
        className="btn btn-outline-secondary d-flex align-items-center"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
      >
        {visible ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  );
}
