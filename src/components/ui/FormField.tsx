import type { ReactNode } from "react"

interface FormFieldProps {
    id: string
    label: string
    children: ReactNode
    required?: boolean
    className?: string
    labelClassName?: string
}

function FormField({
    id,
    label,
    children,
    required = false,
    className = "",
    labelClassName = "text-xs font-semibold uppercase tracking-wide text-accent",
}: FormFieldProps) {
    return (
        <div className={`flex min-w-0 flex-col gap-2 ${className}`}>
            <label htmlFor={id} className={labelClassName}>
                {label}
                {required && (
                    <span className="text-danger"> *</span>
                )}
            </label>

            {children}
        </div>
    )
}

export default FormField