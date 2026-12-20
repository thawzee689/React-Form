import CreateClassForm from "../components/CreateClassForm";

export default function CreateClassPage() {
  return (
    <div>
      <header className="mb-4">
        <h1 className="h3 fw-semibold mb-1">Create a class</h1>
        <p className="small text-body-secondary mb-0">Students join with an invite code once the class is created.</p>
      </header>
      <CreateClassForm />
    </div>
  );
}
