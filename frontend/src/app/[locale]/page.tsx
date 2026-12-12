import { setRequestLocale } from "next-intl/server";
import { getContentSource } from "@/lib/content";
import type { Locale } from "@/lib/content/types";

/** Placeholder until the home page sections land (Task 4). */
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const profile = await getContentSource().getProfile(locale);
  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
      <h1 className="text-4xl font-semibold">{profile.fullName}</h1>
      <p className="mt-3 text-muted">{profile.headline}</p>
    </div>
  );
}
