import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { MoreVerticalIcon } from "./icons";

export type MenuItem = {
  label: string;
  icon?: ReactNode;
  onClick?: () => void;
  to?: string;
  danger?: boolean;
};

export default function ActionMenu({
  items,
  label = "More actions",
  buttonClassName = "btn btn-light btn-sm lh-1 p-1",
}: {
  items: MenuItem[];
  label?: string;
  buttonClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="position-relative d-inline-block">
      <button
        type="button"
        className={buttonClassName}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <MoreVerticalIcon size={18} />
      </button>

      {open && (
        <ul
          className="dropdown-menu show shadow-sm"
          role="menu"
          style={{ right: 0, left: "auto", top: "100%", marginTop: 4, minWidth: 150 }}
        >
          {items.map((item) => {
            const cls = `dropdown-item d-flex align-items-center gap-2${item.danger ? " text-danger" : ""}`;
            return (
              <li key={item.label} role="none">
                {item.to ? (
                  <Link role="menuitem" to={item.to} className={cls} onClick={() => setOpen(false)}>
                    {item.icon}
                    {item.label}
                  </Link>
                ) : (
                  <button
                    type="button"
                    role="menuitem"
                    className={cls}
                    onClick={() => {
                      setOpen(false);
                      item.onClick?.();
                    }}
                  >
                    {item.icon}
                    {item.label}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
