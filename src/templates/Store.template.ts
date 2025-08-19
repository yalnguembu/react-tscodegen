// Use Hook Template
export const STORE_GEN_TEMPLATE = `import { create } from "zustand"
import { devtools, persist } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"
import { z } from "zod"
import { z{{entityName}}Resource } from "@/shared/api/zod.gen"
import { SortDirection } from "@/shared/enums/data-grid"
import { Get{{entityName}}sData } from "@/shared/api/types.gen"

type Search{{entityName}}Response = z.infer<typeof z{{entityName}}Resource>

export type {{entityName}}Filters = Get{{entityName}}sData["query"]

export interface {{entityName}}State {
  selectedItem: Search{{entityName}}Response | null
  selectedItems: number[]
  currentPage: number
  pageSize: number
  totalItems: number
  totalPages: number
  sortBy: string | null
  sortDirection: SortDirection | null
  filters: {{entityName}}Filters
  isLoading: boolean
  isSearching: boolean
  isCreating: boolean
  isUpdating: boolean
  isDeleting: boolean
  showCreateModal: boolean
  showDetailsModal: boolean
  showEditModal: boolean
  showDeleteModal: boolean
  error: string | null
  viewMode: "grid" | "list"
  isFilterCollapsed: boolean
  selectedRows: number[]
  columnsVisible: string[]
}

export interface {{entityName}}Actions {
  setSelectedItem: (item: Search{{entityName}}Response | null) => void
  setCurrentPage: (page: number) => void
  setPageSize: (size: number) => void
  setPaginationData: (total: number, totalPages: number) => void
  setSorting: (sortBy: string | null, direction: SortDirection | null) => void
  setFilters: (filters: Partial<{{entityName}}Filters>) => void
  clearFilters: () => void
  setSelected{{entityName}}s: (ids: number[]) => void
  select{{entityName}}: (id: number) => void
  deselect{{entityName}}: (id: number) => void
  clearSelection: () => void
  setLoading: (loading: boolean) => void
  setSearching: (searching: boolean) => void
  setCreating: (creating: boolean) => void
  setUpdating: (updating: boolean) => void
  setDeleting: (deleting: boolean) => void
  setError: (error: string | null) => void
  setShowDetailsModal: (show: boolean) => void
  setShowCreateModal: (show: boolean) => void
  setShowDeleteModal: (show: boolean) => void
  setShowEditModal: (show: boolean) => void
  setViewMode: (mode: "grid" | "list") => void
  toggleFilter: () => void
  setSelectedRows: (rows: number[]) => void
  setColumnsVisible: (column: string[]) => void
  reset: () => void
}

export type {{entityName}}Store = {{entityName}}State & {{entityName}}Actions

const initialState: {{entityName}}State = {
  selectedItem: null,
  selectedItems: [],
  currentPage: 1,
  pageSize: 10,
  totalItems: 0,
  totalPages: 0,
  sortBy: "createdAt",
  sortDirection: SortDirection.DESC,
  filters: {},
  isLoading: false,
  isSearching: false,
  isCreating: false,
  isUpdating: false,
  isDeleting: false,
  error: null,
  viewMode: "list",
  isFilterCollapsed: true,
  selectedRows: [],
  showCreateModal: false,
  showDetailsModal: false,
  showEditModal: false,
  showDeleteModal: false,
  columnsVisible: [],
}

export const use{{entityName}}Store = create<{{entityName}}Store>()(
  persist(
    devtools(
      immer((set) => ({
        ...initialState,
        setSelectedItem: (item) =>
          set((state: {{entityName}}State) => {
            state.selectedItem = item
          }),
        setCurrentPage: (page) =>
          set((state: {{entityName}}State) => {
            state.currentPage = page
          }),
        setPageSize: (size) =>
          set((state: {{entityName}}State) => {
            state.pageSize = size
            state.currentPage = 1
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
            state.currentPage = 1
          }),
        clearFilters: () =>
          set((state: {{entityName}}State) => {
            state.filters = {}
            state.currentPage = 1
          }),
        setSelected{{entityName}}s: (ids) =>
          set((state: {{entityName}}State) => {
            state.selectedItems = ids
          }),
        select{{entityName}}: (id) =>
          set((state: {{entityName}}State) => {
            if (!state.selectedItems.includes(id)) {
              state.selectedItems.push(id)
            }
          }),
        setColumnsVisible: (columns: string[]) =>
          set((state: {{entityName}}State) => {
            state.columnsVisible = columns
          }),
        deselect{{entityName}}: (id) =>
          set((state: {{entityName}}State) => {
            state.selectedItems = state.selectedItems.filter((selectedId) => selectedId !== id)
          }),
        clearSelection: () =>
          set((state: {{entityName}}State) => {
            state.selectedItems = []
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
            state.selectedItems = rows
          }),
        setShowCreateModal: (show: boolean) =>
          set((state: {{entityName}}State) => {
            state.showCreateModal = show
          }),
        setShowDetailsModal: (show: boolean) =>
          set((state: {{entityName}}State) => {
            state.showCreateModal = show
          }),
        setShowEditModal: (show: boolean) =>
          set((state: {{entityName}}State) => {
            state.showEditModal = show
          }),
        setShowDeleteModal: (show: boolean) =>
          set((state: {{entityName}}State) => {
            state.showDeleteModal = show
          }),
        reset: () =>
          set((state: {{entityName}}State) => {
            Object.assign(state, initialState)
          }),
      })),
    ),
    {
      name: "{{entityName}}-store",
      onRehydrateStorage: () => (state) => {
        if (!state) return
        if (state.isFilterCollapsed) {
          state.isFilterCollapsed = true
        }
        if (state.filters) {
          state.setFilters(state.filters)
        }
        if (state.error) {
          state.setError(state.error)
        }
        if (state.error) {
          state.setError(state.error)
        }
        if (state.currentPage) {
          state.setCurrentPage(state.currentPage)
        }
        if (state.pageSize) {
          state.setPageSize(state.pageSize)
        }
        if (state.sortDirection) {
          state.setSorting(state.sortBy, state.sortDirection)
        }
        if (state.viewMode) {
          state.setViewMode(state.viewMode)
        }
        if (state.showCreateModal) {
          state.setShowCreateModal(state.showCreateModal)
        }
        if (state.showCreateModal) {
          state.setShowCreateModal(state.showCreateModal)
        }
      },
    },
  ),
)

`
