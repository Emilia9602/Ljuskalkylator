import { useQuery } from "@tanstack/react-query"
import { getTemplates } from "../../services/template.service"

export const templatesQueryKey = ["templates"]

function useTemplates() {
    return useQuery({
        queryKey: templatesQueryKey,
        queryFn: () => getTemplates(),
    })
}

export default useTemplates