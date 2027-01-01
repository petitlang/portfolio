"use client";

import { useEffect, useState } from "react";
import { AssetUpload } from "./AssetUpload";
import {
  adminFetch,
  adminJson,
  forgetCsrfToken,
  onSessionEnded,
} from "./adminClient";
import { LayoutEditor } from "./LayoutEditor";
import { firstSetup, registerPasskey, signIn } from "./passkey";
import { ResourceEditor } from "./ResourceEditor";
import { RESOURCES, type ResourceName } from "./resources";

type Tab = ResourceName | "layout" | "assets";

const TABS: { tab: Tab; label: string }[] = [
  ...(Object.keys(RESOURCES) as ResourceName[]).map((name) => ({
    tab: name,
    label: RESOURCES[name].title,
  })),
  { tab: "layout", label: "Layout" },
  { tab: "assets", label: "Files" },
];

/** Whether a tab edits something that belongs to one project, chosen first. */
const isPerProject = (tab: Tab) =>
  tab !== "layout" &&
  tab !== "assets" &&
  RESOURCES[tab].path.includes("{project}");

/** The private admin page: passkey sign-in, then an editor per kind of content. */
export function AdminApp() {
  const [state, setState] = useState<"loading" | "signed-out" | "signed-in">(
    "loading",
  );

  useEffect(() => {
    adminJson("/api/v1/admin/me").then(
      () => setState("signed-in"),
      () => setState("signed-out"),
    );
  }, []);

  // A session that ends while the page is open (it timed out) shows the sign-in again.
  useEffect(() => onSessionEnded(() => setState("signed-out")), []);

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-2xl font-semibold">Admin</h1>
      {state === "loading" && <p className="mt-4 text-muted">Loading…</p>}
      {state === "signed-out" && (
        <SignIn onSignedIn={() => setState("signed-in")} />
      )}
      {state === "signed-in" && (
        <Dashboard onSignedOut={() => setState("signed-out")} />
      )}
    </main>
  );
}

function SignIn({ onSignedIn }: { onSignedIn: () => void }) {
  const [message, setMessage] = useState<string | null>(null);
  const [token, setToken] = useState("");
  const [label, setLabel] = useState("This device");

  const attempt = (action: () => Promise<void>) => async () => {
    setMessage(null);
    try {
      await action();
      onSignedIn();
    } catch (e) {
      setMessage((e as Error).message);
    }
  };

  return (
    <div className="mt-6 max-w-md space-y-6">
      <button
        type="button"
        onClick={attempt(signIn)}
        className="rounded-md bg-accent px-4 py-2 font-semibold text-paper"
      >
        Sign in with a passkey
      </button>
      <details className="rounded-md border border-rule p-4">
        <summary className="cursor-pointer text-sm">
          First visit: register a passkey
        </summary>
        <div className="mt-4 space-y-3">
          <label className="block text-sm">
            Setup token
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="mt-1 w-full rounded-md border border-rule bg-board px-2.5 py-1.5"
            />
          </label>
          <label className="block text-sm">
            Passkey name
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="mt-1 w-full rounded-md border border-rule bg-board px-2.5 py-1.5"
            />
          </label>
          <button
            type="button"
            onClick={attempt(() => firstSetup(token, label))}
            className="rounded-md border border-accent px-4 py-1.5 text-sm"
          >
            Set up and register a passkey
          </button>
        </div>
      </details>
      {message && (
        <p role="status" className="text-sm text-led-down">
          {message}
        </p>
      )}
    </div>
  );
}

function Dashboard({ onSignedOut }: { onSignedOut: () => void }) {
  const [tab, setTab] = useState<Tab>("profile");
  const [project, setProject] = useState<string>("");
  const [projects, setProjects] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isPerProject(tab) && projects.length === 0) {
      adminJson<{ slug: string }[]>("/api/v1/admin/projects").then((list) => {
        setProjects(list.map((p) => p.slug));
        setProject((current) => current || list[0]?.slug || "");
      });
    }
  }, [tab, projects.length]);

  const addPasskey = async () => {
    try {
      await registerPasskey(
        window.prompt("Name for this passkey", "Another device") ?? "Passkey",
      );
      setMessage("Passkey added.");
    } catch (e) {
      setMessage((e as Error).message);
    }
  };

  const signOut = async () => {
    await adminFetch("/logout", { method: "POST" });
    forgetCsrfToken();
    onSignedOut();
  };

  return (
    <div className="mt-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Content" className="flex flex-wrap gap-1.5">
          {TABS.map(({ tab: t, label }) => (
            <button
              key={t}
              type="button"
              aria-pressed={tab === t}
              onClick={() => setTab(t)}
              className="chip cursor-pointer aria-pressed:border-accent aria-pressed:bg-accent/15"
            >
              {label}
            </button>
          ))}
        </nav>
        <div className="flex gap-2 text-sm">
          <button
            type="button"
            onClick={addPasskey}
            className="rounded-md border border-rule px-3 py-1"
          >
            Add a passkey
          </button>
          <button
            type="button"
            onClick={signOut}
            className="rounded-md border border-rule px-3 py-1"
          >
            Sign out
          </button>
        </div>
      </div>
      {message && (
        <p role="status" className="text-sm text-muted">
          {message}
        </p>
      )}
      {tab === "layout" && <LayoutEditor />}
      {tab === "assets" && <AssetUpload />}
      {isPerProject(tab) && (
        <label className="block text-sm">
          Project
          <select
            value={project}
            onChange={(e) => setProject(e.target.value)}
            className="ml-2 rounded-md border border-rule bg-board px-2 py-1"
          >
            {projects.map((slug) => (
              <option key={slug} value={slug}>
                {slug}
              </option>
            ))}
          </select>
        </label>
      )}
      {tab !== "layout" &&
        tab !== "assets" &&
        (!isPerProject(tab) || project) && (
          <ResourceEditor
            key={`${tab}-${project}`}
            name={tab}
            project={project}
          />
        )}
    </div>
  );
}
