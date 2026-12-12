// Cloudflare Worker: eCourtsIndia proxy. Secret: ECOURTSINDIA_API_KEY. Optional var: ALLOWED_ORIGIN
export default {
  async fetch(request, env, ctx) {
    const allowed = env.ALLOWED_ORIGIN || "https://sudeepninganna-star.github.io";
    const origin = request.headers.get("Origin");
    const cors = { "Access-Control-Allow-Origin": allowed, "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin" };
    const json = (o, s = 200, x = {}) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json", ...x } });

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (origin !== allowed) return json({ error: "Forbidden origin." }, 403);

    const cnr = (new URL(request.url).searchParams.get("cnr") || "").trim().toUpperCase();
    if (!/^[A-Z]{4}\d{12}$/.test(cnr)) return json({ error: "Enter a valid 16-character CNR (4 letters + 12 digits)." }, 400);
    if (!env.ECOURTSINDIA_API_KEY) return json({ error: "Server is not configured." }, 500);

    if (env.RATE_LIMITER) { // optional Rate Limiting binding
      const ip = request.headers.get("CF-Connecting-IP") || "anon";
      const { success } = await env.RATE_LIMITER.limit({ key: ip });
      if (!success) return json({ error: "Too many requests." }, 429);
    }

    const cacheKey = new Request("https://cache.jurisorbit.internal/" + cnr);
    const hit = await caches.default.match(cacheKey);
    if (hit) return new Response(hit.body, { status: 200, headers: { ...cors, "Content-Type": "application/json", "X-Cache": "HIT" } });

    try {
      const up = await fetch(`https://webapi.ecourtsindia.com/api/partner/case/${encodeURIComponent(cnr)}`, {
        headers: { Authorization: `Bearer ${env.ECOURTSINDIA_API_KEY}`, Accept: "application/json" } });
      const body = await up.text();
      if (up.ok) ctx.waitUntil(caches.default.put(cacheKey, new Response(body, { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=300" } })));
      return new Response(body, { status: up.status, headers: { ...cors, "Content-Type": "application/json" } });
    } catch {
      return json({ error: "Upstream service unreachable." }, 502);
    }
  }
};
