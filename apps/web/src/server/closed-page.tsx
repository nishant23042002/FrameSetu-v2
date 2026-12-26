import "server-only";
import { notFound } from "next/navigation";

// Fail closed until the access layer is implemented.
export default function ClosedPage(): never {
  notFound();
}
