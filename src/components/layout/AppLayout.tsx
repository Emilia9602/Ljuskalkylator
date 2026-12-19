import type { ReactNode } from "react"
import Navigation from "./Navigation"
import Header from "./Header"
import { useAuth } from "../../contexts/AuthContext"

type AppLayoutProps = {
    children: ReactNode
}

function AppLayout({ children }: AppLayoutProps) {
    const { signOut } = useAuth()

    const handleSignOut = async () => {
        const { error } = await signOut()

        if (error) {
            console.error("Kunde inte logga ut:", error)
        }
    }

    return (
        <div className="min-h-screen bg-background">
            <header className="border-b border-border bg-surface">
                <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
                    <Header />

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <Navigation />

                        <button
                            type="button"
                            onClick={handleSignOut}
                            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                            Logga ut
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6">
                {children}
            </main>
        </div>
    )
}

export default AppLayout