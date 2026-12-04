import { useMemo, useState } from "react";
import { Check, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { PREDEFINED_AMENITIES } from "@/lib/amenities";

interface AmenitiesPickerProps {
  enabled: boolean;
  selected: string[];
  onEnabledChange: (enabled: boolean) => void;
  onChange: (next: string[]) => void;
}

const AmenitiesPicker = ({
  enabled,
  selected,
  onEnabledChange,
  onChange,
}: AmenitiesPickerProps) => {
  const [query, setQuery] = useState("");

  const allOptions = useMemo(() => {
    // Merge predefined + any custom legacy values already saved.
    const set = new Set<string>(PREDEFINED_AMENITIES);
    selected.forEach((s) => set.add(s));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [selected]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allOptions;
    return allOptions.filter((o) => o.toLowerCase().includes(q));
  }, [allOptions, query]);

  const toggle = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((s) => s !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-lg border bg-card/40 p-3">
        <div>
          <Label htmlFor="has_amenities" className="text-sm font-medium">
            This property has amenities
          </Label>
          <p className="text-xs text-muted-foreground">
            Toggle on to attach community / building amenities.
          </p>
        </div>
        <Switch
          id="has_amenities"
          checked={enabled}
          onCheckedChange={(c) => {
            onEnabledChange(c);
            if (!c) onChange([]);
          }}
        />
      </div>

      {enabled && (
        <div className="space-y-3 rounded-lg border border-dashed p-3">
          <div className="flex items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search amenities..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <span className="shrink-0 text-xs text-muted-foreground">
              {selected.length} selected
            </span>
          </div>

          <div className="flex flex-wrap gap-2 max-h-64 overflow-y-auto pr-1">
            {filtered.map((opt) => {
              const isOn = selected.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => toggle(opt)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    isOn
                      ? "border-accent bg-accent text-accent-foreground shadow-sm"
                      : "border-border bg-background hover:border-accent/40 hover:bg-accent/5"
                  )}
                >
                  {isOn && <Check className="h-3 w-3" />}
                  {opt}
                </button>
              );
            })}
            {filtered.length === 0 && (
              <p className="w-full text-center text-xs text-muted-foreground py-4">
                No amenities match "{query}"
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AmenitiesPicker;
