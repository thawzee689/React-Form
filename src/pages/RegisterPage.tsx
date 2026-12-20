import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterValues } from "../schemas/auth";
import { useAuth } from "../context/AuthContext";
import AuthShell from "../components/AuthShell";
import { control, Field, FormError, PasswordInput } from "../components/ui";

export default function RegisterPage() {
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", password: "", confirmPassword: "", acceptTerms: false },
  });

  const acceptTerms = watch("acceptTerms");

  const onSubmit = async (values: RegisterValues) => {
    setServerError(null);
    try {
      await registerAccount(values);
      navigate("/", { replace: true });
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Could not create the account. Try again.");
    }
  };

  return (
    <AuthShell title="Create an account" subtitle="Set up your account to create or join classes.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field label="Full name" htmlFor="name" error={errors.name?.message}>
          <input id="name" type="text" autoComplete="name" aria-invalid={!!errors.name} className={control(!!errors.name)} {...register("name")} />
        </Field>
        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} className={control(!!errors.email)} {...register("email")} />
        </Field>
        <Field label="Password" htmlFor="password" error={errors.password?.message} hint="At least 8 characters, with a letter and a number">
          <PasswordInput id="password" autoComplete="new-password" invalid={!!errors.password} {...register("password")} />
        </Field>
        <Field label="Confirm password" htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
          <PasswordInput id="confirmPassword" autoComplete="new-password" invalid={!!errors.confirmPassword} {...register("confirmPassword")} />
        </Field>

        <div className="mb-3">
          <div className="form-check">
            <input
              id="acceptTerms"
              type="checkbox"
              className={`form-check-input${errors.acceptTerms ? " is-invalid" : ""}`}
              aria-describedby={errors.acceptTerms ? "acceptTerms-error" : undefined}
              {...register("acceptTerms")}
            />
            <label htmlFor="acceptTerms" className="form-check-label">
              I agree to the <span className="fw-medium">Terms of Service</span> and <span className="fw-medium">Privacy Policy</span>
            </label>
          </div>
          {errors.acceptTerms && (
            <div id="acceptTerms-error" role="alert" className="invalid-feedback d-block">
              {errors.acceptTerms.message}
            </div>
          )}
        </div>

        <FormError message={serverError} />

        <button type="submit" className="btn btn-primary w-100" disabled={isSubmitting || !acceptTerms}>
          {isSubmitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          {isSubmitting ? "Creating account…" : "Create account"}
        </button>

        <p className="text-center small text-body-secondary mt-3 mb-0">
          Already have an account?{" "}
          <Link to="/login" className="fw-medium">
            Log in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
