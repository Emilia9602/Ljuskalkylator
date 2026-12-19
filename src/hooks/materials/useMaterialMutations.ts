import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
    archiveMaterial,
    createMaterial,
    deleteMaterial,
    restoreMaterial,
    updateMaterial,
} from "../../services/material.service"
import type {
    MaterialInsert,
    MaterialUpdate,
} from "../../types/material.types"
import { materialsQueryKey } from "./useMaterials"

export function useCreateMaterial() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (values: MaterialInsert) => createMaterial(values),
        onSuccess: () =>
            queryClient.invalidateQueries({
                queryKey: materialsQueryKey,
            }),
    })
}

export function useUpdateMaterial() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            id,
            values,
        }: {
            id: string
            values: MaterialUpdate
        }) => updateMaterial(id, values),
        onSuccess: () =>
            queryClient.invalidateQueries({
                queryKey: materialsQueryKey,
            }),
    })
}

export function useArchiveMaterial() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: string) => archiveMaterial(id),
        onSuccess: () =>
            queryClient.invalidateQueries({
                queryKey: materialsQueryKey,
            }),
    })
}

export function useRestoreMaterial() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: string) => restoreMaterial(id),
        onSuccess: () =>
            queryClient.invalidateQueries({
                queryKey: materialsQueryKey,
            }),
    })
}

export function useDeleteMaterial() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: string) => deleteMaterial(id),
        onSuccess: () =>
            queryClient.invalidateQueries({
                queryKey: materialsQueryKey,
            }),
    })
}