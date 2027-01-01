"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminApiError, adminJson } from "./adminClient";
import {
  type FieldSpec,
  type FormValues,
  fromFormValues,
  LANGUAGES,
  languageKey,
  RESOURCES,
  type ResourceName,
  toFormValues,
} from "./resources";

type Item = Record<string, unknown>;

const inputClass =
  "w-full rounded-md border border-rule bg-board px-2.5 py-1.5 text-sm text-ink focus:border-accent focus:outline-none";

function itemLabel(item: Item, key: string | undefined): string {
  const value = key ? item[key] : undefined;
  if (value && typeof value === "object") {
    return String((value as Record<string, unknown>).en ?? "");
  }
  return String(value ?? "");
}

/** Lists a resource's items and edits one at a time; the API's field errors show next to the fields. */
export function ResourceEditor({
  name,
  project,
}: {
  name: ResourceName;
  project?: string;
}) {
  const spec = RESOURCES[name];
  const base = spec.path.replace("{project}", project ?? "");
  const [items, setItems] = useState<Item[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [form, setForm] = useState<FormValues | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      if (spec.single) {
        setForm(toFormValues(name, await adminJson<Item>(base)));
      } else {
        setItems(await adminJson<Item[]>(base));
      }
    } catch (e) {
      setMessage((e as Error).message);
    }
  }, [base, name, spec.single]);

  useEffect(() => {
    load();
  }, [load]);

  const idOf = (item: Item) => String(item[spec.idKey ?? "id"]);

  const open = (item: Item | null) => {
    setSelected(item ? idOf(item) : "new");
    setForm(toFormValues(name, item ?? {}));
    setErrors({});
    setMessage(null);
  };

  const save = async () => {
    if (!form) return;
    const result = fromFormValues(name, form);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    const isNew = selected === "new";
    const path = spec.single || isNew ? base : `${base}/${selected}`;
    try {
      await adminJson(path, {
        method: spec.single || !isNew ? "PUT" : "POST",
        body: JSON.stringify(result.value),
      });
      const saved = result.value as Item;
      const before = items.find((i) => idOf(i) === selected);
      // Withdrawing a published item changes the site too.
      const hidden = [before ?? saved, saved].every((i) => spec.isDraft?.(i));
      setMessage(
        hidden
          ? "Saved as a draft. Visitors do not see it."
          : "Saved. The site rebuilds after a quiet minute.",
      );
      if (!spec.single) {
        await load();
        setSelected(idOf(saved));
      }
    } catch (e) {
      if (e instanceof AdminApiError && e.problem.errors?.length) {
        setErrors(
          Object.fromEntries(e.problem.errors.map((x) => [x.field, x.message])),
        );
      }
      setMessage((e as Error).message);
    }
  };

  const remove = async () => {
    if (!selected || selected === "new") return;
    try {
      await adminJson(`${base}/${selected}`, { method: "DELETE" });
      setSelected(null);
      setForm(null);
      setMessage("Deleted.");
      await load();
    } catch (e) {
      setMessage((e as Error).message);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
      {!spec.single && (
        <nav aria-label={`${spec.title} list`} className="space-y-1">
          <button
            type="button"
            onClick={() => open(null)}
            className="w-full rounded-md border border-dashed border-rule px-3 py-1.5 text-left text-sm hover:border-accent"
          >
            + New
          </button>
          {items.map((item) => {
            const id = idOf(item);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected === id}
                onClick={() => open(item)}
                className="w-full truncate rounded-md px-3 py-1.5 text-left text-sm hover:bg-accent/10 aria-pressed:bg-accent/15"
              >
                {/* First, so that a long title cut short does not hide it. */}
                {spec.isDraft?.(item) ? "Draft: " : ""}
                {itemLabel(item, spec.labelKey) || id}
              </button>
            );
          })}
        </nav>
      )}
      <div>
        {form ? (
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              save();
            }}
          >
            {spec.fields.map((field) => (
              <Field
                key={field.path}
                field={field}
                form={form}
                errors={errors}
                onChange={(key, value) => setForm({ ...form, [key]: value })}
              />
            ))}
            <div className="flex gap-3">
              <button
                type="submit"
                className="rounded-md bg-accent px-4 py-1.5 text-sm font-semibold text-paper"
              >
                Save
              </button>
              {!spec.single && selected !== "new" && (
                <button
                  type="button"
                  onClick={remove}
                  className="rounded-md border border-led-down/50 px-4 py-1.5 text-sm text-led-down"
                >
                  Delete
                </button>
              )}
            </div>
          </form>
        ) : (
          !spec.single && (
            <p className="text-muted">Choose an item, or create one.</p>
          )
        )}
        {message && (
          <p role="status" className="mt-4 text-sm text-muted">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

function Field({
  field,
  form,
  errors,
  onChange,
}: {
  field: FieldSpec;
  form: FormValues;
  errors: Record<string, string>;
  onChange: (key: string, value: string | boolean) => void;
}) {
  const id = (key: string) => `field-${key.replace(/\W/g, "-")}`;
  const error = (key: string) =>
    errors[key] ? (
      <p className="mt-1 text-sm text-led-down" id={`${id(key)}-error`}>
        {errors[key]}
      </p>
    ) : null;
  // A JSON field holds nested values: the API names the faulty one, e.g. "links[0].url".
  const nestedErrors = Object.entries(errors).filter(
    ([key]) =>
      field.kind === "json" &&
      key.startsWith(field.path) &&
      /^[.[]/.test(key.slice(field.path.length)),
  );

  if (field.kind === "i18n") {
    return (
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">{field.label}</legend>
        {LANGUAGES.map((lang) => {
          const key = languageKey(field.path, lang);
          const props = {
            id: id(key),
            value: String(form[key] ?? ""),
            "aria-invalid": Boolean(errors[key]),
            className: inputClass,
          };
          return (
            <div key={key} data-field={key}>
              <label htmlFor={id(key)} className="text-xs text-muted">
                {`${field.label} (${lang})`}
              </label>
              {field.multiline ? (
                <textarea
                  {...props}
                  rows={3}
                  onChange={(e) => onChange(key, e.target.value)}
                />
              ) : (
                <input
                  {...props}
                  onChange={(e) => onChange(key, e.target.value)}
                />
              )}
              {error(key)}
            </div>
          );
        })}
      </fieldset>
    );
  }

  const key = field.path;
  if (field.kind === "boolean") {
    return (
      <div data-field={key}>
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form[key] === true}
            onChange={(e) => onChange(key, e.target.checked)}
          />
          {field.label}
        </label>
        {error(key)}
      </div>
    );
  }

  const value = String(form[key] ?? "");
  return (
    <div data-field={key}>
      <label htmlFor={id(key)} className="text-sm font-semibold">
        {field.label}
      </label>
      {field.kind === "select" ? (
        <select
          id={id(key)}
          value={value}
          onChange={(e) => onChange(key, e.target.value)}
          className={inputClass}
        >
          {field.options?.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : field.kind === "json" || field.kind === "textarea" ? (
        <textarea
          id={id(key)}
          value={value}
          rows={field.kind === "json" ? 6 : 3}
          spellCheck={false}
          aria-invalid={Boolean(errors[key]) || nestedErrors.length > 0}
          onChange={(e) => onChange(key, e.target.value)}
          className={`${inputClass} font-mono text-xs`}
        />
      ) : (
        <input
          id={id(key)}
          value={value}
          inputMode={field.kind === "number" ? "numeric" : undefined}
          aria-invalid={Boolean(errors[key])}
          onChange={(e) => onChange(key, e.target.value)}
          className={inputClass}
        />
      )}
      {error(key)}
      {nestedErrors.map(([path, message]) => (
        <p key={path} className="mt-1 text-sm text-led-down">
          {`${path}: ${message}`}
        </p>
      ))}
    </div>
  );
}
