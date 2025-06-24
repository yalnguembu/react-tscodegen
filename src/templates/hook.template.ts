// Use Hook Template
export const USE_HOOK_GEN_TEMPLATE = `import { useEffect, useRef } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'
import { use{{entityName}}Store } from '../stores/{{camelCaseTag}}Store'
import { SortDirection } from '@/shared/enums/data-grid'
import {
  postApi{{entityName}}SearchMutation,
  getApi{{entityName}}DropdownOptions,
  postApi{{entityName}}Mutation,
  putApi{{entityName}}Mutation,
  deleteApi{{entityName}}ByIdMutation,
  getApi{{entityName}}DetailByIdOptions,
} from '@/shared/api/@tanstack/react-query.gen'

export const {{camelCaseTag}}QueryKeys = {
  all: ['{{camelCaseTag}}'] as const,
  lists: () => [...{{camelCaseTag}}QueryKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...{{camelCaseTag}}QueryKeys.lists(), { filters }] as const,
  details: () => [...{{camelCaseTag}}QueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...{{camelCaseTag}}QueryKeys.details(), id] as const,
  dropdown: (params?: Record<string, any>) => [...{{camelCaseTag}}QueryKeys.all, 'dropdown', { params }] as const,
}

export const use{{entityName}} = () => {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const store = use{{entityName}}Store()
  const hasInitialized = useRef(false)
  const tc = (key: string, options?: any) => t(key as any, options)

  const search{{entityName}}sMutation = useMutation({
    ...postApi{{entityName}}SearchMutation(),
    onMutate: (data) => {
      store.setLoading(true)
      store.setError(null)
    },
    onSuccess: (data) => {
      if (data.success && data.data) {
        const items = Array.isArray(data.data) ? data.data : []
        store.set{{entityName}}(items)
        const total = (data.metadata?.totalItems || items.length) as number
        const totalPages = Math.ceil(total / store.pageSize)
        store.setPaginationData(total, totalPages)
      }
    },
    onError: (error) => {
      const message = error.message || tc('{{camelCaseTag}}.messages.search.error')
      store.setError(message)
      toast.error(message)
    },
    onSettled: () => {
      store.setLoading(false)
    },
  })

  const search{{entityName}}s = () => {
    const searchParams = {
      pageNumber: store.currentPage,
      pageSize: store.pageSize,
      sortBy: store.sortBy || undefined,
      sortDirection: store.sortDirection || undefined,
      ...store.filters,
    }
    search{{entityName}}sMutation.mutate({ body: searchParams })
  }

  const get{{entityName}}Query = (id: string) =>
    useQuery({
      ...getApi{{entityName}}DetailByIdOptions({ path: { id } }),
      enabled: !!id,
      staleTime: 5 * 60 * 1000,
      select: (data) => {
        if (data.success && data.data) {
          store.setSelectedItem(data.data)
        }
        return data
      },
    })

  const dropdownQuery = useQuery({
    ...getApi{{entityName}}DropdownOptions(),
    enabled: false,
    staleTime: 10 * 60 * 1000,
  })

  useEffect(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true
      setTimeout(() => {
        search{{entityName}}s()
      }, 0)
    }
  }, [])

  const create{{entityName}}Mutation = useMutation({
    ...postApi{{entityName}}Mutation(),
    onMutate: () => {
      store.setLoading(true)
      store.setError(null)
    },
    onSuccess: () => {
      toast.success(tc('{{camelCaseTag}}.messages.create.success'))
      queryClient.invalidateQueries({ queryKey: {{camelCaseTag}}QueryKeys.lists() })
      search{{entityName}}s()
    },
    onError: (error) => {
      const message = error.message || tc('{{camelCaseTag}}.messages.create.error')
      store.setError(message)
      toast.error(message)
    },
    onSettled: () => {
      store.setLoading(false)
    },
  })

  const onCreate{{entityName}} = (data: any) => {
    create{{entityName}}Mutation.mutate({ body: data })
  }

  const update{{entityName}}Mutation = useMutation({
    ...putApi{{entityName}}Mutation(),
    onMutate: () => {
      store.setLoading(true)
      store.setError(null)
    },
    onSuccess: (result, variables) => {
      toast.success(tc('{{camelCaseTag}}.messages.update.success'))
      queryClient.invalidateQueries({ queryKey: {{camelCaseTag}}QueryKeys.lists() })
      if (result.success && variables.body?.id) {
        store.updateItem(variables.body.id, variables.body)
      }
    },
    onError: (error) => {
      const message = error.message || tc('{{camelCaseTag}}.messages.update.error')
      store.setError(message)
      toast.error(message)
    },
    onSettled: () => {
      store.setLoading(false)
    },
  })

  const onUpdate{{entityName}} = (data: any) => {
    update{{entityName}}Mutation.mutate({ body: data })
  }

  const delete{{entityName}}Mutation = useMutation({
    ...deleteApi{{entityName}}ByIdMutation(),
    onMutate: () => {
      store.setLoading(true)
      store.setError(null)
    },
    onSuccess: (_, variables) => {
      toast.success(tc('{{camelCaseTag}}.messages.delete.success'))
      queryClient.invalidateQueries({ queryKey: {{camelCaseTag}}QueryKeys.lists() })
      if (variables.path?.id) {
        store.removeItem(variables.path.id)
      }
    },
    onError: (error) => {
      const message = error.message || tc('{{camelCaseTag}}.messages.delete.error')
      store.setError(message)
      toast.error(message)
    },
    onSettled: () => {
      store.setLoading(false)
    },
  })

  const onDelete{{entityName}} = (id: string) => {
    delete{{entityName}}Mutation.mutate({ path: { id } })
  }

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      const results = await Promise.allSettled(
        ids.map((id) =>
          deleteApi{{entityName}}ByIdMutation().mutationFn!({
            path: { id },
            query: { deletionReason: tc('{{camelCaseTag}}.bulk.deleteReason') },
          })
        )
      )
      return results
    },
    onMutate: () => {
      store.setLoading(true)
      store.setError(null)
    },
    onSuccess: (results, variables) => {
      const successCount = results.filter((r) => r.status === 'fulfilled').length
      const failureCount = results.filter((r) => r.status === 'rejected').length
      if (successCount > 0) {
        toast.success(tc('{{camelCaseTag}}.messages.delete.success', { count: successCount }))
        queryClient.invalidateQueries({ queryKey: {{camelCaseTag}}QueryKeys.lists() })
        variables.forEach((id: string) => store.removeItem(id))
        store.clearSelection()
      }
      if (failureCount > 0) {
        toast.error(tc('{{camelCaseTag}}.bulk.partialError', { count: failureCount }))
      }
    },
    onError: (error) => {
      const message = error.message || tc('{{camelCaseTag}}.bulk.deleteError')
      store.setError(message)
      toast.error(message)
    },
    onSettled: () => {
      store.setLoading(false)
    },
  })

  const delete{{entityName}} = (id: string) => {
    onDelete{{entityName}}(id)
  }

  const search = () => {
    search{{entityName}}s()
  }
  const changePage = (page: number) => {
    store.setCurrentPage(page)
    search{{entityName}}s()
  }
  const changePageSize = (size: number) => {
    store.setPageSize(size)
    search{{entityName}}s()
  }
  const changeSort = (sortBy: string | null, direction: SortDirection | null) => {
    store.setSorting(sortBy, direction)
    search{{entityName}}s()
  }
  const applyFilters = (filters: Partial<typeof store.filters>) => {
    store.setFilters(filters)
    search{{entityName}}s()
  }
  const clearFilters = () => {
    store.clearFilters()
    search{{entityName}}s()
  }
  const refreshData = () => {
    search{{entityName}}s()
  }
  const enableDropdownQuery = () => {
    dropdownQuery.refetch()
  }

  return {
    ...store,
    searchMutation: search{{entityName}}sMutation,
    createMutation: create{{entityName}}Mutation,
    updateMutation: update{{entityName}}Mutation,
    deleteMutation: delete{{entityName}}Mutation,
    bulkDeleteMutation,
    dropdownQuery,
    get{{entityName}}Query,
    search{{entityName}}s,
    onCreate{{entityName}},
    onUpdate{{entityName}},
    onDelete{{entityName}},
    search,
    changePage,
    changePageSize,
    changeSort,
    applyFilters,
    clearFilters,
    refreshData,
    enableDropdownQuery,
    delete{{entityName}},
    hasData: store.{{camelCaseTag}}s.length > 0,
    hasSelection: store.selectedRows.length > 0,
    isLoading: search{{entityName}}sMutation.isPending || store.isLoading,
    isError: search{{entityName}}sMutation.isError,
    error: search{{entityName}}sMutation.error || store.error,
  }
}
`