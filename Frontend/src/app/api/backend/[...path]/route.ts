import { cookies } from "next/headers";
import { backendOrigin } from "@/lib/server/auth-config";
import { AppwriteError, AuthConfigError, createSessionJwt, sameOrigin, sessionCookieName } from "@/lib/server/auth";
import { backendRoute, validBackendQuery } from "@/lib/server/backend-routes";

type ProxyContext = { params: Promise<{ path: string[] }> };

async function proxy(request: Request, context: ProxyContext) {
  const { path } = await context.params;
  const method = request.method.toUpperCase();
  const isRead = method === "GET";
  const health = isRead && path.length === 1 && path[0] === "health";
  const route = backendRoute(path);
  if (
    (!health && !route) ||
    path.some((part) => !part || part.includes("/") || part.includes("\\") || part === ".." || part === ".")
  ) {
    return Response.json({ detail: "API route not found." }, { status: 404 });
  }
  if (route && !route.methods.includes(method)) {
    return Response.json({ code: "method_not_allowed", message: "Method not allowed." }, { status: 405, headers: { Allow: route.methods.join(", ") } });
  }
  const search = new URL(request.url).searchParams;
  if (!validBackendQuery(search, isRead && !!route?.list)) {
    return Response.json({ code: "validation_error", message: "Unsupported query parameters." }, { status: 422 });
  }
  if (!isRead && !sameOrigin(request)) {
    return Response.json({ code: "forbidden", message: "Cross-origin request rejected." }, { status: 403 });
  }
  if (Number(request.headers.get("content-length")) > 26 * 1024 * 1024) {
    return Response.json({ code: "file_too_large", message: "Request exceeds the upload limit." }, { status: 413 });
  }

  const base = backendOrigin();
  const timeout = AbortSignal.timeout(180_000);
  const headers = new Headers();
  for (const name of ["content-type", "range", "idempotency-key"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  // Authenticated v2 calls: mint a short-lived JWT from the HttpOnly session
  // cookie server-side and forward it as Bearer. Never trust a client header.
  if (!health) {
    const cookieStore = await cookies();
    const secret = cookieStore.get(sessionCookieName())?.value ?? null;
    if (!secret) {
      return Response.json(
        { code: "unauthenticated", message: "Sign in required." },
        { status: 401 },
      );
    }
    try {
      const jwt = await createSessionJwt(secret);
      headers.set("authorization", `Bearer ${jwt}`);
    } catch (error) {
      const expired = error instanceof AppwriteError && (error.status === 401 || error.status === 403);
      return Response.json(
        { code: expired ? "unauthenticated" : "service_unavailable", message: expired ? "Session expired. Sign in again." : error instanceof AuthConfigError ? error.message : "Sign-in service temporarily unavailable. Please try again." },
        { status: expired ? 401 : 503, headers: { "Cache-Control": "no-store" } },
      );
    }
  }

  const query = new URL(request.url).search;
  try {
    const init: RequestInit & { duplex: "half" } = {
      method,
      headers,
      body: isRead ? undefined : request.body,
      duplex: "half",
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.any([request.signal, timeout]),
    };
    const upstream = await fetch(
      `${base}/${path.map(encodeURIComponent).join("/")}${query}`,
      init,
    );
    const responseHeaders = new Headers({ "Cache-Control": "no-store" });
    if (upstream.ok && method === "POST" && path[2] === "uploads" && path[3] === "ticket") {
      // Only the configured API may receive the PDF. Never use a client-supplied target.
      const target = new URL(`${base}/projects/${path[1]}/uploads`);
      const local = ["localhost", "127.0.0.1", "[::1]"].includes(target.hostname);
      if (target.username || target.password || target.search || target.hash ||
          (target.protocol !== "https:" && !(local && target.protocol === "http:"))) {
        return Response.json({ detail: "Configure a public HTTPS backend URL for uploads." }, { status: 503 });
      }
      const { ticket } = await upstream.json();
      if (typeof ticket !== "string" || !ticket) {
        return Response.json({ detail: "Invalid upload authorization." }, { status: 502 });
      }
      return Response.json({ ticket, uploadUrl: target.href }, { headers: responseHeaders });
    }
    for (const name of ["content-type", "content-disposition", "accept-ranges", "content-range"]) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }
    const isPdfFile = isRead && path.length === 5 && path[0] === "projects" && path[2] === "documents" && path[4] === "file";
    const encoding = upstream.headers.get("content-encoding");
    if (isPdfFile && (upstream.status === 200 || upstream.status === 206) && (!encoding || encoding.toLowerCase() === "identity") && /^application\/pdf(?:\s*;|$)/i.test(upstream.headers.get("content-type") ?? "")) {
      const length = upstream.headers.get("content-length");
      const range = /^bytes (\d+)-(\d+)\/(\d+|\*)$/i.exec(upstream.headers.get("content-range") ?? "");
      if (length && /^\d+$/.test(length) && Number.isSafeInteger(Number(length)) && (upstream.status === 200 || (range && Number(range[2]) >= Number(range[1]) && Number(range[2]) - Number(range[1]) + 1 === Number(length)))) {
        responseHeaders.set("content-length", length);
      }
    }
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch {
    return Response.json(
      { detail: timeout.aborted ? "The backend took too long to respond. Please try again." : "Could not reach the PDF API. Check that the backend is running." },
      { status: timeout.aborted ? 504 : 502 },
    );
  }
}

export async function GET(request: Request, context: ProxyContext) {
  return proxy(request, context);
}

export async function POST(request: Request, context: ProxyContext) {
  return proxy(request, context);
}

export async function PATCH(request: Request, context: ProxyContext) {
  return proxy(request, context);
}

export async function PUT(request: Request, context: ProxyContext) {
  return proxy(request, context);
}

export async function DELETE(request: Request, context: ProxyContext) {
  return proxy(request, context);
}
