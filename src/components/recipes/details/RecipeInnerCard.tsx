import type { ReactNode } from "react"

type RecipeInnerCardProps = {
    children: ReactNode
    className?: string
}

function RecipeInnerCard({
    children,
    className = "",
}: RecipeInnerCardProps) {
    return (
        <div
            className={`rounded-2xl border border-border-soft bg-background p-4 ${className}`}
        >
            {children}
        </div>
    )
}

export default RecipeInnerCard