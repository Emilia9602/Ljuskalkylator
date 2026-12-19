import { useState } from "react"
import type { SubmitEventHandler } from "react"
import { useAuth } from "../contexts/AuthContext"

function LoginPage() {
    const { signIn } = useAuth()

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const handleSubmit: SubmitEventHandler<HTMLFormElement> = async (event) => {
        event.preventDefault()

        setError("")
        setLoading(true)

        try {
            const result = await signIn(email, password)

            if (result.error) {
                setError(
                    "Inloggningen misslyckades. Kontrollera e-postadress och lösenord.",
                )
            }
        } catch {
            setError(
                "Inloggningen misslyckades. Kontrollera anslutningen och försök igen.",
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
            <section className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-8">
                <div className="mb-8 text-center">
                    <h1 className="text-2xl font-semibold text-text">
                        Ljuskalkylatorn
                    </h1>
                    <p className="mt-2 text-sm text-muted">
                        Logga in för att komma åt kalkylatorn.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label
                            htmlFor="email"
                            className="mb-2 block text-sm font-medium text-text"
                        >
                            E-postadress
                        </label>
                        <input
                            id="email"
                            type="email"
                            autoComplete="username"
                            required
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-text outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="mb-2 block text-sm font-medium text-text"
                        >
                            Lösenord
                        </label>
                        <input
                            id="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-text outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        />
                    </div>

                    {error && (
                        <p role="alert" className="text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-accent px-4 py-2.5 font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Loggar in..." : "Logga in"}
                    </button>
                </form>
            </section>
        </main>
    )
}

export default LoginPage
