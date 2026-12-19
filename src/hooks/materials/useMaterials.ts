import { useQuery } from "@tanstack/react-query"
import { getMaterials } from "../../services/material.service"

export const materialsQueryKey = ["materials"]

function useMaterials() {
    return useQuery({
        queryKey: materialsQueryKey,
        queryFn: () => getMaterials(true),
    })
}

export default useMaterials