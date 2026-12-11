import { ChevronDown, ChevronUp } from "lucide-react"

type RecipeDetailsNavigationProps = {
    allOpen: boolean
    onToggleAll: () => void
}

const sections = [
    { id: "recipe-info", label: "Receptinfo" },
    { id: "recipe-sizes", label: "Storlekar" },
    { id: "recipe-parts", label: "Delar & ingredienser" },
    { id: "recipe-costs", label: "Kostnader" },
    { id: "recipe-pricing", label: "Försäljningspris" },
]

function RecipeDetailsNavigation({
    allOpen,
    onToggleAll,
}: RecipeDetailsNavigationProps) {
    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
                <p className="text-[13px] font-semibold text-foreground">
                    På den här sidan
                </p>

                <button
                    type="button"
                    onClick={onToggleAll}
                    className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-accent-light bg-transparent px-3.5 text-[13px] font-semibold text-accent transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                    {allOpen ? (
                        <>
                            <ChevronUp size={16} aria-hidden="true" />
                            Fäll ihop alla
                        </>
                    ) : (
                        <>
                            <ChevronDown size={16} aria-hidden="true" />
                            Visa alla
                        </>
                    )}
                </button>
            </div>

            <nav
                aria-label="Receptets avsnitt"
                className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2"
            >
                {sections.map((section, index) => (
                    <a
                        key={section.id}
                        href={`#${section.id}`}
                        className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-border-soft bg-[#F8F4EC] px-3.5 py-2 text-[13px] font-semibold text-foreground transition-colors hover:border-accent-light hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        <span className="flex size-5 items-center justify-center rounded-full bg-icon-surface text-[11px] font-semibold text-accent">
                            {index + 1}
                        </span>

                        {section.label}
                    </a>
                ))}
            </nav>
        </div>
    )
}

export default RecipeDetailsNavigation