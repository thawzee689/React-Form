import { useState } from "react";
import { removeStudent, type Classroom, type Member } from "../../api/classroom";
import { useAuth } from "../../context/AuthContext";
import { initials } from "../../lib/format";
import { themeFor } from "../../lib/theme";
import ActionMenu from "../ActionMenu";
import ConfirmModal from "../ConfirmModal";
import CopyCode from "../CopyCode";
import { TrashIcon } from "../icons";

type Props = {
  classroom: Classroom;
  students: Member[];
  isTeacher: boolean;
  userId: string;
  onChanged: () => void;
};

export default function PeopleTab({ classroom, students, isTeacher, userId, onChanged }: Props) {
  const { token } = useAuth();
  const color = themeFor(classroom.subject).banner;

  const [target, setTarget] = useState<Member | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirmRemove = async () => {
    if (!target) return;
    setBusy(true);
    setError(null);
    try {
      await removeStudent(classroom.id, target.id, token ?? "");
      setTarget(null);
      onChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not remove the student. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto" style={{ maxWidth: 720 }}>
      {/* Teacher */}
      <section className="mb-5" aria-labelledby="teachers-heading">
        <h2 id="teachers-heading" className="people-heading" style={{ color, borderColor: color }}>
          Teacher
        </h2>
        <div className="d-flex align-items-center gap-3 py-3">
          <span className="avatar">{initials(classroom.ownerName)}</span>
          <span className="fw-medium">{classroom.ownerName}</span>
        </div>
      </section>

      {/* Students */}
      <section aria-labelledby="students-heading">
        <div className="d-flex align-items-end justify-content-between border-bottom" style={{ borderColor: color }}>
          <h2 id="students-heading" className="people-heading border-0 mb-0" style={{ color }}>
            Students
          </h2>
          <span className="small text-body-secondary pb-2">
            {students.length} / {classroom.maxStudents}
          </span>
        </div>

        {isTeacher && (
          <div className="small text-body-secondary py-3 d-flex flex-wrap align-items-center gap-2">
            Invite students with this code: <CopyCode code={classroom.inviteCode} />
          </div>
        )}

        {students.length === 0 ? (
          <p className="text-body-secondary py-3 mb-0">
            {isTeacher ? "No students have joined yet." : "No other students have joined yet."}
          </p>
        ) : (
          <ul className="list-group list-group-flush">
            {students.map((s) => (
              <li key={s.id} className="list-group-item bg-transparent d-flex align-items-center gap-3 px-0 py-3">
                <span className="avatar">{initials(s.name)}</span>
                <span className="flex-grow-1 fw-medium">
                  {s.name}
                  {s.id === userId && <span className="ms-2 small fw-normal text-body-secondary">(you)</span>}
                </span>
                {isTeacher && (
                  <ActionMenu
                    label={`Actions for ${s.name}`}
                    items={[
                      {
                        label: "Remove",
                        icon: <TrashIcon size={16} />,
                        danger: true,
                        onClick: () => {
                          setError(null);
                          setTarget(s);
                        },
                      },
                    ]}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {target && (
        <ConfirmModal
          title={`Remove ${target.name}?`}
          confirmLabel="Remove"
          busyLabel="Removing…"
          busy={busy}
          error={error}
          onConfirm={confirmRemove}
          onCancel={() => setTarget(null)}
        >
          They will lose access to this class. They can join again later with the invite code.
        </ConfirmModal>
      )}
    </div>
  );
}
