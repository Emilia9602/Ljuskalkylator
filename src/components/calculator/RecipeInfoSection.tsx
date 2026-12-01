
interface RecipeInfoSectionProps {
    name: string;
    notes: string;
    onNameChange: (value: string) => void;
    onNotesChange: (value: string) => void;
}

function RecipeInfoSection({
    name,
    notes,
    onNameChange,
    onNotesChange,
}: RecipeInfoSectionProps) {
    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
                <label
                    htmlFor="recipe-name"
                    className="text-xs font-semibold uppercase tracking-wide text-[#8C6843]"
                >
                    Receptnamn <span className="text-[#9B6257]">*</span>
                </label>

                <input
                    id="recipe-name"
                    type="text"
                    value={name}
                    onChange={(event) => onNameChange(event.target.value)}
                    placeholder="T.ex. namnet på doften eller kollektionen"
                    className="min-h-11 w-full rounded-xl border border-[#E6D3B4] bg-[#FAF6EE] px-3 py-2 text-sm text-[#342D26] placeholder:text-[#9A9187] focus:border-[#8C6843] focus:outline-none focus:ring-1 focus:ring-[#8C6843]"
                />
            </div>

            <div className="flex flex-col gap-2">
                <label
                    htmlFor="recipe-notes"
                    className="text-xs font-semibold uppercase tracking-wide text-[#8C6843]"
                >
                    Anteckningar
                </label>

                <textarea
                    id="recipe-notes"
                    rows={3}
                    value={notes}
                    onChange={(event) => onNotesChange(event.target.value)}
                    placeholder="Valfritt – t.ex. idéer inför provgjutningen"
                    className="w-full resize-y rounded-xl border border-[#E6D3B4] bg-[#FAF6EE] px-3 py-3 text-sm text-[#342D26] placeholder:text-[#9A9187] focus:border-[#8C6843] focus:outline-none focus:ring-1 focus:ring-[#8C6843]"
                />
            </div>
        </div>
    );
}

export default RecipeInfoSection;
