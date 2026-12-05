const API_ORIGIN = "http://api.movtv.co.mz";

async function sha256Hex(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map(x => x.toString(16).padStart(2, "0")).join("");
}

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  if (request.method !== "GET") return new Response("Method not allowed", { status: 405 });
  const path = url.pathname.endsWith("/detail")
    ? "/partner/content/getFilmDetail"
    : url.pathname.endsWith("/films")
      ? "/partner/content/getAllFilms"
      : null;
  if (!path) return new Response("Not found", { status: 404 });

  // Configure these as Cloudflare Pages environment variables/secrets.
  const { API_MSISDN, API_SECRET, API_DEVICE_ID, API_KEY } = env;
  if (![API_MSISDN, API_SECRET, API_DEVICE_ID, API_KEY].every(Boolean)) {
    return new Response("API not configured", { status: 503 });
  }

  const now = new Date();
  const pad = n => String(n).padStart(2, "0");
  const timestamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth()+1)}${pad(now.getUTCDate())}${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}`;
  const signature = await sha256Hex(`${timestamp}|${API_SECRET}|${API_MSISDN}|${API_DEVICE_ID}|android`);
  const params = new URLSearchParams(url.searchParams);
  params.set("s", signature);
  params.set("t", timestamp);
  params.set("os", "android");
  params.set("language", params.get("language") || "pt");
  params.set("msisdn", API_MSISDN);
  params.set("did", API_DEVICE_ID);
  params.set("clientType", "Android");
  params.set("languageCode", params.get("language") || "pt");
  params.set("countryCode", params.get("countryCode") || "PT");

  // NOTE: upstream currently uses plain HTTP; the browser-to-Cloudflare hop is HTTPS,
  // but the Cloudflare-to-origin hop cannot be guaranteed encrypted until provider offers HTTPS.
  const upstream = await fetch(`${API_ORIGIN}${path}?${params}`, {
    headers: { "X-Api-Key": API_KEY, "Device-Id": API_DEVICE_ID, "Accept": "application/json" },
    cf: { cacheTtl: 0, cacheEverything: false }
  });
  const body = await upstream.arrayBuffer();
  return new Response(body, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("Content-Type") || "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Access-Control-Allow-Origin": url.origin
    }
  });
}
