import { useEffect, useState } from "react";
import type { Classroom, Member } from "../../api/classroom";
import { listWork, type Work } from "../../api/classwork";
import { listGrades, setGrade, type Grade } from "../../api/grades";
import { useAuth } from "../../context/AuthContext";
import { formatDate, initials } from "../../lib/format";
import { Loading } from "../ui";

type Props = { classroom: Classroom; students: Member[] };

const keyOf = (workId: string, studentId: string) => `${workId}:${studentId}`;

export default function GradesTab({ classroom, students }: Props) {
  const { token } = useAuth();
  const t = token ?? "";

  const [assignments, setAssignments] = useState<Work[] | null>(null);
  const [grades, setGrades] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([listWork(classroom.id, t), listGrades(classroom.id, t)])
      .then(([work, list]) => {
        setAssignments(work.filter((w) => w.kind === "assignment").reverse());
        setGrades(Object.fromEntries(list.map((g: Grade) => [keyOf(g.workId, g.studentId), g.score])));
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load grades"));
  }, [classroom.id, t]);

  const save = async (workId: string, studentId: string, score: number | null) => {
    await setGrade(classroom.id, workId, studentId, score, t);
    setGrades((g) => {
      const next = { ...g };
      if (score === null) delete next[keyOf(workId, studentId)];
      else next[keyOf(workId, studentId)] = score;
      return next;
    });
  };

  const overall = (studentId: string): string => {
    let earned = 0;
    let possible = 0;
    for (const w of assignments ?? []) {
      const score = grades[keyOf(w.id, studentId)];
      if (score !== undefined && w.points) {
        earned += score;
        possible += w.points;
      }
    }
    return possible > 0 ? `${Math.round((earned / possible) * 100)}%` : "—";
  };

  if (error) {
    return (
      <div role="alert" className="alert alert-danger">
        {error}
      </div>
    );
  }
  if (!assignments) return <Loading label="Loading grades…" />;

  if (assignments.length === 0 || students.length === 0) {
    return (
      <div className="empty-state p-4 text-center mx-auto" style={{ maxWidth: 720 }}>
        <p className="fw-medium mb-1">{assignments.length === 0 ? "No assignments yet" : "No students yet"}</p>
        <p className="small text-body-secondary mb-0">
          {assignments.length === 0
            ? "Create an assignment in Classwork, then enter each student's grade here."
            : `Share the class code ${classroom.inviteCode} so students can join. They will appear here.`}
        </p>
      </div>
    );
  }

  return (
    <div className="card shadow-sm">
      <div className="table-responsive">
        <table className="table align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th scope="col" className="ps-3" style={{ minWidth: 200 }}>
                Student
              </th>
              {assignments.map((w) => (
                <th key={w.id} scope="col" style={{ minWidth: 130 }}>
                  <div className="text-truncate" style={{ maxWidth: 160 }} title={w.title}>
                    {w.title}
                  </div>
                  <div className="small fw-normal text-body-secondary">
                    {w.dueDate ? `Due ${formatDate(w.dueDate)}` : "No due date"}
                  </div>
                </th>
              ))}
              <th scope="col" className="text-end pe-3" style={{ minWidth: 90 }}>
                Overall
              </th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id}>
                <th scope="row" className="ps-3 fw-medium">
                  <span className="d-flex align-items-center gap-2">
                    <span className="avatar" style={{ "--size": "30px", fontSize: "0.75rem" } as React.CSSProperties}>
                      {initials(s.name)}
                    </span>
                    {s.name}
                  </span>
                </th>
                {assignments.map((w) => (
                  <td key={w.id}>
                    <GradeCell
                      label={`${s.name}, ${w.title}`}
                      initial={grades[keyOf(w.id, s.id)]}
                      max={w.points}
                      onSave={(score) => save(w.id, s.id, score)}
                    />
                  </td>
                ))}
                <td className="text-end pe-3 fw-medium">{overall(s.id)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card-footer small text-body-secondary">
        Type a score and press Enter or click away to save. Clear the box to remove a grade.
      </div>
    </div>
  );
}

function GradeCell({
  label,
  initial,
  max,
  onSave,
}: {
  label: string;
  initial?: number;
  max?: number;
  onSave: (score: number | null) => Promise<void>;
}) {
  const [value, setValue] = useState(initial === undefined ? "" : String(initial));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const commit = async () => {
    const text = value.trim();
    if (text === (initial === undefined ? "" : String(initial))) return setError(null);

    let score: number | null = null;
    if (text !== "") {
      score = Number(text);
      if (!Number.isFinite(score) || score < 0) return setError("Enter 0 or more");
      if (max !== undefined && score > max) return setError(`Max ${max}`);
    }

    setSaving(true);
    setError(null);
    try {
      await onSave(score);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ width: 96 }}>
      <div className="input-group input-group-sm">
        <input
          type="text"
          inputMode="decimal"
          aria-label={`Grade for ${label}`}
          aria-invalid={!!error}
          className={`form-control text-end${error ? " is-invalid" : ""}`}
          value={value}
          disabled={saving}
          onChange={(e) => setValue(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        />
        {max !== undefined && <span className="input-group-text text-body-secondary">/{max}</span>}
      </div>
      {error && (
        <div role="alert" className="small text-danger mt-1">
          {error}
        </div>
      )}
    </div>
  );
}
