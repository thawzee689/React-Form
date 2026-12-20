import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Classroom } from "../../api/classroom";
import { listWork, type Work } from "../../api/classwork";
import { createPost, listPosts, type Post } from "../../api/stream";
import { useAuth } from "../../context/AuthContext";
import { formatDate, initials, todayISO } from "../../lib/format";
import { themeFor } from "../../lib/theme";
import { postSchema, type PostValues } from "../../schemas/content";
import CopyCode from "../CopyCode";
import { MapPinIcon } from "../icons";
import { FormError, Loading } from "../ui";
import PostCard from "./PostCard";

type Props = {
  classroom: Classroom;
  isTeacher: boolean;
  userId: string;
  onOpenClasswork: () => void;
};

export default function StreamTab({ classroom, isTeacher, userId, onOpenClasswork }: Props) {
  const { token } = useAuth();
  const theme = themeFor(classroom.subject);
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [work, setWork] = useState<Work[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([listPosts(classroom.id, token ?? ""), listWork(classroom.id, token ?? "")])
      .then(([p, w]) => {
        setPosts(p);
        setWork(w);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load the stream"));
  }, [classroom.id, token]);

  const replacePost = (post: Post) => setPosts((list) => list?.map((p) => (p.id === post.id ? post : p)) ?? list);
  const removePost = (id: string) => setPosts((list) => list?.filter((p) => p.id !== id) ?? list);

  const today = todayISO();
  const upcoming = work
    .filter((w) => w.kind === "assignment" && w.dueDate && w.dueDate >= today)
    .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""))
    .slice(0, 3);

  const subtitle = [classroom.section && `Section ${classroom.section}`, classroom.subject].filter(Boolean).join(" · ");

  return (
    <div>
      
      <div className="class-hero mb-4" style={{ backgroundColor: theme.banner }}>
        <h2 className="display-6 fw-semibold mb-1 text-white">{classroom.name}</h2>
        <div className="fs-5 banner-sub">{subtitle}</div>
        {classroom.room && (
          <div className="small banner-sub d-flex align-items-center gap-1 mt-1">
            <MapPinIcon size={14} /> {classroom.room}
          </div>
        )}
      </div>

      <div className="row g-4">
        {/* Left column */}
        <div className="col-lg-3">
          <div className="card shadow-sm mb-3">
            <div className="card-body">
              {isTeacher ? (
                <>
                  <div className="small fw-medium mb-2">Class code</div>
                  <CopyCode code={classroom.inviteCode} />
                </>
              ) : (
                <>
                  <div className="small fw-medium mb-2">Teacher</div>
                  <div className="d-flex align-items-center gap-2">
                    <span className="avatar">{initials(classroom.ownerName)}</span>
                    <span className="small">{classroom.ownerName}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="card shadow-sm">
            <div className="card-body">
              <div className="small fw-medium mb-2">Upcoming</div>
              {upcoming.length === 0 ? (
                <p className="small text-body-secondary mb-0">Woohoo, no work due soon!</p>
              ) : (
                <ul className="list-unstyled small mb-0">
                  {upcoming.map((w) => (
                    <li key={w.id} className="mb-2">
                      <div className="text-body-secondary">Due {formatDate(w.dueDate!)}</div>
                      <button type="button" className="btn btn-link btn-sm p-0 text-start" onClick={onOpenClasswork}>
                        {w.title}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <button type="button" className="btn btn-link btn-sm p-0 mt-2 text-decoration-none" onClick={onOpenClasswork}>
                View all
              </button>
            </div>
          </div>
        </div>

        {/* Feed */}
        <div className="col-lg-9">
          {isTeacher && (
            <Composer
              classroom={classroom}
              onPosted={(p) => setPosts((list) => [p, ...(list ?? [])])}
            />
          )}

          {error && (
            <div role="alert" className="alert alert-danger">
              {error}
            </div>
          )}
          {!error && !posts && <Loading label="Loading stream…" />}

          {posts && posts.length === 0 && (
            <div className="empty-state p-4 text-center">
              <p className="fw-medium mb-1">This is where you can talk to your class</p>
              <p className="small text-body-secondary mb-0">
                {isTeacher
                  ? "Use the Stream to share announcements. New assignments will show up here too."
                  : "Announcements and new assignments from your teacher will show up here."}
              </p>
            </div>
          )}

          {posts && posts.length > 0 && (
            <ul className="list-unstyled d-grid gap-3 mb-0">
              {posts.map((p) => (
                <li key={p.id}>
                  <PostCard
                    post={p}
                    isTeacher={isTeacher}
                    userId={userId}
                    accent={theme.banner}
                    onChange={replacePost}
                    onRemove={removePost}
                    onOpenClasswork={onOpenClasswork}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

/** "Announce something to your class" box (teacher only). */
function Composer({ classroom, onPosted }: { classroom: Classroom; onPosted: (p: Post) => void }) {
  const { user, token } = useAuth();
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PostValues>({ resolver: zodResolver(postSchema), defaultValues: { text: "" } });

  const close = () => {
    reset();
    setServerError(null);
    setOpen(false);
  };

  const onSubmit = async ({ text }: PostValues) => {
    setServerError(null);
    try {
      onPosted(await createPost(classroom.id, text, token ?? ""));
      close();
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Could not post. Try again.");
    }
  };

  if (!open) {
    return (
      <button type="button" className="card shadow-sm w-100 text-start mb-3 composer-closed" onClick={() => setOpen(true)}>
        <span className="card-body d-flex align-items-center gap-3">
          <span className="avatar">{initials(user?.name ?? "")}</span>
          <span className="text-body-secondary">Announce something to your class</span>
        </span>
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="card shadow-sm mb-3">
      <div className="card-body">
        <label htmlFor="announcement" className="form-label fw-medium">
          Announce something to your class
        </label>
        <textarea
          id="announcement"
          rows={4}
          autoFocus
          aria-invalid={!!errors.text}
          className={`form-control${errors.text ? " is-invalid" : ""}`}
          {...register("text")}
        />
        {errors.text && (
          <div id="announcement-error" role="alert" className="invalid-feedback d-block">
            {errors.text.message}
          </div>
        )}
        <div className="mt-3">
          <FormError message={serverError} />
        </div>
        <div className="d-flex justify-content-end gap-2">
          <button type="button" className="btn btn-light" onClick={close} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
            {isSubmitting ? "Posting…" : "Post"}
          </button>
        </div>
      </div>
    </form>
  );
}
