import { createServer, request } from "node:http";
import { isIPv4 } from "node:net";

const pages = new Set(["/", "/creators", "/shortlist", "/compare", "/trust", "/our-story", "/help", "/terms",
  "/privacy", "/contact", "/report", "/locations", "/services"]);

export function publicPath(url: string) {
  const path = url.split("?")[0]!;
  if (!/^\/[a-zA-Z0-9._/-]*$/.test(path) || path.includes("//") || path.split("/").some(segment => segment.startsWith("."))) return false;
  return pages.has(path) || /^\/(creators|services|locations)\/[a-z0-9-]+$/.test(path) ||
    /^\/(_next\/static|media|brand|fonts|icons)\//.test(path) ||
    /^\/(favicon\.ico|icon\.png|apple-icon\.png|_next\/image)$/.test(path);
}

export function phonePreview() {
  return createServer((incoming, outgoing) => {
    if (!["GET", "HEAD"].includes(incoming.method ?? "") || !publicPath(incoming.url ?? "")) {
      outgoing.writeHead(404).end();
      return;
    }
    // Only forward public documents and assets. Use the public host and never relay cookies or proxy headers.
    const upstream = request({
      hostname: "127.0.0.1", port: 3000, method: incoming.method, path: incoming.url,
      headers: { host: "localhost:3000", accept: incoming.headers.accept ?? "*/*" },
    }, response => {
      const status = response.statusCode ?? 502;
      if (status >= 300 && status < 400) {
        response.resume();
        outgoing.writeHead(404).end();
        return;
      }
      outgoing.writeHead(status, {
        "content-type": response.headers["content-type"] ?? "application/octet-stream",
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
      });
      response.pipe(outgoing);
    });
    upstream.on("error", () => outgoing.writeHead(502).end());
    outgoing.on("close", () => upstream.destroy());
    upstream.end();
  });
}

if (import.meta.main) {
  const ip = process.argv[2] ?? "";
  if (!isIPv4(ip) || !/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip)) {
    throw new Error("Supply the computer's private LAN IPv4 address.");
  }
  phonePreview().listen(3000, ip, () => console.log("Public phone preview at http://" + ip + ":3000"));
}
