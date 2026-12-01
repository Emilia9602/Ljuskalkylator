import { useMemo, useState } from "react";
import { collectMaterials } from "../../../utils/collectMaterials";
import type { SizesRecipe } from "../../../types/recipe.types";

interface MaterialOverviewProps {
    recipe: SizesRecipe;
}

function MaterialOverview({ recipe }: MaterialOverviewProps) {
    const [showGrams, setShowGrams] = useState(false);

    const materialGroups = useMemo(
        () => collectMaterials(recipe),
        [recipe],
    );

    const hasMaterials = materialGroups.some(
        (group) => group.materials.length > 0,
    );

    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-base font-semibold text-[#342D26]">
                    Materialöversikt
                </h3>

                <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-[#6B625A]">
                    <input
                        type="checkbox"
                        checked={showGrams}
                        onChange={(event) =>
                            setShowGrams(event.target.checked)
                        }
                        className="h-[18px] w-[18px] shrink-0 accent-[#8C6843]"
                    />
                    Visa även gram för doftolja och färg
                </label>
            </div>

            <p className="text-sm leading-relaxed text-[#6B625A]">
                Samma material summeras över alla delar och storlekar. Mängd
                per ljus visas för varje storlek, eftersom storlekarna kan ha
                olika recept.
            </p>

            {!hasMaterials ? (
                <div className="rounded-xl border border-dashed border-[#EADBC2] px-4 py-6 text-center text-sm text-[#6B625A]">
                    Inga material ännu. De visas här när storlekar, delar och
                    ingredienser är angivna.
                </div>
            ) : (
                <div className="flex flex-col gap-5">
                    {materialGroups.map((group) => {
                        if (group.materials.length === 0) return null;

                        return (
                            <div key={group.key} className="flex flex-col">
                                <h4 className="mb-2 text-sm font-semibold text-[#8C6843]">
                                    {group.title}
                                </h4>

                                <div className="hidden grid-cols-[1.5fr_1.5fr_0.9fr_0.8fr] gap-3 border-b border-[#EADBC2] pb-2 text-xs font-medium text-[#6B625A] md:grid">
                                    <span>Material</span>
                                    <span>Per ljus</span>
                                    <span className="text-right">Totalt</span>
                                    <span className="text-right">Kostnad</span>
                                </div>

                                {group.materials.map((material) => (
                                    <div
                                        key={material.materialId}
                                        className="grid grid-cols-1 gap-2 border-b border-[#EADBC2] py-3 last:border-b-0 md:grid-cols-[1.5fr_1.5fr_0.9fr_0.8fr] md:items-center md:gap-3"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-[#342D26]">
                                                {material.name}
                                            </p>

                                            <p className="mt-0.5 text-xs leading-relaxed text-[#6B625A]">
                                                Används i{" "}
                                                {material.usedIn.join(", ")}
                                            </p>
                                        </div>

                                        <div className="flex flex-col gap-1 text-[13px] text-[#6B625A]">
                                            <span className="font-medium md:hidden">
                                                Per ljus
                                            </span>

                                            {material.usedIn.map((usage) => (
                                                <span key={usage}>
                                                    {usage.split(" · ")[0]}: –
                                                </span>
                                            ))}

                                            {/* Framtida enheter:
                                                Vax visas i g.
                                                Doftolja och färgämnen visas i ml.
                                                Om showGrams är aktiv visas även g
                                                inom parentes när densitet finns.
                                                Saknas densitet visas "g · ml ej tillgänglig".
                                                Vekar och behållare visas i st.
                                            */}
                                            {showGrams &&
                                                (group.key === "fragrance" ||
                                                    group.key === "dye") && (
                                                    <span className="text-xs text-[#8C6843]">
                                                        Gram visas när
                                                        beräkningarna är
                                                        tillgängliga
                                                    </span>
                                                )}
                                        </div>

                                        <div className="flex items-center justify-between text-[13px] text-[#6B625A] md:justify-end">
                                            <span className="font-medium md:hidden">
                                                Totalt
                                            </span>
                                            <span>–</span>
                                        </div>

                                        <div className="flex items-center justify-between text-[13px] text-[#6B625A] md:justify-end">
                                            <span className="font-medium md:hidden">
                                                Kostnad
                                            </span>
                                            <span>–</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default MaterialOverview;