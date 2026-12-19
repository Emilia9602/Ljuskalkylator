import type { ReactNode, ButtonHTMLAttributes } from "react"

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    children: ReactNode
    variant?: "primary" | "secondary" | "destructive"
    className?: string
}

function Button({
    children,
    variant = "primary",
    className = "",
    type = "button",
    ...props
}: ButtonProps) {
    const variants = {
        primary:
            "border border-accent bg-accent text-surface hover:bg-accent-hover hover:text-surface",
        secondary:
            "border border-accent-light bg-surface text-accent hover:bg-background",
        destructive:
            "border border-danger-border bg-danger-bg text-danger hover:bg-danger-border",
    }

    return (
        <button
            type={type}
            className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 py-2 text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
            {...props}
        >
            {children}
        </button>
    )
}

export default Button