import FormField from "../../ui/FormField"

interface SizeFieldProps {
    label: string
    id: string
    value: string
    onChange: (value: string) => void
    unit?: string
    type?: "text" | "number"
    disabled?: boolean
    required?: boolean
    error?: string
}

function SizeField({
    label,
    id,
    value,
    onChange,
    unit,
    type = "text",
    disabled = false,
    required = false,
    error,
}: SizeFieldProps) {
    return (
        <FormField
            id={id}
            label={label}
            required={required}
        >
            <div className="flex flex-col gap-1.5">
                <div className="relative">
                    <input
                        id={id}
                        type={type}
                        inputMode={type === "number" ? "decimal" : undefined}
                        min={type === "number" ? 0 : undefined}
                        value={value}
                        disabled={disabled}
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? `${id}-error` : undefined}
                        onChange={(event) => onChange(event.target.value)}
                        className={`min-h-11 w-full appearance-none rounded-xl border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:ring-1 disabled:cursor-not-allowed disabled:opacity-60 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${error
                            ? "border-danger-border focus:border-danger focus:ring-danger"
                            : "border-border focus:border-accent focus:ring-accent"
                            }`}
                    />
                    {unit && (
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">
                            {unit}
                        </span>
                    )}
                </div>

                {error && (
                    <p
                        id={`${id}-error`}
                        role="alert"
                        className="text-xs font-semibold text-danger"
                    >
                        {error}
                    </p>
                )}
            </div>
        </FormField>
    )
}

export default SizeField