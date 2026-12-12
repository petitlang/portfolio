import { useTranslations } from "next-intl";
import type { Category } from "@/lib/content/types";
import { CATEGORY_ICON } from "./categories";

/** What kind of project this is: icon + word, in the visitor's language. */
export function CategoryChips({ categories }: { categories: Category[] }) {
  const t = useTranslations("categories");
  const tp = useTranslations("projects");
  return (
    <ul
      data-testid="categories"
      aria-label={tp("categoriesLabel")}
      className="flex flex-wrap gap-1.5"
    >
      {categories.map((category) => {
        const Icon = CATEGORY_ICON[category];
        return (
          <li
            key={category}
            className="inline-flex items-center gap-1.5 rounded-full border border-current/25 px-2.5 py-0.5 text-xs font-medium"
          >
            <Icon aria-hidden className="size-3.5" strokeWidth={2} />
            {t(category)}
          </li>
        );
      })}
    </ul>
  );
}
