import { Route, Routes } from "react-router-dom"
import OverviewPage from "./pages/OverviewPage"
import CalculatorPage from "./pages/CalculatorPage"
import RecipesPage from "./pages/RecipesPage"
import RecipeDetailsPage from "./pages/RecipeDetailsPage"
import MaterialsPage from "./pages/MaterialsPage"
import SettingsPage from "./pages/SettingsPage"
import NotFoundPage from "./pages/NotFoundPage"
import AppLayout from "./components/layout/AppLayout"
import LoginPage from "./pages/LoginPage"
import { useAuth } from "./contexts/AuthContext"
import LoadingState from "./components/ui/LoadingState"

function App() {
  const { session, role, loading, signOut } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoadingState />
      </div>
    )
  }

  if (!session) {
    return <LoginPage />
  }

  if (!role) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 text-center shadow-sm">
          <h1 className="text-xl font-semibold text-foreground">
            Ingen behörighet
          </h1>
          <p className="mt-3 text-sm text-muted">
            Ditt konto saknar en giltig roll för att använda kalkylatorn.
          </p>
          <button
            type="button"
            onClick={signOut}
            className="mt-6 rounded-lg bg-accent px-4 py-2.5 font-medium text-white hover:opacity-90"
          >
            Logga ut
          </button>
        </div>
      </div>
    )
  }

  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<OverviewPage />} />
        <Route path="/calculator" element={<CalculatorPage />} />
        <Route path="/recipes" element={<RecipesPage />} />
        <Route path="/recipes/:id" element={<RecipeDetailsPage />} />
        <Route path="/materials" element={<MaterialsPage />} />
        <Route path="/settings" element={<SettingsPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AppLayout>
  )
}

export default App
