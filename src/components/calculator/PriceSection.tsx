import MaterialOverview from "./pricing/MaterialOverview";
import SizeCostCards from "./pricing/SizeCostCards";
import SizePricingCard from "./pricing/SizePricingCard";
import type {
    CandlePricing,
    SizesRecipe,
} from "../../types/recipe.types";
import type { CalculatedRecipeIngredients } from "../../utils/calculations/calculateRecipeIngredients";

interface PriceSectionProps {
    recipe: SizesRecipe;
    onRecipeChange: (recipe: SizesRecipe) => void;
    calculatedRecipe: CalculatedRecipeIngredients | null;
    isEditMode?: boolean;
}

function PriceSection({
    recipe,
    onRecipeChange,
    calculatedRecipe,
    isEditMode = false,
}: PriceSectionProps) {
    const updateSizePricing = (
        sizeId: string,
        pricing: CandlePricing,
    ) => {
        onRecipeChange({
            ...recipe,
            sizes: recipe.sizes.map((size) =>
                size.id === sizeId
                    ? { ...size, pricing }
                    : size,
            ),
        });
    };

    return (
        <div className="flex min-w-0 flex-col gap-4">
            {/* Hjälptext */}
            <p className="text-sm leading-relaxed text-muted">
                Mängder och kostnader räknas fram från sektion 2–5.
                Prisinställningarna gäller per ljusstorlek.
            </p>

            {/* Information om sparade materialpriser */}
            {isEditMode && (
                <div className="rounded-xl border border-border bg-background p-3.5">
                    <p className="text-sm leading-relaxed text-muted">
                        Materialpriserna är sparade priser från {"{datum}"}.
                        De uppdateras endast via ”Uppdatera materialpriser”
                        på receptets detaljsida, inte när materialregistret
                        ändras.
                    </p>
                </div>
            )}

            {/* Materialöversikt */}
            <section className="flex min-w-0 flex-col gap-3 rounded-2xl border border-[#EADBC2] bg-background p-4">
                <MaterialOverview
                    recipe={recipe}
                    calculatedRecipe={calculatedRecipe}
                />
            </section>

            {/* Kostnader per ljusstorlek */}
            <section className="flex min-w-0 flex-col gap-3 rounded-2xl border border-[#EADBC2] bg-background p-4">
                <SizeCostCards recipe={recipe} />
            </section>

            {/* Prissättning per ljusstorlek */}
            <section className="flex w-full min-w-0 flex-col gap-3 rounded-2xl border border-[#EADBC2] bg-background p-3.5 sm:gap-3.5 sm:p-4">
                <div className="flex min-w-0 flex-col gap-1">
                    <h3 className="text-base font-semibold text-foreground">
                        Prissättning per ljusstorlek
                    </h3>

                    <p className="text-sm leading-relaxed text-muted">
                        Förifyllt från Inställningar. Ändringar gäller bara
                        den storleken. Ditt eget försäljningspris behålls
                        när moms eller prismetod ändras – det motsvarande
                        priset inklusive eller exklusive moms räknas om.
                    </p>
                </div>

                {recipe.sizes.length > 0 ? (
                    <div className="grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-[repeat(auto-fit,minmax(300px,1fr))]">
                        {recipe.sizes.map((size) => (
                            <SizePricingCard
                                key={size.id}
                                size={size}
                                onPricingChange={(pricing) =>
                                    updateSizePricing(size.id, pricing)
                                }
                            />
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-muted">
                        Lägg till en ljusstorlek i sektion 2 först.
                    </p>
                )}

                <p className="text-xs leading-relaxed text-muted">
                    Belopp kvar efter materialkostnad är inte nettovinst –
                    arbetstid och andra kostnader ingår inte. Avrundade
                    delsummor summerar inte alltid exakt till den avrundade
                    totalsumman.
                </p>
            </section>
        </div>
    );
}

export default PriceSection;