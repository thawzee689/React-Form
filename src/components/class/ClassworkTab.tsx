import { useEffect, useState } from "react";
import type { Classroom } from "../../api/classroom";
import { createWork, deleteWork, listWork, updateWork, type Work } from "../../api/classwork";
import { useAuth } from "../../context/AuthContext";
import { formatDate, todayISO } from "../../lib/format";
import { themeFor } from "../../lib/theme";
import ConfirmModal from "../ConfirmModal";
import { BookIcon, ChevronDownIcon, ClipboardIcon, PencilIcon, PlusCircleIcon, TrashIcon } from "../icons";
import { Loading } from "../ui";
import WorkForm from "./WorkForm";

type Props = { classroom: Classroom; isTeacher: boolean };

type FormState = { mode: "create" } | { mode: "edit"; work: Work } | null;

export default function ClassworkTab({ classroom, isTeacher }: Props) {
  const { token } = useAuth();
  const t = token ?? "";
  const accent = themeFor(classroom.subject).banner;

  const [items, setItems] = useState<Work[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const [toDelete, setToDelete] = useState<Work | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    listWork(classroom.id, t)
      .then(setItems)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load classwork"));
  }, [classroom.id, t]);

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await deleteWork(toDelete.id, t);
      setItems((list) => list?.filter((w) => w.id !== toDelete.id) ?? list);
      setToDelete(null);
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : "Could not delete. Try again.");
    } finally {
      setDeleteBusy(false);
    }
  };

  const today = todayISO();

  return (
    <div className="mx-auto" style={{ maxWidth: 820 }}>
      {isTeacher && !form && (
        <button type="button" className="btn btn-primary d-inline-flex align-items-center gap-2 mb-3" onClick={() => setForm({ mode: "create" })}>
          <PlusCircleIcon size={18} /> Create
        </button>
      )}

      {isTeacher && form && (
        <WorkForm
          key={form.mode === "edit" ? form.work.id : "new"}
          initial={form.mode === "edit" ? form.work : undefined}
          onCancel={() => setForm(null)}
          onSubmit={async (payload) => {
            if (form.mode === "edit") {
              const saved = await updateWork(form.work.id, payload, t);
              setItems((list) => list?.map((w) => (w.id === saved.id ? saved : w)) ?? list);
            } else {
              const saved = await createWork(classroom.id, payload, t);
              setItems((list) => [saved, ...(list ?? [])]);
              setOpenId(saved.id);
            }
            setForm(null);
          }}
        />
      )}

      {error && (
        <div role="alert" className="alert alert-danger">
          {error}
        </div>
      )}
      {!error && !items && <Loading label="Loading classwork…" />}

      {items && items.length === 0 && (
        <div className="empty-state p-4 text-center">
          <p className="fw-medium mb-1">No classwork yet</p>
          <p className="small text-body-secondary mb-0">
            {isTeacher
              ? "Create an assignment or share material for your students."
              : "Assignments and materials from your teacher will appear here."}
          </p>
        </div>
      )}

      {items && items.length > 0 && (
        <ul className="list-unstyled d-grid gap-2 mb-0">
          {items.map((w) => {
            const open = openId === w.id;
            const pastDue = w.kind === "assignment" && !!w.dueDate && w.dueDate < today;
            return (
              <li key={w.id} className="card shadow-sm">
                <button
                  type="button"
                  className="work-head"
                  aria-expanded={open}
                  aria-controls={`work-${w.id}`}
                  onClick={() => setOpenId(open ? null : w.id)}
                >
                  <span className="work-icon" style={{ backgroundColor: accent }}>
                    {w.kind === "assignment" ? <ClipboardIcon size={20} /> : <BookIcon size={20} />}
                  </span>
                  <span className="flex-grow-1 text-start min-w-0">
                    <span className="d-block fw-medium text-truncate">{w.title}</span>
                    <span className="d-block small text-body-secondary">
                      {w.kind === "assignment" ? "Assignment" : "Material"} · Posted {formatDate(w.createdAt.slice(0, 10))}
                    </span>
                  </span>
                  <span className="text-end small flex-shrink-0">
                    {w.dueDate && (
                      <span className={pastDue ? "text-danger fw-medium" : "text-body-secondary"}>
                        {pastDue ? "Past due " : "Due "}
                        {formatDate(w.dueDate)}
                      </span>
                    )}
                  </span>
                  <ChevronDownIcon size={18} className={`text-secondary flex-shrink-0 work-chevron${open ? " open" : ""}`} />
                </button>

                {open && (
                  <div id={`work-${w.id}`} className="card-body border-top">
                    {w.points !== undefined && <div className="small fw-medium mb-2">{w.points} points</div>}
                    {w.instructions ? (
                      <p className="mb-0 post-text">{w.instructions}</p>
                    ) : (
                      <p className="mb-0 text-body-secondary small">No instructions.</p>
                    )}
                    {w.updatedAt && <div className="small text-body-secondary mt-2">Edited</div>}

                    {isTeacher && (
                      <div className="d-flex gap-2 mt-3">
                        <button
                          type="button"
                          className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
                          onClick={() => {
                            setForm({ mode: "edit", work: w });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          <PencilIcon size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-1"
                          onClick={() => {
                            setDeleteError(null);
                            setToDelete(w);
                          }}
                        >
                          <TrashIcon size={14} /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {toDelete && (
        <ConfirmModal
          title={`Delete “${toDelete.title}”?`}
          confirmLabel="Delete"
          busyLabel="Deleting…"
          busy={deleteBusy}
          error={deleteError}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        >
          It will be removed from Classwork and from the Stream for everyone in the class.
        </ConfirmModal>
      )}
    </div>
  );
}
