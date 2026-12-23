import { PUBLIC_API_BASE_URL } from "@/lib/api";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const lang = new URL(request.url).searchParams.get("lang")?.toUpperCase();

  if (!/^[\w-]{1,128}$/.test(id) || (lang !== "EN" && lang !== "AR")) {
    return new Response("Invalid PDF preview request", { status: 400, headers: { "Cache-Control": "private, no-store" } });
  }

  try {
    const upstreamUrl = new URL(
      `/api/v1/public/resources/${encodeURIComponent(id)}/files/${lang}/preview`,
      `${PUBLIC_API_BASE_URL}/`,
    );
    const requestHeaders = new Headers({ Accept: "application/pdf, application/octet-stream" });
    const range = request.headers.get("range");
    if (range) requestHeaders.set("Range", range);

    const upstream = await fetch(upstreamUrl, { headers: requestHeaders, cache: "no-store" });
    if (!upstream.ok && upstream.status !== 206) {
      return new Response("The PDF preview could not be loaded.", {
        status: upstream.status,
        headers: { "Cache-Control": "private, no-store", "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    const upstreamType = upstream.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
    if (upstreamType && upstreamType !== "application/pdf" && upstreamType !== "application/octet-stream") {
      return new Response("The resource endpoint did not return a PDF.", {
        status: 502,
        headers: { "Cache-Control": "private, no-store", "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    const headers = new Headers({
      "Cache-Control": "private, no-store",
      "Content-Disposition": "inline",
      "Content-Type": "application/pdf",
      "X-Content-Type-Options": "nosniff",
    });
    for (const name of ["accept-ranges", "content-length", "content-range", "etag", "last-modified"]) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }

    return new Response(upstream.body, { status: upstream.status, headers });
  } catch {
    return new Response("The PDF preview service is unavailable.", {
      status: 502,
      headers: { "Cache-Control": "private, no-store", "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
