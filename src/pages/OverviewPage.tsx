import { useMemo } from "react"
import QuickAccess from "../components/overview/QuickAccess"
import RecentRecipes from "../components/overview/RecentRecipes"
import StatusBreakdown from "../components/overview/StatusBreakdown"
import StatCard from "../components/overview/StatCard"
import PageHeader from "../components/ui/PageHeader"
import { NotebookText, Package } from "lucide-react"
import useRecipes from "../hooks/recipes/useRecipes"
import useMaterials from "../hooks/materials/useMaterials"

function OverviewPage() {
    const {
        data: recipesData = [],
        isLoading: isLoadingRecipes,
        isError: isRecipesError,
    } = useRecipes()

    const {
        data: materialsData = [],
        isLoading: isLoadingMaterials,
        isError: isMaterialsError,
    } = useMaterials()

    const recipeCounts = useMemo(() => {
        const activeRecipes = recipesData.filter(
            (recipe) => !recipe.is_archived,
        )

        return {
            utkast: activeRecipes.filter(
                (recipe) => recipe.status === "utkast",
            ).length,
            ejTestat: activeRecipes.filter(
                (recipe) => recipe.status === "ejTestat",
            ).length,
            godkant: activeRecipes.filter(
                (recipe) => recipe.status === "godkant",
            ).length,
        }
    }, [recipesData])

    const recipeCount = Object.values(recipeCounts).reduce(
        (total, count) => total + count,
        0,
    )

    const hasRecipes = recipeCount > 0

    const materialCount = materialsData.filter(
        (material) => !material.is_archived,
    ).length

    const hasMaterials = materialCount > 0

    return (
        <section>
            <PageHeader
                title="Översikt"
                description="En snabb sammanfattning av dina recept och material."
            />

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
                <StatCard
                    title="Sparade recept"
                    value={
                        isLoadingRecipes
                            ? "..."
                            : isRecipesError
                                ? "–"
                                : String(recipeCount)
                    }
                    icon={<NotebookText size={20} strokeWidth={1.8} />}
                >
                    <div className="hidden border-t border-row-border pt-3.5 sm:block">
                        {isRecipesError ? (
                            <p role="alert" className="mt-4 text-sm text-danger">
                                Recepten kunde inte hämtas. Försök igen senare.
                            </p>
                        ) : hasRecipes ? (
                            <StatusBreakdown counts={recipeCounts} />
                        ) : (
                            <p className="mt-4 text-sm text-muted">
                                Dina recept och deras status visas här när du har skapat ditt första recept.
                            </p>
                        )}
                    </div>
                </StatCard>

                <StatCard
                    title="Aktiva material"
                    value={
                        isLoadingMaterials
                            ? "..."
                            : isMaterialsError
                                ? "–"
                                : String(materialCount)
                    }
                    description="Arkiverade material räknas inte."
                    icon={<Package size={20} strokeWidth={1.8} />}
                >
                    {isMaterialsError ? (
                        <p role="alert" className="text-sm text-danger">
                            Materialen kunde inte hämtas. Försök igen senare.
                        </p>
                    ) : hasMaterials ? (
                        <p className="text-sm text-muted">
                            Dina aktiva material visas här.
                        </p>
                    ) : (
                        <p className="text-sm text-muted">
                            Dina material visas här när du har lagt till ditt första material.
                        </p>
                    )}
                </StatCard>

                <section className="col-span-full flex flex-col gap-3 rounded-[18px] border border-border bg-surface p-4 shadow-[0_1px_3px_rgba(52,45,38,0.06)] sm:hidden">
                    <h2 className="m-0 text-center text-xs font-semibold uppercase tracking-[0.1em] text-accent">
                        Recept per status
                    </h2>

                    {isRecipesError ? (
                        <p role="alert" className="text-center text-sm text-danger">
                            Receptens status kunde inte hämtas.
                        </p>
                    ) : (
                        <StatusBreakdown counts={recipeCounts} large />
                    )}
                </section>

                <div className="col-span-full h-full lg:col-span-1">
                    <QuickAccess />
                </div>
            </div>

            <div className="mt-4">
                <RecentRecipes />
            </div>
        </section>
    )
}

export default OverviewPage
