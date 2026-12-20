import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { joinSchema, type JoinFormValues } from "../schemas/classroom";
import { joinClassroom, type Classroom } from "../api/classroom";
import { useAuth } from "../context/AuthContext";
import { control, Field, FormError } from "./ui";

export default function JoinClassForm() {
  const { token } = useAuth();
  const [joined, setJoined] = useState<Classroom | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<JoinFormValues>({
    resolver: zodResolver(joinSchema),
    mode: "onTouched",
    defaultValues: { code: "" },
  });

  const onSubmit = async ({ code }: JoinFormValues) => {
    setServerError(null);
    try {
      setJoined(await joinClassroom(code, token ?? ""));
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Could not join the class. Try again.");
    }
  };

  if (joined) {
    return (
      <div className="card shadow-sm" style={{ maxWidth: 480 }}>
        <div className="card-body p-4">
          <h2 className="h4 fw-semibold">You joined {joined.name}</h2>
          <p className="text-body-secondary mb-4">
            Teacher: <span className="fw-medium text-body">{joined.ownerName}</span>
          </p>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/" className="btn btn-primary">
              Back to dashboard
            </Link>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => {
                setJoined(null);
                reset();
              }}
            >
              Join another class
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="card shadow-sm" style={{ maxWidth: 480 }}>
      <div className="card-body p-4">
        <Field label="Invite code" htmlFor="code" error={errors.code?.message} hint="Ask your teacher for the 6-character code">
          <input
            id="code"
            type="text"
            maxLength={6}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="ABC123"
            aria-invalid={!!errors.code}
            aria-describedby={errors.code ? "code-error" : undefined}
            className={`${control(!!errors.code)} font-monospace text-uppercase letter-wide`}
            {...register("code")}
          />
        </Field>

        <FormError message={serverError} />

        <button type="submit" className="btn btn-primary w-100" disabled={isSubmitting}>
          {isSubmitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          {isSubmitting ? "Joining…" : "Join class"}
        </button>
      </div>
    </form>
  );
}
