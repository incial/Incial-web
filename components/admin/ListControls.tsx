"use client";

import type { ReactNode } from "react";
import { Button } from "@heroui/react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";

/** The pieces the admin's list editors share: an entry card, its move and delete buttons, and Add. */

/** A short unique id for a new entry. */
export function newId(): string {
  return `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
}

/** The list with one entry moved up (by -1) or down (by 1). */
export function move<T>(items: T[], index: number, by: number): T[] {
  const next = [...items];
  const [item] = next.splice(index, 1);
  next.splice(index + by, 0, item);
  return next;
}

/** Move up / move down / delete, under each entry. */
export function EntryActions({ index, count, onMove, onRemove }: { index: number; count: number; onMove: (by: number) => void; onRemove: () => void }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex gap-2">
        <Button isIconOnly size="sm" variant="secondary" aria-label="Move up" isDisabled={index === 0} onPress={() => onMove(-1)}>
          <ArrowUp size={14} />
        </Button>
        <Button isIconOnly size="sm" variant="secondary" aria-label="Move down" isDisabled={index === count - 1} onPress={() => onMove(1)}>
          <ArrowDown size={14} />
        </Button>
      </div>
      <Button size="sm" variant="danger-soft" onPress={onRemove}>
        <Trash2 size={13} />
        Delete
      </Button>
    </div>
  );
}

export function AddButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Button size="sm" variant="secondary" onPress={onPress}>
      <Plus size={14} />
      {label}
    </Button>
  );
}

export function Entry({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-3 rounded-2xl border border-separator p-4">{children}</div>;
}
