type SettingsSaveBarProps = {
    saveError: string
    hasSaved: boolean
    isDirty: boolean
    isValid: boolean
    isSaving: boolean
    onSave: () => void
}

function SettingsSaveBar({
    saveError,
    hasSaved,
    isDirty,
    isValid,
    isSaving,
    onSave,
}: SettingsSaveBarProps) {
    const status = saveError
        ? {
            text: saveError,
            color: "bg-danger",
            textColor: "text-danger",
        }
        : hasSaved
            ? {
                text: "Inställningarna är sparade.",
                color: "bg-success",
                textColor: "text-success",
            }
            : !isDirty
                ? {
                    text: "Inga ändringar att spara.",
                    color: "bg-muted",
                    textColor: "text-muted",
                }
                : !isValid
                    ? {
                        text: "Kontrollera fälten innan du sparar.",
                        color: "bg-danger",
                        textColor: "text-danger",
                    }
                    : {
                        text: "Du har osparade ändringar.",
                        color: "bg-[#B58A4C]",
                        textColor: "text-foreground",
                    }

    return (
        <div className="sticky bottom-4 z-30 w-full rounded-[18px] border border-border-accent bg-surface px-[18px] py-[14px] shadow-[0_8px_24px_rgba(52,45,38,0.14)]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-2">
                    <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${status.color}`}
                        aria-hidden="true"
                    />

                    <p
                        role={saveError || (!isValid && isDirty) ? "alert" : undefined}
                        className={`text-sm font-semibold ${status.textColor}`}
                    >
                        {status.text}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onSave}
                    disabled={!isDirty || !isValid || isSaving}
                    className="min-h-12 w-full shrink-0 rounded-xl border border-accent bg-accent px-5 text-[15px] font-semibold text-surface transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:border-[#EAE4D9] disabled:bg-[#EAE4D9] disabled:text-[#8A8178] sm:w-auto"
                >
                    {isSaving ? "Sparar…" : "Spara inställningar"}
                </button>
            </div>
        </div>
    )
}

export default SettingsSaveBar
