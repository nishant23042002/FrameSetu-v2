import "server-only";
import { timingSafeEqual } from "node:crypto";
import { readEnvironment } from "./environment";

export const operational = readEnvironment(process.env).operational;

export function authorized(request: Request, secret: string | undefined) {
  if (!operational || !secret) return false;
  const expected = Buffer.from("Bearer " + secret);
  const provided = Buffer.from(request.headers.get("authorization") ?? "");
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

export async function boundedBody(request: Request, limit: number) {
  if (!request.body || Number(request.headers.get("content-length")) > limit) throw new Error("Invalid body");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {
      await reader.cancel();
      throw new Error("Body too large");
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}
