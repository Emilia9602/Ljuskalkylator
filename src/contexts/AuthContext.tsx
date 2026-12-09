import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react"
import type { Session } from "@supabase/supabase-js"
import { supabase } from "../lib/supabase"

type UserRole = "owner" | "teacher" | null

type AuthContextType = {
    session: Session | null
    role: UserRole
    loading: boolean
    signIn: (
        email: string,
        password: string
    ) => Promise<{ error: string | null }>
    signOut: () => Promise<{ error: string | null }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

type AuthProviderProps = {
    children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [session, setSession] = useState<Session | null>(null)
    const [role, setRole] = useState<UserRole>(null)
    const [authLoading, setAuthLoading] = useState(true)
    const [roleLoading, setRoleLoading] = useState(true)

    // Hämta och bevaka användarens session
    useEffect(() => {
        let mounted = true

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, newSession) => {
            if (!mounted) return

            setSession(newSession)
            setAuthLoading(false)
        })

        const loadSession = async () => {
            const { data, error } = await supabase.auth.getSession()

            if (!mounted) return

            if (error) {
                console.error("Kunde inte hämta session:", error)
            }

            setSession(data.session)
            setAuthLoading(false)
        }

        loadSession()

        return () => {
            mounted = false
            subscription.unsubscribe()
        }
    }, [])

    // Hämta användarens roll
    useEffect(() => {
        if (authLoading) return

        if (!session) {
            setRole(null)
            setRoleLoading(false)
            return
        }

        let active = true

        const loadRole = async () => {
            setRoleLoading(true)

            const { data, error } = await supabase
                .from("user_roles")
                .select("role")
                .eq("user_id", session.user.id)
                .maybeSingle()

            if (!active) return

            if (error) {
                console.error("Kunde inte hämta användarroll:", error)
                setRole(null)
            } else if (data?.role === "owner" || data?.role === "teacher") {
                setRole(data.role)
            } else {
                setRole(null)
            }

            setRoleLoading(false)
        }

        loadRole()

        return () => {
            active = false
        }
    }, [session, authLoading])

    const signIn = async (email: string, password: string) => {
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        })

        return {
            error: error?.message ?? null,
        }
    }

    const signOut = async () => {
        const { error } = await supabase.auth.signOut()

        return {
            error: error?.message ?? null,
        }
    }

    return (
        <AuthContext.Provider
            value={{
                session,
                role,
                loading: authLoading || roleLoading,
                signIn,
                signOut,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)

    if (!context) {
        throw new Error("useAuth måste användas inom en AuthProvider")
    }

    return context
}
