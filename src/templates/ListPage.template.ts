export const LIST_PAGE_GEN_TEMPLATE = `import { createFileRoute } from "@tanstack/react-router"
import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { StandardListPageLayout } from "@/shared/components/layouts/ListPageLayout"
import { ListPageHeader } from "@/shared/components/ListPageHeader"
// import { BaseFilter } from "@/shared/components/filter"
import { System{{entityName}}Request, System{{entityName}}Resource } from "@/shared/api/types.gen"
// import { Search{{entityName}}Request, zSearch{{entityName}}Request, Create{{entityName}}Request } from "@/shared/api/types.gen"
import { {{entityName}}CreateForm } from "@/features/{{camelCaseTag}}s/components/{{entityName}}CreateForm"
import { DataGrid } from "@/shared/components/data-grid/data-grid"
import { ACTION, DataGridColumnHeader, DataGridRowEntry, DataGridSort } from "@/shared/types"
import { SortDirection } from "@/shared/enums/data-grid"
import { Button } from "@/shared/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/components/ui/dropdown-menu"
import { MoreHorizontal, Eye, Edit, Trash2 } from "lucide-react"
import { use{{entityName}} } from "@/features/{{camelCaseTag}}s/hooks/use{{entityName}}Queries"
import { {{entityName}}EditForm } from "@/features/{{camelCaseTag}}s/components/{{entityName}}EditForm"
import { CommonDataGridEntry } from "@/shared/components/data-grid/adapters/common"
import { use{{entityName}}Store } from "@/features/{{camelCaseTag}}s/stores/{{camelCaseTag}}Store"
import { Alert } from "@/shared/components/ui/alert"
import DetailsModal from "@/shared/components/DetailsModal"
// import { Get{{entityName}}sData } from "@/shared/api/types.gen"

type Create{{entityName}}Request = System{{entityName}}Request
type {{entityName}}Dto = System{{entityName}}Resource

// type {{entityName}}Filters = Get{{entityName}}sData["query"]

export function {{entityName}}sListPage() {
  const { t } = useTranslation()

  const { createItemMutation, updateItemMutation, deleteItemMutation, getAllItemsQuery } = use{{entityName}}()

  const { refetch, data: {{camelCaseTag}}s, isError, error, isPending } = getAllItemsQuery()

  const store = use{{entityName}}Store()

  const onCreateItem = (data: Create{{entityName}}Request) => {
    createItemMutation.mutate({ body: data })
  }

  const onUpdateItem = (data: Create{{entityName}}Request) => {
    if (store.selectedItem?.id) updateItemMutation.mutate({ path: { id: store.selectedItem?.id }, body: data })
  }

  const onDeleteItem = (id: number) => {
    return deleteItemMutation.mutate({ path: { id } })
  }

  const changePage = (page: number) => {
    store.setCurrentPage(page)
    refetch()
  }

  // const changePageSize = (size: number) => {
  //   store.setPageSize(size)
  //   refetch()
  // }

  const changeSort = (sortBy: string | null, direction: SortDirection | null) => {
    store.setSorting(sortBy, direction)
    refetch()
  }

  // const applyFilters = (filters: Partial<typeof store.filters>) => {
  //   store.setFilters(filters)
  //   refetch()
  // }

  // const clearFilters = () => {
  //   store.clearFilters()
  //   refetch()
  // }

  // const refreshData = () => {
  //   refetch()
  // }

  const columnHeaders: DataGridColumnHeader[] = [
    {{columnHeaders}}
  ];

  const gridItems = useMemo(() => {
    return {{camelCaseTag}}s?.data?.map((item) => new CommonDataGridEntry(item)) ?? []
  }, [{{camelCaseTag}}s])

  const dispatch = (action: ACTION, id: string) => {
    const newId = Number(id)
    if (action === "view") {
      const item = {{camelCaseTag}}s?.data?.find((template) => template.id === newId)
      if (item) {
        store.setSelectedItem(item)
        store.setShowDetailsModal(true)
      }
    } else if (action === "edit") {
      const item = {{camelCaseTag}}s?.data?.find((template) => template.id === newId)
      if (item) {
        store.setSelectedItem(item)
        store.setShowEditModal(true)
      }
    } else if (action === "delete") {
      if (confirm(t("{{camelCaseTag}}s.messages.delete.confirm"))) {
        onDeleteItem(newId)
      }
    }
  }

  const renderCell = (item: DataGridRowEntry, columnKey: string) => {
    switch (columnKey) {
      case "actions":
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">{t("common.actions.openMenu")}</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => dispatch("view", item.getId())}>
                <Eye className="mr-2 h-4 w-4" />
                {t("common.actions.view")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => dispatch("view", item.getId())}>
                <Edit className="mr-2 h-4 w-4" />
                {t("common.actions.edit")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => dispatch("view", item.getId())} className="text-red-600">
                <Trash2 className="mr-2 h-4 w-4" />
                {t("common.actions.delete")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      default:
        return item.getTextFor(columnKey) || "N/A"
    }
  }

  const sortConfig: DataGridSort | undefined = store.sortBy
    ? {
        column: store.sortBy,
        direction: store.sortDirection === "desc" ? SortDirection.DESC : SortDirection.ASC,
      }
    : undefined

  const handleSortChange = (config: DataGridSort) => {
    const direction = config.direction
    changeSort(config.column, direction)
  }

  return (
    <StandardListPageLayout
      header={
        <ListPageHeader
          title={t("{{camelCaseTag}}s.title")}
          totalCountText={t("{{camelCaseTag}}s.totalCount", { count: store.totalItems })}
          addButtonText={t("{{camelCaseTag}}s.actions.add")}
          breadcrumbs={[{ label: t("navigation.dashboard"), href: "/dashboard" }, { label: t("{{camelCaseTag}}s.title") }]}
          totalItems={store.totalItems}
          onCreate={() => store.setShowCreateModal(true)}
        />
      }
      // filter={
      //   <BaseFilter<{{entityName}}Filters>
      //     schema={{{entityName}}Filters}
      //     onFilter={applyFilters}
      //     onReset={clearFilters}
      //     viewMode={store.viewMode}
      //     setViewMode={store.setViewMode}
      //     refreshData={refreshData}
      //     isLoading={store.isLoading}
      //     hasSelection={store.selectedRows.length > 0}
      //     selectedRows={store.selectedRows}
      //     selectionCount={store.selectedRows.length}
      //   />
      // }
      content={
        <>
          <div className="w-full max-w-full overflow-hidden">
            {isError && <Alert variant="destructive">{error.message}</Alert>}
            <DataGrid
              columnHeaders={columnHeaders}
              items={gridItems}
              total={store.totalItems}
              page={store.currentPage}
              limit={store.pageSize}
              hasPagination={true}
              onPageChange={changePage}
              emptyMessage={t("{{camelCaseTag}}s.messages.noData")}
              enableSelection={true}
              selectedRows={store.selectedRows}
              onSelectionChange={store.setSelectedRows}
              enableSorting={true}
              sortConfig={sortConfig}
              onSortChange={handleSortChange}
              enableColumnVisibility={true}
              hiddenColumns={store.columnsVisible}
              onColumnVisibilityChange={(columns) => store.setColumnsVisible(columns)}
              renderCell={renderCell}
              isLoading={isPending}
              dispatch={dispatch}
            />
          </div>

          {store.showCreateModal && <{{entityName}}CreateForm onSubmit={onCreateItem} onCancel={() => store.setShowCreateModal(false)} isProcessing={store.isCreating} />}

          {store.showEditModal && !!store.selectedItem?.id && (
            <{{entityName}}EditForm initialData={store.selectedItem} onSubmit={onUpdateItem} onCancel={() => store.setShowEditModal(false)} isProcessing={store.isUpdating} />
          )}

          {store.showDetailsModal && !!store.selectedItem && (
            <DetailsModal<{{entityName}}Dto> data={store.selectedItem} open={store.showDetailsModal} onCancel={() => store.setShowDeleteModal(false)} />
          )}
        </>
      }
    />
  )
}

export const Route = createFileRoute("/_protected/administration/{{camelCaseTag}}s")({
  component: {{entityName}}sListPage,
})

`
