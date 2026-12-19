import type { ReactNode } from "react"
import { Link, type To } from "react-router-dom"

interface LinkButtonProps {
    to: To
    children: ReactNode
    variant?: "primary" | "secondary"
    className?: string
}

function LinkButton({
    to,
    children,
    variant = "secondary",
    className = "",
}: LinkButtonProps) {
    const variantClassName =
        variant === "primary"
            ? "border-accent bg-accent text-surface hover:bg-accent-hover"
            : "border-accent-light bg-surface text-accent hover:bg-status-draft-bg"

    return (
        <Link
            to={to}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${variantClassName} ${className}`}
        >
            {children}
        </Link>
    )
}

export default LinkButton