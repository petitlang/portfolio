"use client";

import { useState } from "react";
import type { components } from "@/lib/api/schema";
import { adminJson } from "./adminClient";

type UploadedAsset = components["schemas"]["UploadedAsset"];

/** Uploads an image or a PDF to R2 and shows the URL to paste into content. */
export function AssetUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [asset, setAsset] = useState<UploadedAsset | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const upload = async () => {
    if (!file) return;
    const body = new FormData();
    body.append("file", file);
    try {
      setAsset(
        await adminJson<UploadedAsset>("/api/v1/admin/assets", {
          method: "POST",
          body,
        }),
      );
      setMessage(null);
    } catch (e) {
      setMessage((e as Error).message);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">PNG, JPEG, WebP or PDF, up to 5 MB.</p>
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="file"
          aria-label="File to upload"
          accept="image/png,image/jpeg,image/webp,application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        <button
          type="button"
          onClick={upload}
          disabled={!file}
          className="rounded-md bg-accent px-4 py-1.5 text-sm font-semibold text-paper disabled:opacity-50"
        >
          Upload
        </button>
      </div>
      {asset && (
        <p className="flex flex-wrap items-center gap-3 text-sm">
          <code className="break-all">{asset.url}</code>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(asset.url)}
            className="rounded-md border border-rule px-3 py-1"
          >
            Copy URL
          </button>
        </p>
      )}
      {message && (
        <p role="status" className="text-sm text-led-down">
          {message}
        </p>
      )}
    </div>
  );
}
