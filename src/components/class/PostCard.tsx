import { useState } from "react";
import { addComment, deleteComment, deletePost, updatePost, type Post } from "../../api/stream";
import { useAuth } from "../../context/AuthContext";
import { formatPosted, initials } from "../../lib/format";
import { postSchema } from "../../schemas/content";
import ActionMenu from "../ActionMenu";
import ConfirmModal from "../ConfirmModal";
import { BookIcon, ClipboardIcon, PencilIcon, TrashIcon } from "../icons";

type Props = {
  post: Post;
  isTeacher: boolean;
  userId: string;
  accent: string;
  onChange: (post: Post) => void;
  onRemove: (postId: string) => void;
  onOpenClasswork: () => void;
};

export default function PostCard({ post, isTeacher, userId, accent, onChange, onRemove, onOpenClasswork }: Props) {
  const { token } = useAuth();
  const t = token ?? "";
  const isAnnouncement = post.kind === "announcement";

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(post.text);
  const [editError, setEditError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [comment, setComment] = useState("");
  const [commentError, setCommentError] = useState<string | null>(null);
  const [commenting, setCommenting] = useState(false);

  const saveEdit = async () => {
    const parsed = postSchema.safeParse({ text: draft });
    if (!parsed.success) return setEditError(parsed.error.issues[0].message);
    setSaving(true);
    setEditError(null);
    try {
      onChange(await updatePost(post.id, parsed.data.text, t));
      setEditing(false);
    } catch (e) {
      setEditError(e instanceof Error ? e.message : "Could not save. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await deletePost(post.id, t);
      onRemove(post.id);
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : "Could not delete. Try again.");
      setDeleteBusy(false);
    }
  };

  const sendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = postSchema.safeParse({ text: comment });
    if (!parsed.success) return setCommentError(parsed.error.issues[0].message);
    setCommenting(true);
    setCommentError(null);
    try {
      onChange(await addComment(post.id, parsed.data.text, t));
      setComment("");
    } catch (err) {
      setCommentError(err instanceof Error ? err.message : "Could not comment. Try again.");
    } finally {
      setCommenting(false);
    }
  };

  const removeComment = async (commentId: string) => {
    try {
      onChange(await deleteComment(post.id, commentId, t));
    } catch (err) {
      setCommentError(err instanceof Error ? err.message : "Could not delete the comment.");
    }
  };

  return (
    <article className="card shadow-sm">
      <div className="card-body">
        {/* Header */}
        <div className="d-flex align-items-start gap-3">
          {isAnnouncement ? (
            <span className="avatar">{initials(post.authorName)}</span>
          ) : (
            <span className="work-icon" style={{ backgroundColor: accent }}>
              {post.kind === "assignment" ? <ClipboardIcon size={20} /> : <BookIcon size={20} />}
            </span>
          )}

          <div className="flex-grow-1 min-w-0">
            {isAnnouncement ? (
              <div className="fw-medium">{post.authorName}</div>
            ) : (
              <div className="fw-medium">
                {post.authorName} posted a new {post.kind}:{" "}
                <button type="button" className="btn btn-link p-0 align-baseline fw-medium text-start" onClick={onOpenClasswork}>
                  {post.workTitle}
                </button>
              </div>
            )}
            <div className="small text-body-secondary">
              {formatPosted(post.createdAt)}
              {post.editedAt && " · Edited"}
            </div>
          </div>

          {isTeacher && isAnnouncement && (
            <ActionMenu
              label="Announcement actions"
              items={[
                {
                  label: "Edit",
                  icon: <PencilIcon size={16} />,
                  onClick: () => {
                    setDraft(post.text);
                    setEditError(null);
                    setEditing(true);
                  },
                },
                { label: "Delete", icon: <TrashIcon size={16} />, danger: true, onClick: () => setDeleting(true) },
              ]}
            />
          )}
        </div>

        {/* Body */}
        {isAnnouncement &&
          (editing ? (
            <div className="mt-3">
              <textarea
                className={`form-control${editError ? " is-invalid" : ""}`}
                rows={3}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                aria-label="Edit announcement"
                autoFocus
              />
              {editError && (
                <div role="alert" className="invalid-feedback d-block">
                  {editError}
                </div>
              )}
              <div className="d-flex justify-content-end gap-2 mt-2">
                <button type="button" className="btn btn-light btn-sm" onClick={() => setEditing(false)} disabled={saving}>
                  Cancel
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={saveEdit} disabled={saving}>
                  {saving ? "Saving…" : "Save"}
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-3 mb-0 post-text">{post.text}</p>
          ))}
      </div>

      {/* Class comments */}
      <div className="card-footer bg-body-tertiary">
        {post.comments.length > 0 && (
          <>
            <div className="small fw-medium text-body-secondary mb-2">
              {post.comments.length} class {post.comments.length === 1 ? "comment" : "comments"}
            </div>
            <ul className="list-unstyled mb-3">
              {post.comments.map((c) => (
                <li key={c.id} className="d-flex gap-2 mb-2">
                  <span className="avatar" style={{ "--size": "28px", fontSize: "0.7rem" } as React.CSSProperties}>
                    {initials(c.authorName)}
                  </span>
                  <div className="flex-grow-1 min-w-0">
                    <div className="small">
                      <span className="fw-medium">{c.authorName}</span>{" "}
                      <span className="text-body-secondary">{formatPosted(c.createdAt)}</span>
                      {(isTeacher || c.authorId === userId) && (
                        <button
                          type="button"
                          className="btn btn-link btn-sm p-0 ms-2 text-danger text-decoration-none"
                          onClick={() => removeComment(c.id)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                    <div className="small post-text">{c.text}</div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}

        <form onSubmit={sendComment} noValidate className="d-flex gap-2">
          <input
            type="text"
            className={`form-control form-control-sm${commentError ? " is-invalid" : ""}`}
            placeholder="Add class comment…"
            aria-label="Add class comment"
            value={comment}
            maxLength={1000}
            onChange={(e) => setComment(e.target.value)}
          />
          <button type="submit" className="btn btn-outline-primary btn-sm" disabled={commenting || !comment.trim()}>
            Post
          </button>
        </form>
        {commentError && (
          <div role="alert" className="small text-danger mt-1">
            {commentError}
          </div>
        )}
      </div>

      {deleting && (
        <ConfirmModal
          title="Delete announcement?"
          confirmLabel="Delete"
          busyLabel="Deleting…"
          busy={deleteBusy}
          error={deleteError}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(false)}
        >
          This announcement and its comments will be removed for everyone in the class.
        </ConfirmModal>
      )}
    </article>
  );
}
