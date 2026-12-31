// This binding has access only to the derivatives bucket.
export default {
  async fetch(request, env) {
    const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
    const deny = () => new Response(null, { status: 404, headers });
    const url = new URL(request.url);
    const match = url.pathname.match(/^\/([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\.(avif|webp)$/);
    if (request.method !== "GET" || url.search || !match || !env.MEDIA_GATEWAY_SECRET || !env.AUTH_ORIGIN) return deny();
    try {
      const response = await fetch(env.AUTH_ORIGIN + "/api/media/authorize", {
        method: "POST", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(5000),
        headers: { Authorization: "Bearer " + env.MEDIA_GATEWAY_SECRET, "Content-Type": "application/json" },
        body: JSON.stringify({ id: match[1] }),
      });
      if (response.status !== 204) return deny();
      const object = await env.DERIVATIVES.get(url.pathname.slice(1));
      if (!object) return deny();
      return new Response(object.body, { headers: { ...headers, "Content-Type": "image/" + match[2] } });
    } catch {
      return deny();
    }
  },
};
