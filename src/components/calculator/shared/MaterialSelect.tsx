import { ChevronDown } from "lucide-react";

interface MaterialOption {
    id: string;
    name: string;
    archived: boolean;
    disabled?: boolean;
}

interface MaterialSelectProps {
    id: string;
    label: string;
    value: string | null;
    materials: MaterialOption[];
    placeholder: string;
    onChange: (materialId: string | null) => void;
    labelClassName?: string;
    iconStrokeWidth?: number;
}

function MaterialSelect({
    id,
    label,
    value,
    materials,
    placeholder,
    onChange,
    labelClassName = "mb-1.5 block text-xs font-semibold text-accent",
    iconStrokeWidth,
}: MaterialSelectProps) {
    return (
        <div className="min-w-0">
            <label htmlFor={id} className={labelClassName}>
                {label}
            </label>

            <div className="relative">
                <select
                    id={id}
                    value={value ?? ""}
                    onChange={(event) =>
                        onChange(event.target.value || null)
                    }
                    className="min-h-11 w-full appearance-none rounded-xl border border-border bg-surface px-3 pr-10 text-sm text-foreground outline-none focus:border-accent focus:ring-1 focus:ring-accent"
                >
                    <option value="">{placeholder}</option>

                    {materials.map((material) => (
                        <option
                            key={material.id}
                            value={material.id}
                            disabled={material.disabled}
                        >
                            {material.name}
                            {material.archived ? " (arkiverad)" : ""}
                        </option>
                    ))}
                </select>

                <ChevronDown
                    size={16}
                    strokeWidth={iconStrokeWidth}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-accent"
                />
            </div>
        </div>
    );
}

export default MaterialSelect;