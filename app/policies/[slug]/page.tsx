import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPolicy } from "@/lib/policies";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPolicy(slug);
  return { title: page?.title ?? "Page" };
}
export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await getPolicy(slug);
  if (!page) notFound();
  return (
    <article className="fade-in mx-auto max-w-2xl pt-10">
      <h1 className="font-display text-3xl">{page.title}</h1>
      <div className="card mt-5 space-y-4 p-6 text-sm leading-relaxed text-cocoa/85">
        {page.body.split(/\n\n+/).map((para, i) => <p key={i} className="whitespace-pre-line">{para}</p>)}
      </div>
    </article>
  );
}
