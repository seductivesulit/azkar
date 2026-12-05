"use client";

import { useActionState } from "react";
import { Alert, Button, Input, Label, Select, Textarea } from "@/components/ui/primitives";
import {
  createResourceAction,
  updateResourceAction,
  type CreateResourceState,
} from "@/app/(app)/actions";
import type { ResourceDefinition } from "@/config/resources";

const INITIAL_STATE: CreateResourceState = { error: null };

export interface ResourceFormProps {
  resource: ResourceDefinition;
  returnPath: string;
  mode?: "create" | "edit";
  recordId?: string;
  initialValues?: Record<string, unknown>;
  hiddenFields?: Record<string, string>;
  submitLabel?: string;
}

function initialValue(field: { name: string; type: string }, values?: Record<string, unknown>): string {
  const raw = values?.[field.name];
  if (raw === null || raw === undefined) return "";
  if (field.type === "boolean") return raw === true || raw === "true" ? "true" : "false";
  if (raw instanceof Date) return raw.toISOString().slice(0, 10);
  return String(raw);
}

export function ResourceForm({
  resource,
  returnPath,
  mode = "create",
  recordId,
  initialValues,
  hiddenFields,
  submitLabel,
}: ResourceFormProps) {
  const [createState, createAction, createPending] = useActionState(
    createResourceAction,
    INITIAL_STATE
  );
  const [updateState, updateAction, updatePending] = useActionState(
    updateResourceAction,
    INITIAL_STATE
  );

  const isEdit = mode === "edit";
  const state = isEdit ? updateState : createState;
  const pending = isEdit ? updatePending : createPending;
  const action = isEdit ? updateAction : createAction;

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="resourceKey" value={resource.key} />
      <input type="hidden" name="returnPath" value={returnPath} />
      {isEdit ? <input type="hidden" name="recordId" value={recordId ?? ""} /> : null}
      {Object.entries(hiddenFields ?? {}).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}

      {state.error ? <Alert tone="danger">{state.error}</Alert> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        {resource.fields.map((field) => {
          const value = initialValue(field, initialValues);
          return (
            <div
              key={field.name}
              className={field.type === "textarea" ? "sm:col-span-2" : undefined}
            >
              <Label htmlFor={field.name}>
                {field.label}
                {field.required ? <span className="text-tq-bad"> *</span> : null}
              </Label>
              <div className="mt-1.5">
                {field.type === "textarea" ? (
                  <Textarea id={field.name} name={field.name} rows={4} defaultValue={value} />
                ) : field.type === "select" ? (
                  <Select id={field.name} name={field.name} defaultValue={value}>
                    <option value="">Select…</option>
                    {field.options?.map((option) => (
                      <option key={option} value={option}>
                        {option.replaceAll("_", " ")}
                      </option>
                    ))}
                  </Select>
                ) : field.type === "date" ? (
                  <Input id={field.name} name={field.name} type="date" defaultValue={value} />
                ) : field.type === "number" ? (
                  <Input
                    id={field.name}
                    name={field.name}
                    type="number"
                    step="any"
                    defaultValue={value}
                  />
                ) : field.type === "boolean" ? (
                  <Select id={field.name} name={field.name} defaultValue={value || "false"}>
                    <option value="false">No</option>
                    <option value="true">Yes</option>
                  </Select>
                ) : (
                  <Input id={field.name} name={field.name} type="text" defaultValue={value} />
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <Button type="submit" disabled={pending}>
          {pending
            ? "Saving…"
            : submitLabel ?? (isEdit
                ? `Save ${resource.singular}`
                : `Create ${resource.singular}`)}
        </Button>
      </div>
    </form>
  );
}
