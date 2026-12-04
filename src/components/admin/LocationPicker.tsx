import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronsUpDown, MapPin, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  COLOMBO_AREAS,
  SRI_LANKA_DISTRICTS,
} from "@/lib/sri-lanka-locations";

interface LocationPickerProps {
  district: string;
  area: string;
  /** When true, user is editing a legacy/free-text location that didn't match a district. */
  rawMode: boolean;
  rawValue: string;
  onChange: (next: { district: string; area: string; rawMode: boolean; rawValue: string }) => void;
  error?: string;
}

const LocationPicker = ({
  district,
  area,
  rawMode,
  rawValue,
  onChange,
  error,
}: LocationPickerProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COLOMBO_AREAS;
    return COLOMBO_AREAS.filter((a) => a.toLowerCase().includes(q));
  }, [query]);

  if (rawMode) {
    return (
      <div className="space-y-2">
        <Label htmlFor="location-raw">Location *</Label>
        <Input
          id="location-raw"
          value={rawValue}
          onChange={(e) =>
            onChange({ district, area, rawMode: true, rawValue: e.target.value })
          }
          placeholder="e.g., Colombo 7"
          className={error ? "border-destructive" : ""}
        />
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Free-text location (couldn't auto-match a district).
          </p>
          <button
            type="button"
            onClick={() =>
              onChange({ district: "", area: "", rawMode: false, rawValue: "" })
            }
            className="text-xs font-medium text-accent hover:underline"
          >
            Switch to district picker
          </button>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label>Location *</Label>
      <div className="grid gap-3 sm:grid-cols-2">
        {/* District */}
        <div className="space-y-1.5">
          <Label htmlFor="district" className="text-xs text-muted-foreground font-normal">
            District
          </Label>
          <Select
            value={district || undefined}
            onValueChange={(value) =>
              onChange({ district: value, area, rawMode: false, rawValue: "" })
            }
          >
            <SelectTrigger
              id="district"
              className={cn(error && !district ? "border-destructive" : "")}
            >
              <SelectValue placeholder="Select district" />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {SRI_LANKA_DISTRICTS.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Area combobox */}
        <div className="space-y-1.5" ref={wrapRef}>
          <Label htmlFor="area" className="text-xs text-muted-foreground font-normal">
            Area / Suburb (optional)
          </Label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className={cn(
                "flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                !area && "text-muted-foreground"
              )}
            >
              <span className="truncate">{area || "Search or pick an area"}</span>
              <ChevronsUpDown className="h-4 w-4 opacity-50 shrink-0" />
            </button>

            {area && (
              <button
                type="button"
                onClick={() =>
                  onChange({ district, area: "", rawMode: false, rawValue: "" })
                }
                className="absolute right-9 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear area"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}

            {open && (
              <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover p-1 shadow-md">
                <div className="p-1">
                  <Input
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Type to search or enter custom..."
                    className="h-9"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const val = query.trim();
                        if (val) {
                          onChange({
                            district,
                            area: val,
                            rawMode: false,
                            rawValue: "",
                          });
                          setQuery("");
                          setOpen(false);
                        }
                      }
                      if (e.key === "Escape") setOpen(false);
                    }}
                  />
                </div>
                <div className="max-h-60 overflow-y-auto">
                  {query.trim() &&
                    !filtered.some(
                      (f) => f.toLowerCase() === query.trim().toLowerCase()
                    ) && (
                      <button
                        type="button"
                        onClick={() => {
                          onChange({
                            district,
                            area: query.trim(),
                            rawMode: false,
                            rawValue: "",
                          });
                          setQuery("");
                          setOpen(false);
                        }}
                        className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        Use "{query.trim()}"
                      </button>
                    )}
                  {filtered.length === 0 && !query.trim() ? (
                    <p className="px-2 py-3 text-center text-xs text-muted-foreground">
                      No matches
                    </p>
                  ) : (
                    filtered.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          onChange({
                            district,
                            area: opt,
                            rawMode: false,
                            rawValue: "",
                          });
                          setQuery("");
                          setOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-sm px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground"
                      >
                        <span>{opt}</span>
                        {opt === area && <Check className="h-3.5 w-3.5" />}
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Saved as <span className="font-medium">"{area ? `${area}, ` : ""}{district || "..."}"</span>
      </p>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
};

export default LocationPicker;
