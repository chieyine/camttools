"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { readonly error: Error & { readonly digest?: string }; readonly reset: () => void }) {
  useEffect(() => { console.error("Public route render failed", error); }, [error]);
  return <section className="page-shell" role="alert"><p className="eyebrow">Temporary problem</p><h1>This page could not be displayed</h1><p>The private workspace and your local files are unaffected. Try rendering this public information page again.</p><div className="actions"><button className="button primary" type="button" onClick={reset}>Try again</button><a className="button" href="/">Return home</a></div></section>;
}
