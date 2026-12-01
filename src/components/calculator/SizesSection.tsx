
import { useState } from "react";
import {
    ChevronDown,
    Info,
    Plus,
    Trash2,
} from "lucide-react";
import Button from "../ui/Button";
import ModalAlert, { type ModalAlertData } from "../ui/ModalAlert";
import { mockContainers } from "../../data/mockMaterials";
import type { CandleSize, SizesRecipe } from "../../types/recipe.types";

interface SizesSectionProps {
    recipe: SizesRecipe;
    onRecipeChange: (recipe: SizesRecipe) => void;
}

function SizesSection({
    recipe,
    onRecipeChange,
}: SizesSectionProps) {
    const [openSizes, setOpenSizes] = useState<string[]>([
        recipe.sizes[0]?.id,
    ].filter(Boolean));

    const [modal, setModal] = useState<ModalAlertData | null>(null);

    const availableContainers = mockContainers.filter(
        (container) => !container.archived,
    );

    const updateSize = (
        sizeId: string,
        changes: Partial<CandleSize>,
    ) => {
        onRecipeChange({
            ...recipe,
            sizes: recipe.sizes.map((size) =>
                size.id === sizeId ? { ...size, ...changes } : size,
            ),
        });
    };

    const updateRecipe = (changes: Partial<SizesRecipe>) => {
        onRecipeChange({
            ...recipe,
            ...changes,
        });
    };

    const addSize = () => {
        const usedNames = recipe.sizes.map((size) => size.name);
        const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
        const nextLetter = letters.find(
            (letter) => !usedNames.includes(`Storlek ${letter}`),
        );

        const newSize: CandleSize = {
            id: crypto.randomUUID(),
            name: `Storlek ${nextLetter ?? recipe.sizes.length + 1}`,
            quantity: "",
            containerId: null,
            fillPercentage: "90",
            weightPerCandle: "",
            manualWeightTotalMode: null,
            fragrancePercentage: "8",
            parts: [],
            wicks: [
                {
                    id: crypto.randomUUID(),
                    materialId: null,
                    quantity: "",
                },
            ],
            pricing: {
                method: "markup",
                markup: "50",
                margin: "30",
                vat: "25",
                customPrice: "",
                customBasis: "inclVat",
            },
        };

        onRecipeChange({
            ...recipe,
            sizes: [...recipe.sizes, newSize],
        });

        setOpenSizes((current) => [...current, newSize.id]);
    };

    const toggleSize = (sizeId: string) => {
        setOpenSizes((current) =>
            current.includes(sizeId)
                ? current.filter((id) => id !== sizeId)
                : [...current, sizeId],
        );
    };

    const confirmRemoveSize = (size: CandleSize) => {
        if (recipe.sizes.length <= 1) return;

        onRecipeChange({
            ...recipe,
            sizes: recipe.sizes.filter(
                (item) => item.id !== size.id,
            ),
        });

        setOpenSizes((current) =>
            current.filter((id) => id !== size.id),
        );

        setModal(null);
    };

    const requestRemoveSize = (size: CandleSize) => {
        setModal({
            type: "confirm",
            title: `Ta bort ${size.name}?`,
            message: `${size.name} tas bort tillsammans med storlekens lager, dekorationer, ingredienser, doftinställningar och vekar.`,
            confirmText: "Ta bort storlek",
            confirmVariant: "destructive",
            onConfirm: () => confirmRemoveSize(size),
        });
    };

    const getContainer = (containerId: string | null) =>
        availableContainers.find(
            (container) => container.id === containerId,
        );

    const getWeight = (size: CandleSize) =>
        recipe.calculationMode === "perCandle"
            ? size.weightPerCandle
            : size.manualWeightTotalMode ?? "";

    const updateWeight = (sizeId: string, value: string) => {
        if (recipe.calculationMode === "perCandle") {
            updateSize(sizeId, { weightPerCandle: value });
        } else {
            updateSize(sizeId, { manualWeightTotalMode: value });
        }
    };

    const isSizeIncomplete = (size: CandleSize) =>
        !size.quantity.trim() && !size.containerId;

    const getSizeSummary = (size: CandleSize) => {
        const container = getContainer(size.containerId);
        const weight = getWeight(size);

        return `${size.quantity || "–"} st · ${container?.volume
            ? `${container.volume} ml`
            : "ingen behållare"
            } · ${weight ? `${weight} g per ljus` : "vikt saknas"}`;
    };

    const isSizeComplete = (size: CandleSize) => {
        const quantity = Number(size.quantity);
        const fill = Number(size.fillPercentage);

        return (
            quantity > 0 &&
            Boolean(size.containerId) &&
            fill >= 1 &&
            fill <= 100
        );
    };

    const renderField = (
        label: string,
        id: string,
        value: string,
        onChange: (value: string) => void,
        unit?: string,
        type: "text" | "number" = "text",
        disabled = false,
    ) => (
        <div className="flex min-w-0 flex-col gap-2">
            <label
                htmlFor={id}
                className="text-xs font-semibold uppercase tracking-wide text-[#8C6843]"
            >
                {label}
                {["Antal ljus", "Fyllnadsgrad"].includes(label) && (
                    <span className="text-[#9B6257]"> *</span>
                )}
            </label>

            <div className="relative">
                <input
                    id={id}
                    type={type}
                    inputMode={type === "number" ? "decimal" : undefined}
                    min={type === "number" ? 0 : undefined}
                    value={value}
                    disabled={disabled}
                    onChange={(event) => onChange(event.target.value)}
                    className="min-h-11 w-full appearance-none rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-3 py-2 text-sm text-[#342D26] outline-none focus:border-[#8C6843] focus:ring-1 focus:ring-[#8C6843] disabled:cursor-not-allowed disabled:opacity-60 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />

                {unit && (
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[#6B625A]">
                        {unit}
                    </span>
                )}
            </div>
        </div>
    );

    return (
        <div className="flex flex-col gap-5">
            {/* Beräkningssätt */}
            <div className="flex flex-col gap-3">
                <label className="text-xs font-semibold uppercase tracking-wide text-[#8C6843]">
                    Beräkna utifrån
                </label>

                <div
                    role="group"
                    aria-label="Beräkningssätt"
                    className="flex gap-1.5 rounded-xl border border-[#E6D3B4] bg-[#EFE4D2] p-1.5 lg:inline-flex lg:self-start"
                >
                    <button
                        type="button"
                        onClick={() =>
                            updateRecipe({ calculationMode: "perCandle" })
                        }
                        aria-pressed={recipe.calculationMode === "perCandle"}
                        className={`min-h-11 flex-1 rounded-[9px] border px-2.5 py-1.5 text-sm font-semibold leading-tight text-[#342D26] transition-colors lg:flex-none lg:px-3.5 ${recipe.calculationMode === "perCandle"
                            ? "border-[#C8A97E] bg-[#D9BE95]"
                            : "border-[#EADBC2] bg-[#F8F4EC] hover:border-[#D9BE95] hover:bg-[#FAF7F2]"
                            }`}
                    >
                        Antal ljus och vikt
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            updateRecipe({ calculationMode: "totalMass" })
                        }
                        aria-pressed={recipe.calculationMode === "totalMass"}
                        className={`min-h-11 flex-1 rounded-[9px] border px-5 py-1.5 text-sm font-semibold leading-tight text-[#342D26] transition-colors lg:flex-none lg:px-6 ${recipe.calculationMode === "totalMass"
                            ? "border-[#C8A97E] bg-[#D9BE95]"
                            : "border-[#EADBC2] bg-[#F8F4EC] hover:border-[#D9BE95] hover:bg-[#FAF7F2]"
                            }`}
                    >
                        Total mängd ljusmassa
                    </button>
                </div>

                <p className="text-xs leading-relaxed text-[#6B625A]">
                    {recipe.calculationMode === "perCandle"
                        ? "Ange vikt per ljus för varje storlek. Manuella vikter i läget Total mängd sparas separat och påverkas inte."
                        : "Vikterna du har angett i läget Antal ljus och vikt sparas och kommer tillbaka om du byter tillbaka."}
                </p>
            </div>

            {/* Total mängd */}
            {recipe.calculationMode === "totalMass" && (
                <div className="flex flex-col gap-4">
                    <div className="max-w-[320px]">
                        {renderField(
                            "Total mängd ljusmassa",
                            "total-mass",
                            recipe.totalMass,
                            (value) => updateRecipe({ totalMass: value }),
                            "g",
                            "number",
                        )}
                        <p className="mt-2 text-xs text-[#9B6257]">*</p>
                    </div>

                    <p className="text-xs leading-relaxed text-[#6B625A]">
                        Fördelas efter antal ljus, behållarvolym och fyllnadsgrad.
                        Ändrar du vikten per ljus för en storlek blir den manuell
                        och behåller sin vikt, medan övriga storlekar räknas om.
                    </p>

                    <div className="overflow-hidden rounded-xl border border-[#E6D3B4]">
                        <div className="grid grid-cols-4 gap-2 bg-[#F6EFE3] px-3 py-3 text-[10px] font-semibold uppercase tracking-wide text-[#8C6843] sm:text-[11px]">
                            <span>Storlek</span>
                            <span>Per ljus</span>
                            <span>Andel</span>
                            <span>Totalt</span>
                        </div>

                        {recipe.sizes.map((size) => (
                            <div
                                key={size.id}
                                className="grid grid-cols-4 gap-2 border-t border-[#EFE4D2] px-3 py-3 text-xs text-[#342D26] sm:text-[13px]"
                            >
                                <span className="min-w-0">
                                    <span className="block font-medium">
                                        {size.name}
                                    </span>
                                    <span className="text-[11px] text-[#6B625A]">
                                        · {size.quantity || "–"} st
                                    </span>
                                </span>
                                <span>–</span>
                                <span>–</span>
                                <span>–</span>
                            </div>
                        ))}

                        <div className="grid grid-cols-4 gap-2 border-t border-[#E6D3B4] bg-[#FAF6EE] px-3 py-3 text-xs font-semibold text-[#342D26]">
                            <span>Summa</span>
                            <span>–</span>
                            <span>–</span>
                            <span>– g</span>
                        </div>
                    </div>

                    <p className="text-xs text-[#6B625A]">
                        Summa – g av {recipe.totalMass || "–"} g
                    </p>
                </div>
            )}

            <p className="text-xs leading-relaxed text-[#6B625A]">
                Vikten per ljus föreslås utifrån volym, fyllnadsgrad och
                ljusmassans densitet. Densiteten styrs av vaxblandningen i
                sektion 4.
            </p>

            {/* Storlekskort */}
            <div className="flex flex-col gap-4">
                {recipe.sizes.map((size) => {
                    const container = getContainer(size.containerId);
                    const isOpen = openSizes.includes(size.id);
                    const weight = getWeight(size);
                    const isManual =
                        recipe.calculationMode === "totalMass" &&
                        size.manualWeightTotalMode !== null;
                    const isLocked =
                        recipe.calculationMode === "totalMass" &&
                        recipe.sizes.length === 1;

                    return (
                        <article
                            key={size.id}
                            className="flex flex-col gap-3 rounded-2xl border border-[#EADBC2] bg-[#FAF6EE] p-4"
                        >
                            {/* Mobilrubrik */}
                            <button
                                type="button"
                                onClick={() => toggleSize(size.id)}
                                aria-expanded={isOpen}
                                className="flex w-full items-center gap-3 text-left lg:hidden"
                            >
                                <span className="min-w-0 flex-1">
                                    <span className="flex flex-wrap items-center gap-2">
                                        <span className="text-[15px] font-semibold text-[#342D26]">
                                            {size.name}
                                        </span>
                                        {isSizeIncomplete(size) && (
                                            <span className="rounded-full border border-dashed border-[#D9BE95] px-2 py-0.5 text-[10px] text-[#8C6843]">
                                                Ej påbörjad
                                            </span>
                                        )}
                                    </span>
                                    <span className="mt-1 block text-xs text-[#6B625A]">
                                        {getSizeSummary(size)}
                                    </span>
                                </span>

                                <ChevronDown
                                    size={20}
                                    className={`shrink-0 text-[#8C6843] transition-transform ${isOpen ? "rotate-180" : ""
                                        }`}
                                />
                            </button>

                            {/* Datorrubrik */}
                            <div className="hidden items-center gap-3 lg:flex">
                                <h3 className="flex-1 text-[15px] font-semibold text-[#342D26]">
                                    {size.name}
                                </h3>

                                {isSizeIncomplete(size) && (
                                    <span className="rounded-full border border-dashed border-[#D9BE95] px-3 py-1 text-xs text-[#8C6843]">
                                        Ej påbörjad
                                    </span>
                                )}

                                <button
                                    type="button"
                                    onClick={() => requestRemoveSize(size)}
                                    disabled={recipe.sizes.length === 1}
                                    title={
                                        recipe.sizes.length === 1
                                            ? "Den sista ljusstorleken kan inte tas bort"
                                            : `Ta bort ${size.name}`
                                    }
                                    aria-label={
                                        recipe.sizes.length === 1
                                            ? "Den sista ljusstorleken kan inte tas bort"
                                            : `Ta bort ${size.name}`
                                    }
                                    className="flex h-11 w-11 items-center justify-center rounded-xl text-[#9B6257] hover:bg-[#F3E3DE] focus-visible:outline-2 focus-visible:outline-[#9B6257] disabled:cursor-not-allowed disabled:text-[#B9B0A6] disabled:hover:bg-transparent"
                                >
                                    <Trash2 size={19} />
                                </button>
                            </div>

                            {/* Innehåll */}
                            <div
                                className={`flex flex-col gap-3 lg:flex ${isOpen ? "flex" : "hidden"
                                    }`}
                            >
                                <div className="mb-3 rounded-xl border border-[#E6D3B4] bg-[#F1E8DA] p-3">
                                    <div className="flex items-start gap-2 text-[13px] leading-relaxed text-[#5C4630]">
                                        <Info
                                            size={17}
                                            className="mt-0.5 shrink-0"
                                        />
                                        <p>
                                            Ny storlek: fyllnadsgrad och
                                            doftprocent ({size.fragrancePercentage}
                                            %) hämtas från Inställningar. Ett
                                            lager, ”Helt ljus” 100 %, har
                                            skapats automatiskt.
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-3 lg:grid-cols-[repeat(auto-fit,minmax(160px,1fr))]">
                                    <div className="flex flex-col gap-2">
                                        <label
                                            htmlFor={`size-name-${size.id}`}
                                            className="text-xs font-semibold uppercase tracking-wide text-[#8C6843]"
                                        >
                                            Namn
                                        </label>
                                        <input
                                            id={`size-name-${size.id}`}
                                            value={size.name}
                                            onChange={(event) =>
                                                updateSize(size.id, {
                                                    name: event.target.value,
                                                })
                                            }
                                            className="min-h-11 rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-3 text-sm text-[#342D26] outline-none focus:border-[#8C6843] focus:ring-1 focus:ring-[#8C6843]"
                                        />
                                    </div>

                                    {renderField(
                                        "Antal ljus",
                                        `size-quantity-${size.id}`,
                                        size.quantity,
                                        (value) =>
                                            updateSize(size.id, {
                                                quantity: value,
                                            }),
                                        "st",
                                        "number",
                                    )}

                                    {/* Behållare */}
                                    <div className="flex flex-col gap-2">
                                        <label
                                            htmlFor={`size-container-${size.id}`}
                                            className="text-xs font-semibold uppercase tracking-wide text-[#8C6843]"
                                        >
                                            Behållare
                                            <span className="text-[#9B6257]"> *</span>
                                        </label>

                                        <div className="relative">
                                            <select
                                                id={`size-container-${size.id}`}
                                                value={size.containerId ?? ""}
                                                onChange={(event) =>
                                                    updateSize(size.id, {
                                                        containerId:
                                                            event.target.value || null,
                                                    })
                                                }
                                                className="min-h-11 w-full appearance-none rounded-xl border border-[#D9BE95]/50 bg-[#FAF7F2] px-4 py-2 pr-10 text-sm text-[#342D26] outline-none focus:border-[#8C6843]"
                                            >
                                                <option value="">
                                                    Välj behållare…
                                                </option>

                                                {availableContainers.map((item) => (
                                                    <option
                                                        key={item.id}
                                                        value={item.id}
                                                    >
                                                        {item.name}
                                                    </option>
                                                ))}
                                            </select>

                                            <span className="pointer-events-none absolute right-3 top-0 flex h-11 items-center text-[#8C6843]">
                                                <ChevronDown
                                                    size={16}
                                                    strokeWidth={1.8}
                                                />
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <span className="text-xs font-semibold uppercase tracking-wide text-[#8C6843]">
                                            Volym
                                        </span>
                                        <div className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-dashed border-[#D9BE95] bg-[#FAF7F2] px-3">
                                            {container?.volume ? (
                                                <span className="text-sm font-medium text-[#342D26]">
                                                    {container.volume} ml
                                                    <span className="ml-1 text-xs font-normal text-[#6B625A]">
                                                        från behållaren
                                                    </span>
                                                </span>
                                            ) : container ? (
                                                <>
                                                    <span className="text-sm text-[#9B6257]">
                                                        Volym saknas
                                                    </span>
                                                    <a
                                                        href="/material"
                                                        className="text-xs font-semibold text-[#8C6843] underline underline-offset-2"
                                                    >
                                                        Till materialregistret
                                                    </a>
                                                </>
                                            ) : (
                                                <span className="text-sm text-[#6B625A]">
                                                    Välj behållare först
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {renderField(
                                        "Fyllnadsgrad",
                                        `size-fill-${size.id}`,
                                        size.fillPercentage,
                                        (value) =>
                                            updateSize(size.id, {
                                                fillPercentage: value,
                                            }),
                                        "%",
                                        "number",
                                    )}

                                    <div className="flex flex-col gap-2">
                                        <label
                                            htmlFor={`size-weight-${size.id}`}
                                            className="text-xs font-semibold uppercase tracking-wide text-[#8C6843]"
                                        >
                                            Vikt per ljus
                                        </label>
                                        <div className="relative">
                                            <input
                                                id={`size-weight-${size.id}`}
                                                type="number"
                                                inputMode="decimal"
                                                value={weight}
                                                disabled={isLocked}
                                                onChange={(event) =>
                                                    updateWeight(
                                                        size.id,
                                                        event.target.value,
                                                    )
                                                }
                                                className="min-h-11 w-full appearance-none rounded-xl border border-[#E6D3B4] bg-[#FAF7F2] px-3 py-2 pr-9 text-sm text-[#342D26] outline-none focus:border-[#8C6843] focus:ring-1 focus:ring-[#8C6843] disabled:cursor-not-allowed disabled:opacity-60 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                            />
                                            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[#6B625A]">
                                                g
                                            </span>
                                        </div>
                                        {isLocked && (
                                            <p className="text-xs text-[#6B625A]">
                                                Låst – med en storlek bestäms
                                                vikten av totalmängden.
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2 border-t border-[#E6D3B4] pt-3 text-[13px] text-[#5C4630]">
                                    {recipe.calculationMode === "perCandle" ? (
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span>Föreslagen vikt: – per ljus</span>
                                            <Button
                                                variant="secondary"
                                                disabled
                                            >
                                                Använd förslaget
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span>
                                                Andel – % av totalen · totalt – g
                                            </span>
                                            {isManual && (
                                                <div className="flex items-center gap-2">
                                                    <span className="rounded-full bg-[#E9D6B6] px-2 py-1 text-xs font-semibold">
                                                        Manuell
                                                    </span>
                                                    <Button
                                                        variant="secondary"
                                                        onClick={() =>
                                                            updateSize(size.id, {
                                                                manualWeightTotalMode: null,
                                                            })
                                                        }
                                                    >
                                                        Återställ
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <span>
                                        Fyllnadsgrad: inställd{" "}
                                        {size.fillPercentage || "–"} % · faktisk –
                                    </span>
                                </div>

                                {/* Ta bort på mobil */}
                                <div className="lg:hidden">
                                    <button
                                        type="button"
                                        onClick={() => requestRemoveSize(size)}
                                        disabled={recipe.sizes.length === 1}
                                        className="min-h-11 w-full rounded-xl border border-dashed border-[#D9BE95] px-3 text-sm font-semibold text-[#9B6257] disabled:cursor-not-allowed disabled:text-[#B9B0A6]"
                                    >
                                        Ta bort storleken
                                    </button>
                                    {recipe.sizes.length === 1 && (
                                        <p className="mt-2 text-center text-xs text-[#6B625A]">
                                            Ett recept måste ha minst en
                                            ljusstorlek.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>

            {/* Lägg till storlek */}
            <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
                <button
                    type="button"
                    onClick={addSize}
                    className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-dashed border-[#D9BE95] px-4 text-sm font-semibold text-[#8C6843] transition-colors hover:bg-[#FAF6EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6843]"
                >
                    <Plus size={18} />
                    Lägg till ljusstorlek
                </button>

                {recipe.sizes.length === 1 && (
                    <p className="hidden text-xs text-[#6B625A] lg:block">
                        Ett recept måste ha minst en ljusstorlek, därför kan
                        den sista inte tas bort.
                    </p>
                )}
            </div>

            <ModalAlert
                modal={modal}
                onClose={() => setModal(null)}
            />
        </div>
    );
}

export default SizesSection;
