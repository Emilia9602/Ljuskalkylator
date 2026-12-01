interface SegmentedControlOption<T extends string> {
    value: T;
    label: string;
}

interface SegmentedControlProps<T extends string> {
    value: T;
    onChange: (value: T) => void;
    options: SegmentedControlOption<T>[];
    ariaLabel: string;
}

function SegmentedControl<T extends string>({
    value,
    onChange,
    options,
    ariaLabel,
}: SegmentedControlProps<T>) {
    return (
        <div
            role="group"
            aria-label={ariaLabel}
            className="flex gap-1.5 rounded-xl border border-[#E6D3B4] bg-[#EFE4D2] p-1.5 lg:inline-flex lg:self-start"
        >
            {options.map((option) => {
                const isActive = value === option.value;

                return (
                    <button
                        key={option.value}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => onChange(option.value)}
                        className={`min-h-11 flex-1 rounded-[9px] border px-3.5 py-1.5 text-sm font-semibold leading-tight text-[#342D26] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6843] lg:flex-none ${isActive
                                ? "border-[#C8A97E] bg-[#D9BE95]"
                                : "border-[#EADBC2] bg-[#F8F4EC] hover:border-[#D9BE95] hover:bg-[#FAF7F2]"
                            }`}
                    >
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
}

export default SegmentedControl;