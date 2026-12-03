import { Link } from "react-router-dom"
import { ChevronRight, NotebookPen } from "lucide-react"
import StatusBadge from "../ui/StatusBadge"

const RECENT_RECIPES = [
    {
        name: "[Receptnamn]",
        date: "[datum]",
        sizes: "[antal]",
        status: "utkast" as const,
    },
    {
        name: "[Receptnamn]",
        date: "[datum]",
        sizes: "[antal]",
        status: "ejTestat" as const,
    },
    {
        name: "[Receptnamn]",
        date: "[datum]",
        sizes: "[antal]",
        status: "godkant" as const,
    },
    {
        name: "[Receptnamn]",
        date: "[datum]",
        sizes: "[antal]",
        status: "utkast" as const,
    },
]

function RecentRecipes() {
    const hasRecipes = RECENT_RECIPES.length > 0

    return (
        <section className="overflow-hidden rounded-[20px] border border-border bg-surface shadow-[0_1px_3px_rgba(52,45,38,0.06)] max-sm:rounded-[18px]">
            <div className="flex items-center justify-between gap-3 border-b border-border px-6 py-5 max-sm:px-4 max-sm:py-3.5">
                <h2 className="text-lg font-semibold text-foreground max-sm:text-base">
                    <span className="max-sm:hidden">
                        Senast skapade eller ändrade
                    </span>
                    <span className="sm:hidden">
                        Senaste recept
                    </span>
                </h2>

                {hasRecipes && (
                    <Link
                        to="/recipes"
                        className="group relative flex min-h-11 items-center text-sm font-semibold text-accent no-underline transition-colors duration-200 hover:text-accent-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent after:absolute after:bottom-[10px] after:left-0 after:h-[1.5px] after:w-0 after:rounded-full after:bg-accent-light after:transition-all after:duration-200 hover:after:w-full"
                    >
                        <span className="max-sm:hidden">
                            Visa alla recept
                        </span>
                        <span className="sm:hidden">
                            Visa alla
                        </span>
                    </Link>
                )}
            </div>

            {hasRecipes ? (
                <ul className="m-0 list-none p-0">
                    {RECENT_RECIPES.map((recipe, index) => (
                        <li
                            key={index}
                            className="border-b border-row-border last:border-b-0"
                        >
                            <Link
                                to="/recipes"
                                className="flex min-h-16 items-center gap-4 px-6 py-4 text-foreground no-underline transition-colors hover:bg-row-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent max-sm:min-h-[72px] max-sm:gap-3 max-sm:px-4 max-sm:py-3.5"
                            >
                                <div className="flex min-w-0 flex-1 flex-col gap-1 max-sm:gap-1.5">
                                    <span className="break-words text-[15px] font-semibold">
                                        {recipe.name}
                                    </span>

                                    <span className="hidden text-[13px] text-muted sm:block">
                                        Ändrat {recipe.date} · {recipe.sizes} ljusstorlekar
                                    </span>

                                    <div className="flex flex-wrap items-center gap-2 sm:hidden">
                                        <StatusBadge
                                            status={recipe.status}
                                            size="sm"
                                        />
                                        <span className="text-xs text-muted">
                                            Ändrat {recipe.date}
                                        </span>
                                    </div>
                                </div>

                                <span className="hidden sm:block">
                                    <StatusBadge status={recipe.status} />
                                </span>

                                <ChevronRight
                                    size={18}
                                    strokeWidth={1.8}
                                    className="shrink-0 text-accent"
                                    aria-hidden="true"
                                />
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="flex flex-col items-center gap-2.5 px-6 py-10 text-center max-sm:px-4 max-sm:py-8">
                    <span
                        className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-icon-surface text-accent"
                        aria-hidden="true"
                    >
                        <NotebookPen size={24} strokeWidth={1.7} />
                    </span>

                    <h3 className="mt-1 text-[17px] font-semibold text-foreground">
                        Inga recept än
                    </h3>

                    <p className="m-0 max-w-[380px] text-sm text-muted">
                        Här visas dina senast skapade eller ändrade recept.
                        Skapa ditt första recept i receptkalkylatorn – det
                        sparas automatiskt som utkast.
                    </p>

                    <Link
                        to="/calculator"
                        className="mt-1.5 inline-flex min-h-11 items-center justify-center rounded-xl border border-accent-light bg-surface px-4 text-sm font-semibold text-accent no-underline transition-colors hover:bg-status-draft-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        Skapa nytt recept
                    </Link>
                </div>
            )}
        </section>
    )
}

export default RecentRecipes