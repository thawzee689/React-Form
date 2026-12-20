import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { Classroom } from "../api/classroom";
import { classStatus, formatDateRange, initials, type ClassStatus } from "../lib/format";
import { themeFor } from "../lib/theme";
import ActionMenu from "./ActionMenu";
import CopyCode from "./CopyCode";
import DeleteClassModal from "./DeleteClassModal";
import { CalendarIcon, MapPinIcon, PencilIcon, TrashIcon, UsersIcon } from "./icons";

const STATUS: Record<ClassStatus, { label: string; badge: string; dot: string }> = {
  upcoming: { label: "Upcoming", badge: "bg-warning-subtle text-warning-emphasis", dot: "bg-warning" },
  active: { label: "Active", badge: "bg-success-subtle text-success-emphasis", dot: "bg-success" },
  ended: { label: "Ended", badge: "bg-secondary-subtle text-secondary-emphasis", dot: "bg-secondary" },
};

type Props = {
  classroom: Classroom;
  role: "teaching" | "enrolled";
  onDeleted?: (id: string) => void;
};

export default function ClassCard({ classroom: c, role, onDeleted }: Props) {
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);

  const href = `/classes/${c.id}`;
  const theme = themeFor(c.subject);
  const status = STATUS[classStatus(c.startDate, c.endDate)];
  const joined = c.memberIds.length;
  const percent = Math.min(100, Math.round((joined / c.maxStudents) * 100));
  const isFull = joined >= c.maxStudents;
  const subtitle = [c.subject, c.section && `Section ${c.section}`].filter(Boolean).join(" · ");

  
  const openClass = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (!e.currentTarget.contains(target)) return;
    if (target.closest("a, button, .dropdown-menu")) return;
    navigate(href);
  };

  return (
    <li className="col-12 col-md-6">
      <div className="card h-100 shadow-sm class-card class-card-link" onClick={openClass}>
        {/* Coloured banner */}
        <div className="class-banner" style={{ backgroundColor: theme.banner }}>
          <div className={`d-flex align-items-center justify-content-between gap-2${role === "teaching" ? " pe-5" : ""}`}>
            <span className="badge rounded-pill chip-light">{role === "teaching" ? "Teaching" : "Enrolled"}</span>
            <span className="badge rounded-pill chip-light">{c.visibility === "public" ? "Listed" : "Invite only"}</span>
          </div>
          <div className="pe-5">
            <h3 className="h5 fw-semibold mb-0 clamp-2">
              <Link to={href} className="text-white text-decoration-none class-title-link">
                {c.name}
              </Link>
            </h3>
            <div className="small text-truncate banner-sub">{subtitle}</div>
          </div>
        </div>

        {/* Teacher-only: edit / delete */}
        {role === "teaching" && (
          <div className="class-menu">
            <ActionMenu
              label={`Actions for ${c.name}`}
              buttonClassName="btn btn-light btn-sm lh-1 p-1 border-0"
              items={[
                { label: "Edit", to: `/classes/${c.id}/edit`, icon: <PencilIcon size={16} /> },
                { label: "Delete", onClick: () => setDeleting(true), icon: <TrashIcon size={16} />, danger: true },
              ]}
            />
          </div>
        )}

        <span className="avatar class-avatar" title={`Teacher: ${c.ownerName}`}>
          {initials(c.ownerName)}
        </span>

        {/* Details */}
        <div className="card-body pt-3">
          <span className={`badge rounded-pill d-inline-flex align-items-center gap-2 fw-medium ${status.badge}`}>
            <span className={`rounded-circle d-inline-block ${status.dot}`} style={{ width: 6, height: 6 }} />
            {status.label}
          </span>

          {c.description && <p className="small text-body-secondary mt-3 mb-0 clamp-2">{c.description}</p>}

          <ul className="list-unstyled small mt-3 mb-0">
            <li className="d-flex align-items-center gap-2 mb-2">
              <CalendarIcon size={16} className="text-secondary flex-shrink-0" />
              {formatDateRange(c.startDate, c.endDate)}
            </li>
            {c.room && (
              <li className="d-flex align-items-center gap-2 mb-2">
                <MapPinIcon size={16} className="text-secondary flex-shrink-0" />
                {c.room}
              </li>
            )}
          </ul>

          <div className="mt-3">
            <div className="d-flex align-items-center justify-content-between small mb-1">
              <span className="d-flex align-items-center gap-2 text-body-secondary">
                <UsersIcon size={16} className="text-secondary" />
                Students {isFull && <span className="fw-medium text-warning-emphasis">· Full</span>}
              </span>
              <span className="fw-medium">
                {joined} / {c.maxStudents}
              </span>
            </div>
            <div
              className="progress"
              role="progressbar"
              aria-label="Students joined"
              aria-valuemin={0}
              aria-valuemax={c.maxStudents}
              aria-valuenow={joined}
              style={{ height: 6 }}
            >
              <div className="progress-bar" style={{ width: `${percent}%`, backgroundColor: theme.bar }} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="card-footer bg-body-tertiary small">
          {role === "teaching" ? (
            <div className="d-flex align-items-center justify-content-between gap-2">
              <span className="text-body-secondary">Invite code</span>
              <CopyCode code={c.inviteCode} />
            </div>
          ) : (
            <span className="text-body-secondary">
              Teacher: <span className="fw-medium text-body">{c.ownerName}</span>
            </span>
          )}
        </div>
      </div>

      {deleting && (
        <DeleteClassModal
          classroom={c}
          onClose={() => setDeleting(false)}
          onDeleted={() => {
            setDeleting(false);
            onDeleted?.(c.id);
          }}
        />
      )}
    </li>
  );
}
