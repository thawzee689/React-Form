import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getClassroom, updateClassroom, type ClassDetail } from "../api/classroom";
import ClassForm from "../components/ClassForm";
import { ArrowLeftIcon } from "../components/icons";
import { Loading } from "../components/ui";
import { useAuth } from "../context/AuthContext";

export default function EditClassPage() {
  const { id = "" } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [detail, setDetail] = useState<ClassDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getClassroom(id, token ?? "")
      .then(setDetail)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load this class"));
  }, [id, token]);

  const back = (
    <Link to={`/classes/${id}`} className="small text-decoration-none d-inline-flex align-items-center gap-1 mb-3">
      <ArrowLeftIcon size={16} /> Back to class
    </Link>
  );

  if (error) {
    return (
      <div>
        <div role="alert" className="alert alert-danger">
          {error}
        </div>
        <Link to="/" className="btn btn-outline-secondary btn-sm">
          Back to dashboard
        </Link>
      </div>
    );
  }
  if (!detail) return <Loading label="Loading class…" />;

  if (!detail.isTeacher) {
    return (
      <div>
        {back}
        <div role="alert" className="alert alert-warning">
          Only the teacher can edit this class.
        </div>
      </div>
    );
  }

  const c = detail.classroom;

  return (
    <div>
      {back}
      <header className="mb-4">
        <h1 className="h3 fw-semibold mb-1">Edit class</h1>
        <p className="small text-body-secondary mb-0">
          Students and the invite code stay the same. Only the details below change.
        </p>
      </header>

      <ClassForm
        defaultValues={{
          name: c.name,
          section: c.section ?? "",
          subject: c.subject,
          room: c.room ?? "",
          description: c.description ?? "",
          maxStudents: String(c.maxStudents),
          startDate: c.startDate,
          endDate: c.endDate,
          visibility: c.visibility,
        }}
        submitLabel="Save changes"
        busyLabel="Saving…"
        onCancel={() => navigate(`/classes/${id}`)}
        onSubmit={async (values) => {
          await updateClassroom(id, { ...values, maxStudents: Number(values.maxStudents) }, token ?? "");
          navigate(`/classes/${id}`);
        }}
      />
    </div>
  );
}
