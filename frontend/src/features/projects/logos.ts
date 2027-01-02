/**
 * The logos that exist, by project slug: square images, 192 pixels wide unless
 * they are drawings. A project that is not here has no logo of its own and
 * shows none. To add one, put the file in public/projects/<slug>/.
 */
export const PROJECT_LOGOS: Record<string, string | undefined> = {
  gogodgo: "/projects/gogodgo/logo.webp",
  agendax: "/projects/agendax/logo.webp",
  // The site's own tab icon, served by Next.js from src/app/icon.svg.
  "petitlang-fyi": "/icon.svg",
};
