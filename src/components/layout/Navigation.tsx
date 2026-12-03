import { NavLink } from "react-router-dom"

const NAV_LINKS = [
    { label: "Översikt", path: "/" },
    { label: "Recept\u00ADkalkylator", path: "/calculator" },
    { label: "Mina recept", path: "/recipes" },
    { label: "Materialregister", path: "/materials" },
    { label: "Inställningar", path: "/settings" },
]

function Navigation() {
    return (
        <nav
            aria-label="Huvudmeny"
            className="w-full rounded-2xl border border-[#D9BE95]/40 bg-icon-default-bg p-2 shadow-sm lg:w-auto"
        >
            <ul className="grid grid-cols-6 gap-2 lg:flex lg:items-center">
                {NAV_LINKS.map((link, index) => (
                    <li
                        key={link.path}
                        className={`${index < 3 ? "col-span-2" : "col-span-3"
                            } lg:col-span-1`}
                    >
                        <NavLink
                            to={link.path}
                            end={link.path === "/"}
                            className={({ isActive }) =>
                                `flex min-h-12 items-center justify-center rounded-xl border px-3 py-2 text-center text-xs font-semibold leading-tight transition-colors sm:text-sm ${isActive
                                    ? "border-[#C8A97E] bg-accent-light text-foreground shadow-sm"
                                    : "border-[#D9BE95]/40 bg-[#F8F4EC] text-foreground hover:bg-[#E8D8C0]"
                                } focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`
                            }
                        >
                            {link.label}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    )
}

export default Navigation