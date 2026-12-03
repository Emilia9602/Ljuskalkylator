import { ChevronDown } from "lucide-react"

interface CandleSizeSelectorProps {
    sizes: { id: string; name: string }[]
    selectedSizeId: string
    onSelect: (sizeId: string) => void
    selectId: string
    activeBorderClassName: string
    selectBorderClassName: string
}

function CandleSizeSelector({
    sizes,
    selectedSizeId,
    onSelect,
    selectId,
    activeBorderClassName,
    selectBorderClassName,
}: CandleSizeSelectorProps) {
    return (
        <div className="flex flex-col gap-2">
            <label
                htmlFor={selectId}
                className="text-xs font-semibold uppercase tracking-wide text-accent"
            >
                Ljusstorlek
            </label>

            {sizes.length > 3 ? (
                <>
                    <div className="hidden flex-wrap gap-2 lg:flex">
                        {sizes.map((size) => (
                            <button
                                key={size.id}
                                type="button"
                                onClick={() => onSelect(size.id)}
                                aria-pressed={selectedSizeId === size.id}
                                className={`min-h-11 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${selectedSizeId === size.id
                                        ? `${activeBorderClassName} bg-accent-light text-foreground`
                                        : "border-border bg-surface text-muted hover:bg-icon-default-bg"
                                    }`}
                            >
                                {size.name}
                            </button>
                        ))}
                    </div>

                    <div className="relative lg:hidden">
                        <select
                            id={selectId}
                            value={selectedSizeId}
                            onChange={(event) => onSelect(event.target.value)}
                            className={`min-h-11 w-full appearance-none rounded-xl border ${selectBorderClassName} bg-surface px-4 py-2 pr-10 text-sm text-foreground outline-none focus:border-accent`}
                        >
                            {sizes.map((size) => (
                                <option key={size.id} value={size.id}>
                                    {size.name}
                                </option>
                            ))}
                        </select>

                        <span className="pointer-events-none absolute right-3 top-0 flex h-11 items-center text-accent">
                            <ChevronDown size={16} strokeWidth={1.8} />
                        </span>
                    </div>
                </>
            ) : (
                <div className="flex flex-wrap gap-2">
                    {sizes.map((size) => (
                        <button
                            key={size.id}
                            type="button"
                            onClick={() => onSelect(size.id)}
                            aria-pressed={selectedSizeId === size.id}
                            className={`min-h-11 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${selectedSizeId === size.id
                                    ? `${activeBorderClassName} bg-accent-light text-foreground`
                                    : "border-border bg-surface text-muted hover:bg-icon-default-bg"
                                }`}
                        >
                            {size.name}
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}

export default CandleSizeSelector