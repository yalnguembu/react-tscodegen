// Use Hook Template
export const STORE_GEN_TEMPLATE = `import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { z } from 'zod'
import { zSearch{{entityName}}Request, zSearch{{entityName}}Response } from '@/shared/api/zod.gen'
import { SortDirection } from '@/shared/enums/data-grid'

// Types
type Search{{entityName}}Request = z.infer<typeof zSearch{{entityName}}Request>
type Search{{entityName}}Response = z.infer<typeof zSearch{{entityName}}Response>

export interface {{entityName}}Filters extends Omit<Search{{entityName}}Request, 'pageNumber' | 'pageSize' | 'sortBy' | 'sortDirection'> {
  // Additional filter properties if needed
}

export interface {{entityName}}State {
  {{camelCaseTag}}s: Search{{entityName}}Response[]
  selected{{entityName}}: Search{{entityName}}Response | null
  selected{{entityName}}s: string[]
  currentPage: number
  pageSize: number
  totalItems: number
  totalPages: number

  sortBy: string | null
  sortDirection: SortDirection | null

  filters: {{entityName}}Filters
  // You can add additional {{camelCaseTag}} state properties here if needed
  isLoading: boolean
  isSearching: boolean
  isCreating: boolean
  isUpdating: boolean
  isDeleting: boolean
  error: string | null

  // View State
  viewMode: 'grid' | 'list'
  isFilterCollapsed: boolean
  selectedRows: string[]
}

export interface {{entityName}}Actions {
  // Data Actions
  set{{entityName}}: ({{camelCaseTag}}: Search{{entityName}}Response[]) => void
  addItem: (item: Search{{entityName}}Response) => void
  updateItem: (id: string, item: Partial<Search{{entityName}}Response>) => void
  removeItem: (id: string) => void
  setSelectedItem: (item: Search{{entityName}}Response | null) => void

  setCurrentPage: (page: number) => void
  setPageSize: (size: number) => void
  setPaginationData: (total: number, totalPages: number) => void

  setSorting: (sortBy: string | null, direction: SortDirection | null) => void

  setFilters: (filters: Partial<{{entityName}}Filters>) => void
  clearFilters: () => void

  setSelected{{entityName}}s: (ids: string[]) => void
  select{{entityName}}: (id: string) => void
  deselect{{entityName}}: (id: string) => void
  selectAll{{entityName}}s: () => void
  clearSelection: () => void

  setLoading: (loading: boolean) => void
  setSearching: (searching: boolean) => void
  setCreating: (creating: boolean) => void
  setUpdating: (updating: boolean) => void
  setDeleting: (deleting: boolean) => void

  setError: (error: string | null) => void

  setViewMode: (mode: 'grid' | 'list') => void
  toggleFilter: () => void
  setSelectedRows: (rows: string[]) => void

  reset: () => void
}

export type {{entityName}}Store = {{entityName}}State & {{entityName}}Actions

const initialState: {{entityName}}State = {
  {{camelCaseTag}}s: [],
  selected{{entityName}}: null,
  selected{{entityName}}s: [],

  currentPage: 1,
  pageSize: 10,
  totalItems: 0,
  totalPages: 0,

  sortBy: 'createdAt',
  sortDirection: SortDirection.DESC,

  filters: {},

  isLoading: false,
  isSearching: false,
  isCreating: false,
  isUpdating: false,
  isDeleting: false,
  error: null,

  viewMode: 'list',
  isFilterCollapsed: false,
  selectedRows: [],
}

export const use{{entityName}}Store = create<{{entityName}}Store>()(
  devtools(
    immer((set) => ({
      ...initialState,

      set{{entityName}}: ({{camelCaseTag}}) =>
        set((state: {{entityName}}State) => {
          state.{{camelCaseTag}}s = {{camelCaseTag}}
        }),

      addItem: (item) =>
        set((state: {{entityName}}State) => {
          state.{{camelCaseTag}}s.unshift(item)
          state.totalItems += 1
        }),

      updateItem: (id, updates) =>
        set((state: {{entityName}}State) => {
          const index = state.{{camelCaseTag}}s.findIndex((item) => item.id === id)
          if (index !== -1) {
            state.{{camelCaseTag}}s[index] = { ...state.{{camelCaseTag}}s[index], ...updates }
          }
        }),

      removeItem: (id) =>
        set((state: {{entityName}}State) => {
          state.{{camelCaseTag}}s = state.{{camelCaseTag}}s.filter((item) => item.id !== id)
          state.selected{{entityName}}s = state.selected{{entityName}}s.filter((selectedId) => selectedId !== id)
          state.selectedRows = state.selectedRows.filter((selectedId) => selectedId !== id)
          state.totalItems -= 1
        }),

      setSelectedItem: (item) =>
        set((state: {{entityName}}State) => {
          state.selected{{entityName}} = item
        }),

      setCurrentPage: (page) =>
        set((state: {{entityName}}State) => {
          state.currentPage = page
        }),

      setPageSize: (size) =>
        set((state: {{entityName}}State) => {
          state.pageSize = size
          state.currentPage = 1 // Reset to first page
        }),

      setPaginationData: (total, totalPages) =>
        set((state: {{entityName}}State) => {
          state.totalItems = total
          state.totalPages = totalPages
        }),

      setSorting: (sortBy, direction) =>
        set((state: {{entityName}}State) => {
          state.sortBy = sortBy
          state.sortDirection = direction
        }),

      setFilters: (newFilters) =>
        set((state: {{entityName}}State) => {
          state.filters = { ...state.filters, ...newFilters }
          state.currentPage = 1 // Reset to first page when filtering
        }),

      clearFilters: () =>
        set((state: {{entityName}}State) => {
          state.filters = {}
          state.currentPage = 1
        }),

      setSelected{{entityName}}s: (ids) =>
        set((state: {{entityName}}State) => {
          state.selected{{entityName}}s = ids
        }),

      select{{entityName}}: (id) =>
        set((state: {{entityName}}State) => {
          if (!state.selected{{entityName}}s.includes(id)) {
            state.selected{{entityName}}s.push(id)
          }
        }),

      deselect{{entityName}}: (id) =>
        set((state: {{entityName}}State) => {
          state.selected{{entityName}}s = state.selected{{entityName}}s.filter((selectedId) => selectedId !== id)
        }),

      selectAll{{entityName}}s: () =>
        set((state: {{entityName}}State) => {
          state.selected{{entityName}}s = state.{{camelCaseTag}}s.map((item) => item.id).filter((id): id is string => Boolean(id))
        }),

      clearSelection: () =>
        set((state: {{entityName}}State) => {
          state.selected{{entityName}}s = []
          state.selectedRows = []
        }),

      setLoading: (loading) =>
        set((state: {{entityName}}State) => {
          state.isLoading = loading
        }),

      setSearching: (searching) =>
        set((state: {{entityName}}State) => {
          state.isSearching = searching
        }),

      setCreating: (creating) =>
        set((state: {{entityName}}State) => {
          state.isCreating = creating
        }),

      setUpdating: (updating) =>
        set((state: {{entityName}}State) => {
          state.isUpdating = updating
        }),

      setDeleting: (deleting) =>
        set((state: {{entityName}}State) => {
          state.isDeleting = deleting
        }),

      setError: (error) =>
        set((state: {{entityName}}State) => {
          state.error = error
        }),

      setViewMode: (mode) =>
        set((state: {{entityName}}State) => {
          state.viewMode = mode
        }),

      toggleFilter: () =>
        set((state: {{entityName}}State) => {
          state.isFilterCollapsed = !state.isFilterCollapsed
        }),

      setSelectedRows: (rows) =>
        set((state: {{entityName}}State) => {
          state.selectedRows = rows
          state.selected{{entityName}}s = rows
        }),

      reset: () =>
        set((state: {{entityName}}State) => {
          Object.assign(state, initialState)
        }),
    })),
    {
      name: '{{camelCaseTag}}-store',
    },
  ),
)
`
