import { useState } from "react";
import { Link } from "react-router-dom";
import { createClassroom, type Classroom } from "../api/classroom";
import { useAuth } from "../context/AuthContext";
import ClassForm, { EMPTY_CLASS } from "./ClassForm";
import CopyCode from "./CopyCode";

export default function CreateClassForm() {
  const { token } = useAuth();
  const [created, setCreated] = useState<Classroom | null>(null);

  if (created) {
    return (
      <div className="card shadow-sm" style={{ maxWidth: 560 }}>
        <div className="card-body p-4">
          <h2 className="h4 fw-semibold">{created.name} is ready</h2>
          <p className="text-body-secondary">Share this invite code so up to {created.maxStudents} students can join.</p>
          <p className="fs-5 mb-4">
            <CopyCode code={created.inviteCode} />
          </p>
          <div className="d-flex flex-wrap gap-2">
            <Link to={`/classes/${created.id}`} className="btn btn-primary">
              Open class
            </Link>
            <Link to="/" className="btn btn-outline-secondary">
              Back to dashboard
            </Link>
            <button type="button" className="btn btn-outline-secondary" onClick={() => setCreated(null)}>
              Create another class
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ClassForm
      defaultValues={EMPTY_CLASS}
      submitLabel="Create class"
      busyLabel="Creating…"
      onSubmit={async (values) => {
        const classroom = await createClassroom({ ...values, maxStudents: Number(values.maxStudents) }, token ?? "");
        setCreated(classroom);
      }}
    />
  );
}
