import { useState } from "react";


export default function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked by the browser; the code is still visible to copy by hand.
    }
  };

  return (
    <span className="d-inline-flex align-items-center gap-2">
      <code className="font-monospace letter-wide bg-body-secondary text-body rounded px-2 py-1">{code}</code>
      <button type="button" onClick={copy} className="btn btn-link btn-sm p-0">
        {copied ? "Copied" : "Copy"}
      </button>
    </span>
  );
}
