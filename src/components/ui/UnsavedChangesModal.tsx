type UnsavedChangesModalProps = {
    isOpen: boolean;
    onStay: () => void;
    onLeave: () => void;
};

function UnsavedChangesModal({
    isOpen,
    onStay,
    onLeave,
}: UnsavedChangesModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 px-4">
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="unsaved-changes-title"
                aria-describedby="unsaved-changes-description"
                className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-lg"
            >
                <h2
                    id="unsaved-changes-title"
                    className="text-lg font-semibold text-foreground"
                >
                    Osparade ändringar
                </h2>

                <p
                    id="unsaved-changes-description"
                    className="mt-3 text-sm text-muted"
                >
                    Du har ändringar som inte har sparats. Om du lämnar sidan
                    kommer dessa ändringar att gå förlorade.
                </p>

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onStay}
                        className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-background"
                    >
                        Stanna kvar
                    </button>

                    <button
                        type="button"
                        onClick={onLeave}
                        className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
                    >
                        Lämna sidan
                    </button>
                </div>
            </div>
        </div>
    );
}

export default UnsavedChangesModal;