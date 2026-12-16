import {
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query"
import {
    createTemplate,
    deleteTemplate,
    getTemplates,
    renameTemplate,
    updateTemplate,
    type TemplateIngredientInput,
    type TemplateSaveInput,
} from "../../services/template.service"

export const templatesQueryKey = ["templates"]

function useTemplates() {
    const queryClient = useQueryClient()

    const templatesQuery = useQuery({
        queryKey: templatesQueryKey,
        queryFn: getTemplates,
    })

    const createTemplateMutation = useMutation({
        mutationFn: ({
            template,
            ingredients,
        }: {
            template: TemplateSaveInput
            ingredients: TemplateIngredientInput[]
        }) => createTemplate(template, ingredients),
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: templatesQueryKey,
            })
        },
    })

    const updateTemplateMutation = useMutation({
        mutationFn: ({
            id,
            template,
            ingredients,
        }: {
            id: string
            template: TemplateSaveInput
            ingredients: TemplateIngredientInput[]
        }) => updateTemplate(id, template, ingredients),
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: templatesQueryKey,
            })
        },
    })

    const renameTemplateMutation = useMutation({
        mutationFn: ({
            id,
            name,
        }: {
            id: string
            name: string
        }) => renameTemplate(id, name),
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: templatesQueryKey,
            })
        },
    })

    const deleteTemplateMutation = useMutation({
        mutationFn: (id: string) => deleteTemplate(id),
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: templatesQueryKey,
            })
        },
    })

    return {
        ...templatesQuery,
        createTemplateMutation,
        updateTemplateMutation,
        renameTemplateMutation,
        deleteTemplateMutation,
    }
}

export default useTemplates
