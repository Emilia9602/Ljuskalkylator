import { ChevronDown, ChevronUp } from "lucide-react"

type RecipeDetailsNavigationProps = {
    allOpen: boolean
    onToggleAll: () => void
    onNavigateToSection: (sectionId: string) => void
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
    onNavigateToSection,
}: RecipeDetailsNavigationProps) {
    function handleSectionClick(sectionId: string) {
        onNavigateToSection(sectionId)

        document.getElementById(sectionId)?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        })
    }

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
                className="grid grid-cols-2 gap-2 sm:grid-cols-3"
            >
                {sections.map((section, index) => (
                    <button
                        key={section.id}
                        type="button"
                        onClick={() => handleSectionClick(section.id)}
                        className="flex min-h-11 min-w-0 items-center gap-2 rounded-xl border border-border-soft bg-surface px-2.5 py-2 text-left text-[13px] font-semibold text-foreground transition-colors hover:border-accent-light hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-3"
                    >
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-icon-surface text-[11px] font-semibold text-accent">
                            {index + 1}
                        </span>

                        <span className="min-w-0 break-words">
                            {section.label}
                        </span>
                    </button>
                ))}
            </nav>
        </div>
    )
}

export default RecipeDetailsNavigation
