"use client";

import { useState } from "react";
import { Button, Label, ListBox, Select } from "@heroui/react";
import { MapPin, X } from "lucide-react";
import type { MapLocation } from "@/lib/dataLoader";
import { LOCATION_PRESETS } from "@/lib/clientLocations";
import LocationMapPicker from "@/components/admin/LocationMapPicker";
import { newId } from "@/components/admin/ListControls";
import { Panel, SaveButton } from "@/components/admin/ui";

const PICK_PROMPT = "__pick__";

interface MapLocationsProps {
  locations: MapLocation[];
  onChange: (locations: MapLocation[]) => void;
  onSave: () => void;
  saving: boolean;
}

/**
 * The pins on the Global Presence world map: places only (no client attached). Click the map to drop
 * a pin there, or add a city from the list; rename or remove each one below.
 */
export default function MapLocations({ locations, onChange, onSave, saving }: MapLocationsProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = locations.find((location) => location.id === selectedId);

  function add(place: Omit<MapLocation, "id">) {
    const location = { id: newId(), ...place };
    onChange([...locations, location]);
    setSelectedId(location.id);
  }

  function rename(id: string, label: string) {
    onChange(locations.map((location) => (location.id === id ? { ...location, label } : location)));
  }

  function remove(id: string) {
    onChange(locations.filter((location) => location.id !== id));
    if (selectedId === id) setSelectedId(null);
  }

  return (
    <Panel
      title="Locations on the world map"
      description="The map in the Global Presence section. Click the map to pin a place, or pick a city. Each pin draws a line from Kerala."
      actions={<SaveButton saving={saving} onPress={onSave} label="Save locations" />}
    >
      <div className="grid items-start gap-6 @4xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-2">
          <LocationMapPicker
            locations={locations}
            selected={selected}
            onPick={(place) => add({ label: "Pinned location", lat: place.lat, lng: place.lng })}
          />
          <p className="text-xs text-muted">Click anywhere on the map to add a pin there.</p>
        </div>

        <div className="flex flex-col gap-4">
          <Select
            selectedKey={PICK_PROMPT}
            onSelectionChange={(key) => {
              const preset = LOCATION_PRESETS.find((item) => item.label === String(key));
              if (preset) add({ label: preset.label, lat: preset.lat, lng: preset.lng });
            }}
            className="w-full"
          >
            <Label>Add a city</Label>
            <Select.Trigger>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                <ListBox.Item id={PICK_PROMPT} textValue="Choose a city">
                  Choose a city…
                </ListBox.Item>
                {LOCATION_PRESETS.map((preset) => (
                  <ListBox.Item key={preset.label} id={preset.label} textValue={preset.label}>
                    {preset.label}
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>

          <div>
            <p className="mb-2 text-sm font-medium text-foreground">Pinned ({locations.length})</p>
            {locations.length === 0 ? (
              <p className="text-sm italic text-muted">No pins yet: the map shows only Kerala.</p>
            ) : (
              <ul className="flex max-h-72 flex-col gap-1 overflow-y-auto pr-1">
                {locations.map((location) => (
                  <li
                    key={location.id}
                    className={`flex items-center gap-2 rounded-xl px-2 py-1.5 ${location.id === selectedId ? "bg-accent/10" : "hover:bg-default"}`}
                  >
                    <button type="button" onClick={() => setSelectedId(location.id)} aria-label={`Show ${location.label} on the map`} className="shrink-0 text-accent">
                      <MapPin size={14} />
                    </button>
                    <input
                      value={location.label}
                      onChange={(event) => rename(location.id, event.target.value)}
                      onFocus={() => setSelectedId(location.id)}
                      aria-label="Place name"
                      className="min-w-0 flex-1 rounded-lg bg-transparent px-1.5 py-1 text-sm text-foreground outline-none focus-visible:bg-default focus-visible:ring-2 focus-visible:ring-accent"
                    />
                    <span className="shrink-0 text-[11px] tabular-nums text-muted">
                      {location.lat.toFixed(1)}, {location.lng.toFixed(1)}
                    </span>
                    <Button isIconOnly size="sm" variant="ghost" aria-label={`Remove ${location.label} from the map`} onPress={() => remove(location.id)}>
                      <X size={13} />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </Panel>
  );
}
