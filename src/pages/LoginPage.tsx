import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginValues } from "../schemas/auth";
import { useAuth } from "../context/AuthContext";
import AuthShell from "../components/AuthShell";
import { control, Field, FormError, PasswordInput } from "../components/ui";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? "/";
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: { email: "", password: "", rememberMe: false },
  });

  const onSubmit = async (values: LoginValues) => {
    setServerError(null);
    try {
      await login(values);
      navigate(from, { replace: true });
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Could not log in. Try again.");
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to your account to continue.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} className={control(!!errors.email)} {...register("email")} />
        </Field>
        <Field label="Password" htmlFor="password" error={errors.password?.message}>
          <PasswordInput id="password" autoComplete="current-password" invalid={!!errors.password} {...register("password")} />
        </Field>

        <div className="form-check mb-3">
          <input id="rememberMe" type="checkbox" className="form-check-input" {...register("rememberMe")} />
          <label htmlFor="rememberMe" className="form-check-label">
            Remember me
          </label>
        </div>

        <FormError message={serverError} />

        <button type="submit" className="btn btn-primary w-100" disabled={isSubmitting}>
          {isSubmitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          {isSubmitting ? "Logging in…" : "Log in"}
        </button>

        <p className="text-center small text-body-secondary mt-3 mb-0">
          New here?{" "}
          <Link to="/register" className="fw-medium">
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
