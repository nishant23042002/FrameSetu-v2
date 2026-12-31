const destinations = new Set(["/admin", "/admin#permissions", "/admin#security", "/admin/reviews", "/admin/moderation", "/admin/staff"]);
const review = /^\/admin\/reviews\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[1-9]\d{0,9}$/;

export function staffDestination(value: unknown) {
  return typeof value === "string" && (destinations.has(value) || review.test(value)) ? value : "/admin";
}

export function staffSignInPath(path: string) {
  const target = staffDestination(path);
  return target === "/admin" ? "/admin/sign-in" : "/admin/sign-in?next=" + encodeURIComponent(target);
}
