// Use Hook Template
export const USE_HOOK_GEN_TEMPLATE = `import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import { use{{entityName}}Store } from "../stores/{{camelCaseTag}}Store"
import { toast } from "sonner"
import { post{{entityName}}sMutation, put{{entityName}}sByIdMutation, delete{{entityName}}sByIdMutation, get{{entityName}}sByIdOptions, get{{entityName}}sOptions, get{{entityName}}sQueryKey } from "@/shared/api/@tanstack/react-query.gen"
import { handleRequestError } from "@/shared/lib/errorHandling"

export const use{{entityName}} = () => {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const store = use{{entityName}}Store()

  const queryKeys = {
    getAllItems: get{{entityName}}sQueryKey({ query: { page: store.currentPage, per_page: store.pageSize, ...store.filters } }),
  }

  const getAllItemsQuery = () =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useQuery({
      ...get{{entityName}}sOptions({ query: { page: store.currentPage, per_page: store.pageSize, ...store.filters } }),
      select: (data) => {
        if (data.data) {
          const total = (data.meta?.total || data.data.length) as number
          const totalPages = Math.ceil(total / store.pageSize)
          store.setPaginationData(total, totalPages)
        }
        return data
      },
      refetchOnReconnect: true,
      refetchOnMount: true,
    })

  const getItemByIdQuery = (id: number) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useQuery({
      ...get{{entityName}}sByIdOptions({ path: { id } }),
      staleTime: 5 * 60 * 1000,
      select: (data) => {
        if (data.data) {
          store.setSelectedItem(data.data)
        }
        return data
      },
    })

  const createItemMutation = useMutation({
    ...post{{entityName}}sMutation(),
    onMutate: () => {
      store.setCreating(true)
      store.setError(null)
    },
    onSuccess: () => {
      toast.success(t("{{camelCaseTag}}s.messages.create.success"))
      queryClient.invalidateQueries({ queryKey: queryKeys.getAllItems })
      getAllItemsQuery()
    },
    onError: (error) => {
      const toastMessage = error.message || t("{{camelCaseTag}}s.messages.create.error")
      store.setError(toastMessage)
      toast.error(toastMessage)
      handleRequestError(error, {
        toastMessage,
        showToast: true,
      })
    },
    onSettled: () => {
      store.setCreating(false)
    },
  })

  const updateItemMutation = useMutation({
    ...put{{entityName}}sByIdMutation(),
    onMutate: () => {
      store.setUpdating(true)
      store.setError(null)
    },
    onSuccess: () => {
      toast.success(t("{{camelCaseTag}}s.messages.update.success"))
      queryClient.invalidateQueries({ queryKey: queryKeys.getAllItems })
    },
    onError: (error) => {
      const message = error.message || t("{{camelCaseTag}}s.messages.update.error")
      store.setError(message)
      toast.error(message)
      handleRequestError(error, {})
    },
    onSettled: () => {
      store.setUpdating(false)
    },
  })

  const deleteItemMutation = useMutation({
    ...delete{{entityName}}sByIdMutation(),
    onMutate: () => {
      store.setDeleting(true)
      store.setError(null)
    },
    onSuccess: () => {
      toast.success(t("{{camelCaseTag}}s.messages.delete.success"))
      queryClient.invalidateQueries({ queryKey: queryKeys.getAllItems })
    },
    onError: (error) => {
      const message = error.message || t("users.messages.delete.error")
      store.setError(message)
      toast.error(message)
      handleRequestError(error, {})
    },
    onSettled: () => {
      store.setDeleting(false)
    },
  })

  return {
    ...store,
    createItemMutation,
    updateItemMutation,
    deleteItemMutation,
    getItemByIdQuery,
    getAllItemsQuery,
  }
}
`
