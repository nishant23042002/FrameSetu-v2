import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Header } from "../../../../../features/header/Header";
import { Footer } from "../../../../../features/footer/Footer";
import { SearchProvider } from "../../../../../features/header/SearchProvider";
import { creatorMode, creatorSessionName, creatorAuth } from "../../../../../server/creator-auth";
import { digest, keyed } from "../../../../../server/customer-auth";
import { ReviewForm } from "./ReviewForm";
import "./review.css";

export const metadata: Metadata = { title: "Preview & submit | My Application | FrameSetu" };

export default async function ReviewPage() {
  const session = (await cookies()).get(creatorSessionName)?.value;
  if (!session || creatorMode === "closed") notFound();
  const { db, creatorSecurity } = await creatorAuth();
  const result = await creatorSecurity(db, digest(session), { action: "readReview" }, keyed).catch(() => null);
  if (result && !result.review) notFound();
  return (
    <>
      <SearchProvider>
        <Header />
        <ReviewForm key={result?.review?.revision} initial={result?.review} scope={digest("creator-review:" + session)} />
      </SearchProvider>
      <Footer />
    </>
  );
}
