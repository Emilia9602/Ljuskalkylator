import { useEffect, useRef, useState } from "react"
import {
    CalendarDays,
    Droplet,
    Layers,
    MoreHorizontal,
    Pencil,
    Ruler,
    Trash2,
    Type,
} from "lucide-react"

import type { TemplateWithIngredients } from "../../../types/template.types"
import {
    formatTemplateDate,
    getTemplateFragranceText,
} from "../../../utils/recipes/recipeListHelpers"

interface TemplateCardProps {
    template: TemplateWithIngredients
    onEdit: (template: TemplateWithIngredients) => void
    onRename: (template: TemplateWithIngredients) => void
    onDelete: (template: TemplateWithIngredients) => void
}

function TemplateCard({
    template,
    onEdit,
    onRename,
    onDelete,
}: TemplateCardProps) {
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const menuRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!isMenuOpen) return

        function handlePointerDown(event: PointerEvent) {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node)
            ) {
                setIsMenuOpen(false)
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setIsMenuOpen(false)
            }
        }

        document.addEventListener("pointerdown", handlePointerDown)
        document.addEventListener("keydown", handleKeyDown)

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown)
            document.removeEventListener("keydown", handleKeyDown)
        }
    }, [isMenuOpen])

    function handleAction(action: () => void) {
        setIsMenuOpen(false)
        action()
    }

    const amountText =
        template.amount_unit === "pct"
            ? `${template.reference_weight} % av ljuset`
            : `${template.reference_weight} g`

    return (
        <article className="relative flex flex-col gap-3 rounded-[18px] border border-[#E6D3B4] bg-[#FAF7F2] p-[18px] shadow-[0_1px_3px_rgba(52,45,38,0.06)] transition hover:border-[#D9BE95] hover:shadow-[0_4px_14px_rgba(52,45,38,0.10)]">
            <div className="flex items-start justify-between gap-3">
                <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold text-[#5C4630] ${template.type === "layer"
                            ? "bg-[#EFE4D2]"
                            : "bg-[#E9D6B6]"
                        }`}
                >
                    {template.type === "layer" ? "Lager" : "Dekoration"}
                </span>

                <div className="relative -mr-2.5 -mt-2.5" ref={menuRef}>
                    <button
                        type="button"
                        onClick={() => setIsMenuOpen((open) => !open)}
                        aria-label={`Fler val för ${template.name}`}
                        aria-haspopup="menu"
                        aria-expanded={isMenuOpen}
                        className="flex h-11 w-11 items-center justify-center rounded-xl text-[#8C6843] transition hover:bg-[#EFE4D2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6843]"
                    >
                        <MoreHorizontal size={21} />
                    </button>

                    {isMenuOpen && (
                        <div
                            role="menu"
                            className="absolute right-0 top-11 z-50 min-w-[200px] rounded-[14px] border border-[#E6D3B4] bg-[#FAF7F2] p-1.5 shadow-[0_10px_30px_rgba(52,45,38,0.18)]"
                        >
                            <button
                                type="button"
                                role="menuitem"
                                onClick={() =>
                                    handleAction(() => onEdit(template))
                                }
                                className="flex min-h-11 w-full items-center gap-3 rounded-[10px] px-3 text-left text-sm font-medium text-[#342D26] transition hover:bg-[#EFE4D2]"
                            >
                                <Pencil size={16} className="text-[#8C6843]" />
                                Redigera
                            </button>

                            <button
                                type="button"
                                role="menuitem"
                                onClick={() =>
                                    handleAction(() => onRename(template))
                                }
                                className="flex min-h-11 w-full items-center gap-3 rounded-[10px] px-3 text-left text-sm font-medium text-[#342D26] transition hover:bg-[#EFE4D2]"
                            >
                                <Type size={16} className="text-[#8C6843]" />
                                Byt namn
                            </button>

                            <button
                                type="button"
                                role="menuitem"
                                onClick={() =>
                                    handleAction(() => onDelete(template))
                                }
                                className="flex min-h-11 w-full items-center gap-3 rounded-[10px] px-3 text-left text-sm font-medium text-[#9B6257] transition hover:bg-[#EFE4D2]"
                            >
                                <Trash2 size={16} />
                                Ta bort
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex flex-col gap-1">
                <h3 className="text-[17px] font-semibold text-[#342D26]">
                    {template.name}
                </h3>

                <p className="text-sm text-[#6B625A]">
                    {template.description || "Ingen beskrivning"}
                </p>
            </div>

            <ul className="flex flex-col gap-[7px]">
                <li className="flex items-center gap-2 text-sm text-[#342D26]">
                    <Layers
                        size={16}
                        className="shrink-0 text-[#8C6843]"
                    />
                    {template.ingredients.length} ingredienser
                </li>

                <li className="flex items-center gap-2 text-sm text-[#342D26]">
                    <Ruler
                        size={16}
                        className="shrink-0 text-[#8C6843]"
                    />
                    Standardmängd {amountText}
                </li>

                <li className="flex items-center gap-2 text-sm text-[#342D26]">
                    <Droplet
                        size={16}
                        className="shrink-0 text-[#8C6843]"
                    />
                    {getTemplateFragranceText(
                        template.fragrance_mode,
                        template.fragrance_value
                    )}
                </li>

                <li className="flex items-center gap-2 text-sm text-[#6B625A]">
                    <CalendarDays
                        size={15}
                        className="shrink-0"
                    />
                    Uppdaterad {formatTemplateDate(template.updated_at)}
                </li>
            </ul>
        </article>
    )
}

export default TemplateCard
