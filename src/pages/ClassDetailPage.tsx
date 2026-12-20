import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { getClassroom, leaveClassroom, type ClassDetail } from "../api/classroom";
import ClassworkTab from "../components/class/ClassworkTab";
import GradesTab from "../components/class/GradesTab";
import PeopleTab from "../components/class/PeopleTab";
import StreamTab from "../components/class/StreamTab";
import ConfirmModal from "../components/ConfirmModal";
import DeleteClassModal from "../components/DeleteClassModal";
import { ArrowLeftIcon, PencilIcon, TrashIcon } from "../components/icons";
import { Loading } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { themeFor } from "../lib/theme";

const TABS = [
  { key: "stream", label: "Stream" },
  { key: "classwork", label: "Classwork" },
  { key: "people", label: "People" },
  { key: "grades", label: "Grades" }, // teacher only
] as const;

type TabKey = (typeof TABS)[number]["key"];


export default function ClassDetailPage() {
  const { id = "" } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const [detail, setDetail] = useState<ClassDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [leaving, setLeaving] = useState(false);
  const [leaveBusy, setLeaveBusy] = useState(false);
  const [leaveError, setLeaveError] = useState<string | null>(null);

  const load = useCallback(() => {
    getClassroom(id, token ?? "")
      .then(setDetail)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load this class"));
  }, [id, token]);

  useEffect(load, [load]);

  const requested = params.get("tab");
  const goTo = (key: TabKey) => setParams(key === "stream" ? {} : { tab: key }, { replace: true });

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

  const { classroom, isTeacher, userId, students } = detail;
  const theme = themeFor(classroom.subject);

  // Students never see the Grades tab (even if they type ?tab=grades in the URL)
  const visibleTabs = TABS.filter((t) => t.key !== "grades" || isTeacher);
  const tab: TabKey = visibleTabs.some((t) => t.key === requested) ? (requested as TabKey) : "stream";

  const confirmLeave = async () => {
    setLeaveBusy(true);
    setLeaveError(null);
    try {
      await leaveClassroom(classroom.id, token ?? "");
      navigate("/", { replace: true });
    } catch (e) {
      setLeaveError(e instanceof Error ? e.message : "Could not leave the class. Try again.");
      setLeaveBusy(false);
    }
  };

  return (
    <div>
      <Link to="/" className="small text-decoration-none d-inline-flex align-items-center gap-1 mb-3">
        <ArrowLeftIcon size={16} /> Dashboard
      </Link>

      {/* Top bar: class name, actions, tabs */}
      <div className="card shadow-sm mb-4">
        <div className="card-body pb-0">
          <div className="d-flex flex-wrap align-items-start justify-content-between gap-2">
            <div className="min-w-0">
              <h1 className="h4 fw-semibold mb-0 text-truncate">{classroom.name}</h1>
              <div className="small text-body-secondary">
                {[classroom.section && `Section ${classroom.section}`, classroom.subject].filter(Boolean).join(" · ")}
              </div>
            </div>

            <div className="d-flex gap-2">
              {isTeacher ? (
                <>
                  <Link to={`/classes/${classroom.id}/edit`} className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1">
                    <PencilIcon size={14} /> Edit class
                  </Link>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-1"
                    onClick={() => setDeleting(true)}
                  >
                    <TrashIcon size={14} /> Delete
                  </button>
                </>
              ) : (
                <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setLeaving(true)}>
                  Leave class
                </button>
              )}
            </div>
          </div>

          <ul className="nav class-tabs mt-2" role="tablist" style={{ "--tab-color": theme.banner } as React.CSSProperties}>
            {visibleTabs.map((t) => (
              <li key={t.key} className="nav-item" role="presentation">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === t.key}
                  className={`nav-link${tab === t.key ? " active" : ""}`}
                  onClick={() => goTo(t.key)}
                >
                  {t.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Tab content */}
      {tab === "stream" && (
        <StreamTab classroom={classroom} isTeacher={isTeacher} userId={userId} onOpenClasswork={() => goTo("classwork")} />
      )}
      {tab === "classwork" && <ClassworkTab classroom={classroom} isTeacher={isTeacher} />}
      {tab === "people" && (
        <PeopleTab classroom={classroom} students={students} isTeacher={isTeacher} userId={userId} onChanged={load} />
      )}
      {tab === "grades" && <GradesTab classroom={classroom} students={students} />}

      {deleting && (
        <DeleteClassModal
          classroom={classroom}
          onClose={() => setDeleting(false)}
          onDeleted={() => navigate("/", { replace: true })}
        />
      )}

      {leaving && (
        <ConfirmModal
          title="Leave this class?"
          confirmLabel="Leave class"
          busyLabel="Leaving…"
          busy={leaveBusy}
          error={leaveError}
          onConfirm={confirmLeave}
          onCancel={() => setLeaving(false)}
        >
          You will lose access to <span className="fw-medium text-body">{classroom.name}</span>. You can join again later
          with the invite code.
        </ConfirmModal>
      )}
    </div>
  );
}
