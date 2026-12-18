type StatTone = "default" | "muted" | "danger"

type StatBoxProps = {
    label: string
    value: string
    tone?: StatTone
}

const toneStyles: Record<StatTone, string> = {
    default: "text-foreground",
    muted: "text-muted",
    danger: "text-danger",
}

function StatBox({
    label,
    value,
    tone = "default",
}: StatBoxProps) {
    const hasQualifier = /^(Minst|Högst)\s/i.test(value)

    const valueLength = value.length

    const valueSize =
        valueLength > 13
            ? "text-sm sm:text-base"
            : valueLength > 9
                ? "text-base sm:text-lg"
                : hasQualifier
                    ? "text-base sm:text-lg"
                    : "text-lg sm:text-[22px]"

    return (
        <div className="flex min-w-0 flex-col gap-1.5 rounded-2xl border border-border bg-surface px-2.5 py-3 sm:px-4 sm:py-3.5">
            <p className="m-0 break-words text-center text-[10px] font-semibold uppercase tracking-[0.06em] text-accent sm:text-xs sm:tracking-[0.08em] lg:text-left lg:text-xs lg:tracking-[0.08em]">
                {label}
            </p>

            <p
                className={`m-0 whitespace-nowrap text-center font-bold leading-tight tabular-nums ${valueSize} lg:text-left ${toneStyles[tone]}`}
            >
                {value}
            </p>
        </div>
    )
}

export default StatBox
