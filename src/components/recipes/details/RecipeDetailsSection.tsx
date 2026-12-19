import { ChevronDown } from "lucide-react"
import type { RecipeDetailsSectionProps } from "../../../types/recipe-details.types"

function RecipeDetailsSection({
    id,
    number,
    title,
    summary,
    children,
    isOpen,
    onToggle,
}: RecipeDetailsSectionProps) {
    const contentId = `b_${id}`

    return (
        <section
            id={id}
            className="flex scroll-mt-4 flex-col gap-[18px] rounded-[20px] border border-border bg-surface p-[18px] shadow-[0_1px_3px_rgba(52,45,38,0.06)] lg:p-6"
        >
            <h2 className="m-0">
                <button
                    type="button"
                    onClick={onToggle}
                    aria-expanded={isOpen}
                    aria-controls={contentId}
                    className="flex min-h-[52px] w-full items-center gap-3 border-0 bg-transparent p-0 text-left text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-icon-surface text-[13px] font-bold text-accent">
                        {number}
                    </span>

                    <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                        <span className="text-[19px] font-semibold leading-tight">
                            {title}
                        </span>

                        <span className="text-[13px] font-normal leading-snug text-muted">
                            {summary}
                        </span>
                    </span>

                    <ChevronDown
                        size={20}
                        strokeWidth={1.8}
                        aria-hidden="true"
                        className={`shrink-0 text-accent transition-transform duration-200 ${isOpen ? "rotate-180" : ""
                            }`}
                    />
                </button>
            </h2>

            {isOpen && (
                <div
                    id={contentId}
                    className="flex flex-col gap-[18px]"
                >
                    {children}
                </div>
            )}
        </section>
    )
}

export default RecipeDetailsSection