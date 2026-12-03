import Button from "./Button"

type ErrorStateProps = {
    message?: string
    onRetry?: () => void
    isRetrying?: boolean
}

function ErrorState({
    message = "Något gick fel. Försök igen.",
    onRetry,
    isRetrying = false,
}: ErrorStateProps) {
    return (
        <div
            role="alert"
            className="flex flex-col items-center justify-center px-4 py-8 text-center"
        >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-bg text-danger">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 8v4" />
                    <path d="M12 16h.01" />
                </svg>
            </div>

            <h2 className="mt-4 text-lg font-semibold text-foreground">
                Något gick fel
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
                {message}
            </p>

            {onRetry && (
                <Button
                    variant="secondary"
                    onClick={onRetry}
                    disabled={isRetrying}
                    className="mt-5"
                >
                    {isRetrying ? "Försöker igen..." : "Försök igen"}
                </Button>
            )}
        </div>
    )
}

export default ErrorState