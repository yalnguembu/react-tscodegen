// Datagrid Element Template
export const DATAGRID_ELEMENT_GEN_TEMPLATE = `import React, { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from '@tanstack/react-router'
import { DataGrid } from '@/shared/components/data-table/data-grid'
import { DataGridColumnHeader, DataGridRowEntry, DataGridSort } from '@/shared/types'
import { SortDirection } from '@/shared/enums/data-grid'
import { Button } from '@/shared/components/ui/button'
import { Badge } from '@/shared/components/ui/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/shared/components/ui/dropdown-menu'
import { MoreHorizontal, Eye, Edit, Trash2 } from 'lucide-react'
import { formatDate } from '@/shared/lib/date-utils'
import { DateFormat } from '@/shared/enums/common'
import { use{{entityName}} } from '../hooks/use{{entityName}}'
import { {{entityName}}DataGridEntry } from "../lib/data-grid/{{entityName}}DataGridEntry"
import { createTranslationHelper } from '@/shared/hooks/useTranslationHelper'

export const {{entityName}}DataGrid: React.FC = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const tc = createTranslationHelper(t)

  const {
    {{camelCaseTag}}s,
    currentPage,
    pageSize,
    totalItems,
    sortBy,
    sortDirection,
    selectedRows,
    isLoading,
    hasSelection,
    changePage,
    changeSort,
    setSelectedRows,
    delete{{entityName}},
    bulkDeleteMutation,
  } = use{{entityName}}();

  const columnHeaders: DataGridColumnHeader[] = [
    {{columns}},
    {
      key: 'actions',
      label: tc('{{camelCaseTag}}.actions.more'),
      sortable: false,
      width: 70,
    },
  ]

  const gridItems = useMemo(() => {
    return {{camelCaseTag}}s.map((item)=> new {{entityName}}DataGridEntry(item))
  }, [{{camelCaseTag}}s])

  const handleView = (id: string) => {
    navigate({ to: \`/{{camelCaseTag}}/\${id}\` })
  }

  const handleEdit = (id: string) => {
    navigate({ to: \`/{{camelCaseTag}}/\${id}/edit\` })
  }

  const handleDelete = (id: string) => {
    if (confirm(tc('{{camelCaseTag}}.messages.delete.confirm'))) {
      delete{{entityName}}(id)
    }
  }

  const handleBulkDelete = () => {
    if (confirm(tc('{{camelCaseTag}}.bulk.deleteConfirm', { count: selectedRows.length }))) {
      bulkDeleteMutation.mutate(selectedRows)
    }
  }

  const renderCell = (item: DataGridRowEntry, columnKey: string) => {
    switch (columnKey) {
      case 'actions':
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleView(item.getId())}>
                <Eye className="mr-2 h-4 w-4" />
                {tc('{{camelCaseTag}}.actions.view')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleEdit(item.getId())}>
                <Edit className="mr-2 h-4 w-4" />
                {tc('{{camelCaseTag}}.actions.edit')}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleDelete(item.getId())} className="text-red-600">
                <Trash2 className="mr-2 h-4 w-4" />
                {tc('{{camelCaseTag}}.actions.delete')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      default:
        return item.getTextFor(columnKey)
    }
  }

  const sortConfig: DataGridSort | undefined = sortBy
    ? {
        column: sortBy,
        direction: sortDirection === 'desc' ? SortDirection.DESC : SortDirection.ASC,
      }
    : undefined

  const handleSortChange = (config: DataGridSort) => {
    const direction = config.direction
    changeSort(config.column, direction)
  }

  const handleSelectionChange = (selectedIds: string[]) => {
    setSelectedRows(selectedIds)
  }

  const handlePageChange = (page: number) => {
    changePage(page)
  }

  const bulkActions = hasSelection
    ? [
        {
          label: bulkDeleteMutation.isPending
            ? tc('{{camelCaseTag}}.bulk.deleting')
            : tc('{{camelCaseTag}}.bulk.delete', { count: selectedRows.length }),
          action: handleBulkDelete,
          variant: 'destructive' as const,
          loading: bulkDeleteMutation.isPending,
        },
      ]
    : undefined

  return (
    <div className="w-full max-w-full overflow-hidden">
      <DataGrid
        columnHeaders={columnHeaders}
        items={gridItems}
        total={totalItems}
        page={currentPage}
        limit={pageSize}
        hasPagination={true}
        onPageChange={handlePageChange}
        isLoading={isLoading}
        emptyMessage={tc('{{camelCaseTag}}.messages.noData')}
        enableSelection={true}
        selectedRows={selectedRows}
        onSelectionChange={handleSelectionChange}
        enableSorting={true}
        sortConfig={sortConfig}
        onSortChange={handleSortChange}
        enableColumnVisibility={true}
        hiddenColumns={[]}
        onColumnVisibilityChange={() => {}}
        bulkActions={bulkActions}
        renderCell={renderCell}
      />
    </div>
  )
}`