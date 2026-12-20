import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getDashboard, type Dashboard } from "../api/classroom";
import ClassCard from "../components/ClassCard";
import { JoinIcon, PlusCircleIcon } from "../components/icons";
import { Loading } from "../components/ui";

export default function DashboardPage() {
  const { user, token } = useAuth();
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    getDashboard(token)
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load your classes"));
  }, [token]);

  const firstName = user?.name.split(" ")[0];


  const removeFromList = (id: string) =>
    setData((d) => (d ? { ...d, teaching: d.teaching.filter((c) => c.id !== id) } : d));

  return (
    <div>
      <header className="mb-4">
        <h1 className="h3 fw-semibold mb-1">Hello, {firstName}</h1>
        <p className="small text-body-secondary mb-0">Create a class to teach, or join one with an invite code.</p>
      </header>

      {/* Main actions */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6">
          <Link to="/classes/new" className="card h-100 text-decoration-none text-body action-card">
            <div className="card-body d-flex gap-3">
              <span className="icon-box">
                <PlusCircleIcon />
              </span>
              <span>
                <span className="d-block fw-semibold">Create a class</span>
                <span className="d-block small text-body-secondary">Set up a class and get an invite code to share.</span>
              </span>
            </div>
          </Link>
        </div>
        <div className="col-12 col-sm-6">
          <Link to="/classes/join" className="card h-100 text-decoration-none text-body action-card">
            <div className="card-body d-flex gap-3">
              <span className="icon-box">
                <JoinIcon />
              </span>
              <span>
                <span className="d-block fw-semibold">Join a class</span>
                <span className="d-block small text-body-secondary">Enter the invite code your teacher gave you.</span>
              </span>
            </div>
          </Link>
        </div>
      </div>

      {error && (
        <div role="alert" className="alert alert-danger">
          {error}
        </div>
      )}
      {!error && !data && <Loading label="Loading classes…" />}

      {data && (
        <>
          <section aria-labelledby="teaching-heading" className="mb-4">
            <h2 id="teaching-heading" className="h5 fw-semibold mb-3">
              Classes you teach <span className="fs-6 fw-normal text-body-secondary">({data.teaching.length})</span>
            </h2>
            {data.teaching.length === 0 ? (
              <div className="empty-state p-4 text-center">
                <p className="small mb-3">You haven't created any classes yet.</p>
                <Link to="/classes/new" className="btn btn-primary btn-sm">
                  Create your first class
                </Link>
              </div>
            ) : (
              <ul className="row g-3 list-unstyled mb-0">
                {data.teaching.map((c) => (
                  <ClassCard key={c.id} classroom={c} role="teaching" onDeleted={removeFromList} />
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="enrolled-heading">
            <h2 id="enrolled-heading" className="h5 fw-semibold mb-3">
              Classes you've joined <span className="fs-6 fw-normal text-body-secondary">({data.enrolled.length})</span>
            </h2>
            {data.enrolled.length === 0 ? (
              <div className="empty-state p-4 text-center">
                <p className="small mb-3">You haven't joined any classes yet.</p>
                <Link to="/classes/join" className="btn btn-outline-secondary btn-sm">
                  Join a class
                </Link>
              </div>
            ) : (
              <ul className="row g-3 list-unstyled mb-0">
                {data.enrolled.map((c) => (
                  <ClassCard key={c.id} classroom={c} role="enrolled" />
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
