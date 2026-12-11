
type StatusBadgeProps = {
    status:
    | "utkast"
    | "ejTestat"
    | "godkant"
    | "draft"
    | "untested"
    | "approved"
    size?: "sm" | "md"
}

const STATUS_STYLES = {
    utkast: {
        label: "Utkast",
        style: "border border-dashed border-accent-light bg-status-draft-bg text-muted",
        dot: "border-[1.5px] border-muted bg-transparent",
    },
    ejTestat: {
        label: "Ej testat",
        style: "bg-status-pending-bg text-status-pending-text",
        dot: "bg-status-pending-text",
    },
    godkant: {
        label: "Godkänt",
        style: "bg-success-bg text-success",
        dot: "bg-success",
    },
}

const SIZES = {
    sm: "gap-[5px] px-2 py-[3px] text-[11px]",
    md: "gap-1.5 px-2.5 py-1 text-xs",
}

function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
    const statusMap = {
        draft: "utkast",
        untested: "ejTestat",
        approved: "godkant",
        utkast: "utkast",
        ejTestat: "ejTestat",
        godkant: "godkant",
    } as const

    const normalizedStatus = statusMap[status] ?? "utkast"
    const config = STATUS_STYLES[normalizedStatus]

    return (
        <span
            className={`inline-flex items-center whitespace-nowrap rounded-full font-semibold ${SIZES[size]} ${config.style}`}
        >
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${config.dot}`} />
            {config.label}
        </span>
    )
}

export default StatusBadge
