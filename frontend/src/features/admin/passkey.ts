import { adminFetch, adminJson, forgetCsrfToken } from "./adminClient";

/** The JSON helpers of WebAuthn Level 3, declared here so any DOM typings work. */
type JsonCredentials = {
  parseRequestOptionsFromJSON(
    options: unknown,
  ): PublicKeyCredentialRequestOptions;
  parseCreationOptionsFromJSON(
    options: unknown,
  ): PublicKeyCredentialCreationOptions;
};
type JsonCredential = Credential & { toJSON(): unknown };

const credentials = () => PublicKeyCredential as unknown as JsonCredentials;

/** Spring Security's passkey sign-in: options, the browser's prompt, then the signed answer. */
export async function signIn(): Promise<void> {
  const options = await adminJson<unknown>("/webauthn/authenticate/options", {
    method: "POST",
  });
  const credential = (await navigator.credentials.get({
    publicKey: credentials().parseRequestOptionsFromJSON(options),
  })) as JsonCredential | null;
  if (!credential) throw new Error("No passkey was chosen.");
  await adminJson("/login/webauthn", {
    method: "POST",
    body: JSON.stringify(credential.toJSON()),
  });
  forgetCsrfToken();
}

/** Adds a passkey to the signed-in admin, e.g. a phone next to a laptop. */
export async function registerPasskey(label: string): Promise<void> {
  const options = await adminJson<unknown>("/webauthn/register/options", {
    method: "POST",
  });
  const credential = (await navigator.credentials.create({
    publicKey: credentials().parseCreationOptionsFromJSON(options),
  })) as JsonCredential | null;
  if (!credential) throw new Error("No passkey was created.");
  await adminJson("/webauthn/register", {
    method: "POST",
    body: JSON.stringify({
      publicKey: { credential: credential.toJSON(), label },
    }),
  });
}

/** First visit only: the one-time setup token opens a session to register the first passkey. */
export async function firstSetup(token: string, label: string): Promise<void> {
  const response = await adminFetch("/api/v1/admin/setup", {
    method: "POST",
    headers: { "X-Setup-Token": token },
  });
  if (response.status !== 204) {
    const problem = await response.json().catch(() => ({}));
    throw new Error(
      problem.detail ?? `Setup refused (HTTP ${response.status}).`,
    );
  }
  forgetCsrfToken();
  await registerPasskey(label);
}
