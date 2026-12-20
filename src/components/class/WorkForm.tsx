import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Work } from "../../api/classwork";
import { workSchema, type WorkValues } from "../../schemas/content";
import { control, Field, FormError } from "../ui";

export type WorkPayload = {
  kind: "assignment" | "material";
  title: string;
  instructions: string;
  dueDate?: string;
  points?: number;
};

export default function WorkForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: Work; // given -> edit mode
  onSubmit: (payload: WorkPayload) => Promise<void>;
  onCancel: () => void;
}) {
  const editing = !!initial;
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<WorkValues>({
    resolver: zodResolver(workSchema),
    mode: "onTouched",
    defaultValues: {
      kind: initial?.kind ?? "assignment",
      title: initial?.title ?? "",
      instructions: initial?.instructions ?? "",
      dueDate: initial?.dueDate ?? "",
      points: initial?.points !== undefined ? String(initial.points) : "",
    },
  });

  const kind = watch("kind");

  const submit = async (v: WorkValues) => {
    setServerError(null);
    try {
      await onSubmit({
        kind: v.kind,
        title: v.title,
        instructions: v.instructions ?? "",
        dueDate: v.kind === "assignment" && v.dueDate ? v.dueDate : undefined,
        points: v.kind === "assignment" && v.points ? Number(v.points) : undefined,
      });
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Could not save. Try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="card shadow-sm mb-3">
      <div className="card-body p-4">
        <h3 className="h5 fw-semibold mb-3">{editing ? "Edit classwork" : "Create classwork"}</h3>

        <div className="mb-3" role="radiogroup" aria-label="Type">
          <div className="form-check form-check-inline">
            <input id="kind-assignment" type="radio" value="assignment" disabled={editing} className="form-check-input" {...register("kind")} />
            <label htmlFor="kind-assignment" className="form-check-label">
              Assignment
            </label>
          </div>
          <div className="form-check form-check-inline">
            <input id="kind-material" type="radio" value="material" disabled={editing} className="form-check-input" {...register("kind")} />
            <label htmlFor="kind-material" className="form-check-label">
              Material
            </label>
          </div>
        </div>

        <Field label="Title" htmlFor="work-title" error={errors.title?.message}>
          <input
            id="work-title"
            type="text"
            autoFocus
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? "work-title-error" : undefined}
            className={control(!!errors.title)}
            {...register("title")}
          />
        </Field>

        <Field
          label={kind === "assignment" ? "Instructions (optional)" : "Description (optional)"}
          htmlFor="work-instructions"
          error={errors.instructions?.message}
        >
          <textarea
            id="work-instructions"
            rows={4}
            aria-invalid={!!errors.instructions}
            className={control(!!errors.instructions)}
            {...register("instructions")}
          />
        </Field>

        {kind === "assignment" && (
          <div className="row">
            <div className="col-sm-6">
              <Field label="Due date (optional)" htmlFor="work-due" error={errors.dueDate?.message}>
                <input id="work-due" type="date" className={control(!!errors.dueDate)} {...register("dueDate")} />
              </Field>
            </div>
            <div className="col-sm-6">
              <Field label="Points (optional)" htmlFor="work-points" error={errors.points?.message} hint="0 to 1000">
                <input
                  id="work-points"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={1000}
                  aria-invalid={!!errors.points}
                  className={control(!!errors.points)}
                  {...register("points")}
                />
              </Field>
            </div>
          </div>
        )}

        <FormError message={serverError} />

        <div className="d-flex justify-content-end gap-2 border-top pt-3 mt-3">
          <button type="button" className="btn btn-light" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
            {isSubmitting ? "Saving…" : editing ? "Save" : kind === "assignment" ? "Assign" : "Post"}
          </button>
        </div>
      </div>
    </form>
  );
}
