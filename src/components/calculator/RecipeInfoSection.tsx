import FormField from "../ui/FormField"

interface RecipeInfoSectionProps {
    name: string
    notes: string
    onNameChange: (value: string) => void
    onNotesChange: (value: string) => void
}

function RecipeInfoSection({
    name,
    notes,
    onNameChange,
    onNotesChange,
}: RecipeInfoSectionProps) {
    return (
        <div className="flex flex-col gap-4">
            <FormField
                id="recipe-name"
                label="Receptnamn"
                required
            >
                <input
                    id="recipe-name"
                    type="text"
                    value={name}
                    onChange={(event) => onNameChange(event.target.value)}
                    placeholder="T.ex. namnet på doften eller kollektionen"
                    className="min-h-11 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                />
            </FormField>

            <FormField
                id="recipe-notes"
                label="Anteckningar"
            >
                <textarea
                    id="recipe-notes"
                    rows={3}
                    value={notes}
                    onChange={(event) => onNotesChange(event.target.value)}
                    placeholder="Valfritt – t.ex. idéer inför provgjutningen"
                    className="w-full resize-y rounded-xl border border-border bg-background px-3 py-3 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                />
            </FormField>
        </div>
    )
}

export default RecipeInfoSection