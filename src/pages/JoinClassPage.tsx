import JoinClassForm from "../components/JoinClassForm";

export default function JoinClassPage() {
  return (
    <div>
      <header className="mb-4">
        <h1 className="h3 fw-semibold mb-1">Join a class</h1>
        <p className="small text-body-secondary mb-0">Enter the invite code from your teacher to join their class.</p>
      </header>
      <JoinClassForm />
    </div>
  );
}
