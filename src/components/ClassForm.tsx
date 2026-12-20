import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { classroomSchema, SUBJECTS, type ClassroomFormValues } from "../schemas/classroom";
import { control, selectControl, Field, FormError } from "./ui";

export const EMPTY_CLASS: ClassroomFormValues = {
  name: "",
  section: "",
  subject: "",
  room: "",
  description: "",
  maxStudents: "30",
  startDate: "",
  endDate: "",
  visibility: "private",
};

type Props = {
  defaultValues: ClassroomFormValues;
  submitLabel: string;
  busyLabel: string;
  onSubmit: (values: ClassroomFormValues) => Promise<void>;
  onCancel?: () => void;
};


export default function ClassForm({ defaultValues, submitLabel, busyLabel, onSubmit, onCancel }: Props) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ClassroomFormValues>({
    resolver: zodResolver(classroomSchema),
    mode: "onTouched",
    defaultValues,
  });

  const descriptionLength = watch("description")?.length ?? 0;

  const submit = async (values: ClassroomFormValues) => {
    setServerError(null);
    try {
      await onSubmit(values);
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "We couldn't save the class. Try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="card shadow-sm" style={{ maxWidth: 720 }}>
      <div className="card-body p-4">
        <Field label="Class name" htmlFor="name" error={errors.name?.message}>
          <input
            id="name"
            type="text"
            placeholder="Grade 10 Math"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
            className={control(!!errors.name)}
            {...register("name")}
          />
        </Field>

        <div className="row">
          <div className="col-sm-6">
            <Field label="Section (optional)" htmlFor="section" error={errors.section?.message}>
              <input id="section" type="text" placeholder="A" aria-invalid={!!errors.section} className={control(!!errors.section)} {...register("section")} />
            </Field>
          </div>
          <div className="col-sm-6">
            <Field label="Room (optional)" htmlFor="room" error={errors.room?.message}>
              <input id="room" type="text" placeholder="Room 204" aria-invalid={!!errors.room} className={control(!!errors.room)} {...register("room")} />
            </Field>
          </div>
        </div>

        <div className="row">
          <div className="col-sm-6">
            <Field label="Subject" htmlFor="subject" error={errors.subject?.message}>
              <select id="subject" aria-invalid={!!errors.subject} className={selectControl(!!errors.subject)} {...register("subject")}>
                <option value="">Select a subject</option>
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="col-sm-6">
            <Field label="Maximum students" htmlFor="maxStudents" error={errors.maxStudents?.message} hint="Between 1 and 200">
              <input
                id="maxStudents"
                type="number"
                inputMode="numeric"
                min={1}
                max={200}
                aria-invalid={!!errors.maxStudents}
                className={control(!!errors.maxStudents)}
                {...register("maxStudents")}
              />
            </Field>
          </div>
        </div>

        <div className="row">
          <div className="col-sm-6">
            <Field label="Start date" htmlFor="startDate" error={errors.startDate?.message}>
              <input id="startDate" type="date" aria-invalid={!!errors.startDate} className={control(!!errors.startDate)} {...register("startDate")} />
            </Field>
          </div>
          <div className="col-sm-6">
            <Field label="End date" htmlFor="endDate" error={errors.endDate?.message}>
              <input id="endDate" type="date" aria-invalid={!!errors.endDate} className={control(!!errors.endDate)} {...register("endDate")} />
            </Field>
          </div>
        </div>

        <Field label="Description (optional)" htmlFor="description" error={errors.description?.message} hint={`${descriptionLength}/300`}>
          <textarea
            id="description"
            rows={3}
            placeholder="What will students learn in this class?"
            aria-invalid={!!errors.description}
            className={control(!!errors.description)}
            {...register("description")}
          />
        </Field>

        <div className="mb-3" role="radiogroup" aria-labelledby="visibility-label">
          <div id="visibility-label" className="form-label fw-medium">
            Who can find this class?
          </div>
          <div className="form-check">
            <input id="vis-private" type="radio" value="private" className="form-check-input" {...register("visibility")} />
            <label htmlFor="vis-private" className="form-check-label">
              <span className="fw-medium">Invite only.</span> Students need the invite code.
            </label>
          </div>
          <div className="form-check">
            <input id="vis-public" type="radio" value="public" className="form-check-input" {...register("visibility")} />
            <label htmlFor="vis-public" className="form-check-label">
              <span className="fw-medium">Listed.</span> Anyone in your school can find and request to join.
            </label>
          </div>
        </div>

        <FormError message={serverError} />

        <div className="d-flex justify-content-end align-items-center gap-2 border-top pt-3 mt-4">
          {onCancel ? (
            <button type="button" className="btn btn-link text-secondary text-decoration-none" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </button>
          ) : (
            <button type="button" className="btn btn-link text-secondary text-decoration-none" onClick={() => reset(EMPTY_CLASS)} disabled={isSubmitting}>
              Clear form
            </button>
          )}
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
            {isSubmitting ? busyLabel : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
