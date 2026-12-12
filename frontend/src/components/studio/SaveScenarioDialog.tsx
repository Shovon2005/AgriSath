'use client';

import { useState } from 'react';
import { Button, Dialog, Field } from '@/components/ui';

const INPUT = 'h-10 w-full rounded-control border border-line bg-sunken/60 px-3 text-sm outline-none focus:border-leaf focus:shadow-focus';

/** Lowercase letters, digits, `_` and `-`, as the API requires. */
export function scenarioKey(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function SaveScenarioDialog({
  open,
  saving,
  error,
  onClose,
  onSave,
}: {
  open: boolean;
  saving: boolean;
  error?: string;
  onClose: () => void;
  onSave: (title: string, category: string) => void;
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const key = scenarioKey(title);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Save as scenario"
      description="Stores the current form values so you can reload them later."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={saving} disabled={!key} onClick={() => onSave(title.trim(), category.trim())}>
            Save scenario
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Name" error={error}>
          {({ id, describedBy, invalid }) => (
            <input id={id} aria-describedby={describedBy} aria-invalid={invalid} value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT} maxLength={60} />
          )}
        </Field>
        <Field label="Category" hint="Optional. Defaults to Custom.">
          {({ id, describedBy }) => <input id={id} aria-describedby={describedBy} value={category} onChange={(e) => setCategory(e.target.value)} className={INPUT} maxLength={40} />}
        </Field>
      </div>
    </Dialog>
  );
}
