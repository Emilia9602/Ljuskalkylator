import { Link } from "react-router-dom"
import { ChevronRight, NotebookPen } from "lucide-react"
import StatusBadge from "../ui/StatusBadge"
import LinkButton from "../ui/LinkButton"
import useRecipes from "../../hooks/recipes/useRecipes"

function RecentRecipes() {
    const { data: recipes = [], isLoading, isError } = useRecipes()

    const recentRecipes = recipes
        .filter((recipe) => !recipe.is_archived)
        .slice(0, 4)

    const hasRecipes = recentRecipes.length > 0

    function formatDate(date: string) {
        return new Date(date).toLocaleDateString("sv-SE")
    }

    return (
        <section className="overflow-hidden rounded-[20px] border border-border bg-surface shadow-[0_1px_3px_rgba(52,45,38,0.06)] max-sm:rounded-[18px]">
            <div className="flex items-center justify-between gap-3 border-b border-border px-6 py-5 max-sm:px-4 max-sm:py-3.5">
                <h2 className="text-[17px] font-semibold leading-[1.3] text-foreground">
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

            {isLoading ? (
                <div className="px-6 py-10 text-center text-sm text-muted">
                    Laddar recept...
                </div>
            ) : isError ? (
                <div className="px-6 py-10 text-center text-sm text-muted">
                    Det gick inte att hämta recepten.
                </div>
            ) : hasRecipes ? (
                <ul className="m-0 list-none p-0">
                    {recentRecipes.map((recipe) => {
                        const displayName =
                            recipe.name?.trim() || "Namnlöst utkast"

                        return (
                            <li
                                key={recipe.id}
                                className="border-b border-row-border last:border-b-0"
                            >
                                <Link
                                    to={`/recipes/${recipe.id}`}
                                    className="flex min-h-16 items-center gap-4 px-6 py-4 text-foreground no-underline transition-colors hover:bg-row-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent max-sm:min-h-[72px] max-sm:gap-3 max-sm:px-4 max-sm:py-3.5"
                                >
                                    <div className="flex min-w-0 flex-1 flex-col gap-1 max-sm:gap-1.5">
                                        <span
                                            title={displayName}
                                            className={`break-words text-[15px] font-semibold leading-[1.3] ${recipe.name?.trim()
                                                    ? "text-foreground"
                                                    : "italic text-muted"
                                                }`}
                                        >
                                            {displayName}
                                        </span>

                                        <span className="hidden text-[13px] text-muted sm:block">
                                            Ändrat {formatDate(recipe.updated_at)} · {recipe.sizeCount} ljusstorlekar
                                        </span>

                                        <div className="flex flex-wrap items-center gap-2 sm:hidden">
                                            <StatusBadge
                                                status={recipe.status}
                                                size="sm"
                                            />
                                            <span className="text-xs text-muted">
                                                Ändrat {formatDate(recipe.updated_at)}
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
                        )
                    })}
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

                    <LinkButton
                        to="/calculator"
                        className="mt-1.5"
                    >
                        Skapa nytt recept
                    </LinkButton>
                </div>
            )}
        </section>
    )
}

export default RecentRecipes
