import FormField from "../../ui/FormField"

interface MaterialConversionInfoProps {
    usesDensity: boolean
    usesContainerVolume: boolean
    density: string
    onDensityChange: (value: string) => void
    containerVolume: string
    onContainerVolumeChange: (value: string) => void
    isMissingDensity: boolean
    isMissingVolume: boolean
    fieldErrors: Record<string, string>
    fieldClass: (missing: boolean, hasError?: boolean) => string
}

function MaterialConversionInfo({
    usesDensity,
    usesContainerVolume,
    density,
    onDensityChange,
    containerVolume,
    onContainerVolumeChange,
    isMissingDensity,
    isMissingVolume,
    fieldErrors,
    fieldClass,
}: MaterialConversionInfoProps) {
    return (
        <>
            {usesDensity && (
                <div>
                    <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-accent">
                        Volymberäkning
                    </p>

                    <FormField
                        id="material-density"
                        label="Densitet (g/ml)"
                    >
                        <input
                            id="material-density"
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={density}
                            onChange={(event) =>
                                onDensityChange(event.target.value)
                            }
                            placeholder="Exempelvis 0,9"
                            aria-invalid={Boolean(fieldErrors.density)}
                            className={fieldClass(
                                isMissingDensity,
                                Boolean(fieldErrors.density)
                            )}
                        />

                        {fieldErrors.density && (
                            <p className="text-xs text-danger">
                                {fieldErrors.density}
                            </p>
                        )}

                        <p className="text-xs leading-relaxed text-muted">
                            Används för att räkna om mellan gram och
                            milliliter. Lämna tomt om den inte är känd.
                            Inget standardvärde används, och
                            ml-beräkningar blir då inte tillgängliga
                            i recepten.
                        </p>
                    </FormField>
                </div>
            )}

            {usesContainerVolume && (
                <div>
                    <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-accent">
                        Behållaruppgifter
                    </p>

                    <FormField
                        id="material-volume"
                        label="Volym per behållare (ml)"
                    >
                        <input
                            id="material-volume"
                            type="number"
                            min="1"
                            step="1"
                            value={containerVolume}
                            onChange={(event) =>
                                onContainerVolumeChange(event.target.value)
                            }
                            placeholder="Exempelvis 180"
                            aria-invalid={Boolean(fieldErrors.volume)}
                            className={fieldClass(
                                isMissingVolume,
                                Boolean(fieldErrors.volume)
                            )}
                        />

                        {fieldErrors.volume && (
                            <p className="text-xs text-danger">
                                {fieldErrors.volume}
                            </p>
                        )}

                        <p className="text-xs leading-relaxed text-muted">
                            Hämtas automatiskt till receptkalkylatorn
                            när behållaren väljs. Utan volym kan
                            fyllnadsgrad, viktförslag och fördelning av
                            total mängd inte räknas.
                        </p>
                    </FormField>
                </div>
            )}
        </>
    )
}

export default MaterialConversionInfo
