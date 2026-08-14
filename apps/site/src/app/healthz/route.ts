import { releaseMetadata } from "../../lib/release";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(
    { status: "ok", service: "public-site", release: releaseMetadata },
    { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow, noarchive" } }
  );
}
