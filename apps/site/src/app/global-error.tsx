"use client";

export default function GlobalError({ reset }: { readonly error: Error & { readonly digest?: string }; readonly reset: () => void }) {
  return <html lang="en"><body><main className="fatal-error"><p>CAMT Tools</p><h1>The public site could not start</h1><p>No CAMT file is uploaded or processed by this site. Reload the page or return later.</p><button type="button" onClick={reset}>Try again</button></main></body></html>;
}
