import { useState } from "react";
import { deleteClassroom, type Classroom } from "../api/classroom";
import { useAuth } from "../context/AuthContext";
import ConfirmModal from "./ConfirmModal";

export default function DeleteClassModal({
  classroom,
  onClose,
  onDeleted,
}: {
  classroom: Classroom;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const { token } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const students = classroom.memberIds.length;

  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await deleteClassroom(classroom.id, token ?? "");
      onDeleted();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete the class. Try again.");
      setBusy(false);
    }
  };

  return (
    <ConfirmModal
      title="Delete this class?"
      confirmLabel="Delete class"
      busyLabel="Deleting…"
      busy={busy}
      error={error}
      onConfirm={confirm}
      onCancel={onClose}
    >
      <p className="mb-2">
        <span className="fw-medium text-body">{classroom.name}</span> will be permanently deleted, together with its
        announcements and classwork.
      </p>
      <p className="mb-0">
        {students > 0
          ? `${students} ${students === 1 ? "student" : "students"} will lose access. `
          : ""}
        This can't be undone.
      </p>
    </ConfirmModal>
  );
}
