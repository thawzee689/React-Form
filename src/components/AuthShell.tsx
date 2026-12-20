export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center px-3 py-5">
      <div className="d-flex align-items-center gap-2 mb-4">
        <span className="brand-mark">C</span>
        <span className="fs-5 fw-semibold">Classroom</span>
      </div>
      <div className="card shadow-sm w-100" style={{ maxWidth: 400 }}>
        <div className="card-body p-4">
          <h1 className="h4 fw-semibold mb-1">{title}</h1>
          <p className="small text-body-secondary mb-4">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
