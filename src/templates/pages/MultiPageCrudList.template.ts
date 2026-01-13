export const MULTI_PAGE_CRUD_LIST_TEMPLATE = `import { useNavigate } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { StandardListPageLayout } from "@/shared/components/layouts/ListPageLayout"
import { ListPageHeader } from "@/shared/components/ListPageHeader"
import { BaseFilter } from "@/shared/components/filter"
import { Search{{entityName}}Request } from "@/shared/api/types.gen"
import { zSearch{{entityName}}Request } from "@/shared/api/zod.gen"
import { {{entityName}}DataGrid } from "../components/{{entityName}}DataGrid"
import { use{{entityName}}List } from "../hooks/use{{entityName}}List"
import { use{{entityName}}Mutations } from "../hooks/use{{entityName}}Mutations"

export function {{entityName}}sListPage() {
  const navigate = useNavigate()
  const { t } = useTranslation()

  const {
    {{camelCaseTag}}s,
    paginationMetadata,
    isLoading,
    viewMode,
    selectedRows,
    sortBy,
    sortDirection,
    setViewMode,
    setSelectedRows,
    clearSelection,
    changePage,
    changePageSize,
    changeSort,
    applyFilters,
    clearFilters,
    refreshData,
  } = use{{entityName}}List()

  const { deleteMutation, bulkDeleteMutation } = use{{entityName}}Mutations()

  const handleCreate = () => {
    navigate({ to: \`/{{camelCaseTag}}/add\` })
  }

  const handlePageChange = (page: number, size: number) => {
    changePage(page)
    changePageSize(size)
  }

  return (
    <StandardListPageLayout
      header={
        <ListPageHeader
          title={t("{{camelCaseTag}}.title")}
          addButtonText={t("{{camelCaseTag}}.actions.add")}
          breadcrumbs={[{ label: t("navigation.dashboard"), href: "/dashboard" }, { label: t("{{camelCaseTag}}.title") }]}
          onCreate={handleCreate}
        />
      }
      filter={
        <BaseFilter<Search{{entityName}}Request>
          schema={zSearch{{entityName}}Request}
          onFilter={(f) => { applyFilters(f); clearSelection(); }}
          onReset={() => { clearFilters(); clearSelection(); }}
          viewMode={viewMode}
          setViewMode={setViewMode}
          refreshData={refreshData}
          isLoading={isLoading}
          hasSelection={(selectedRows?.length ?? 0) > 0}
          selectedRows={selectedRows ?? []}
          selectionCount={selectedRows?.length ?? 0}
          fieldTranslationPrefix="{{camelCaseTag}}"
        />
      }
      content={
        <{{entityName}}DataGrid
          {{camelCaseTag}}s={{{camelCaseTag}}s}
          paginationMetadata={paginationMetadata}
          isLoading={isLoading}
          viewMode={viewMode}
          selectedRows={selectedRows}
          onSelectionChange={setSelectedRows}
          onPageChange={handlePageChange}
          onSortChange={changeSort}
          onDelete={(id) => deleteMutation.mutate({ path: { id } })}
          onBulkDelete={() => bulkDeleteMutation.mutate(selectedRows)}
          isDeleting={deleteMutation.isPending || bulkDeleteMutation.isPending}
          sortBy={sortBy}
          sortDirection={sortDirection}
        />
      }
    />
  )
}
`

export default MULTI_PAGE_CRUD_LIST_TEMPLATE
