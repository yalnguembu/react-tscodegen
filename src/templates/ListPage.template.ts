// List Page Template
export const LIST_PAGE_GEN_TEMPLATE = `import React from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Alert, AlertDescription } from '@/shared/components/ui/alert'
import { AlertCircle } from 'lucide-react'
import { StandardListPageLayout } from '@/shared/components/layouts/ListPageLayout'
import { ListPageHeader } from '../../../shared/components/ListPageHeader'
import { {{entityName}}Filter } from '../components/{{entityName}}Filter'
import { {{entityName}}DataGrid } from '../components/{{entityName}}DataGrid'
import { use{{entityName}} } from '../hooks/use{{entityName}}'
import { createTranslationHelper } from '@/shared/hooks/useTranslationHelper'

export function {{entityName}}ListPage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const tc = createTranslationHelper(t)
  const {
    isLoading,
    isError,
    error,
    hasData,
    totalItems,
    viewMode,
    setViewMode,
    refreshData,
    hasSelection,
    selectedRows
  } = use{{entityName}}()

  const handleCreate = () => {
    navigate({ to: '/{{camelCaseTag}}/create' })
  }

  const handleImport = () => {
    // Implement import logic
  }

  const handleExport = () => {
    // Implement export logic
  }

  const mainContent = () => {
    if (isError && error) {
      return (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{typeof error === 'string' ? error : \`Failed to load \${'{{camelCaseTag}}'}. Please try again.\`}</AlertDescription>
        </Alert>
      )
    }
    if (!isLoading && !hasData) {
      return (
        <div className="text-center py-12">
          <div className="mx-auto max-w-md">
            <h3 className="text-lg font-medium text-gray-900 mb-2">No \${'{{camelCaseTag}}'} found</h3>
            <p className="text-gray-500 mb-4">Get started by creating your first \${'{{camelCaseTag}}'} or adjusting your filters.</p>
            <button
              onClick={handleCreate}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Create your first {{entityName}}
            </button>
          </div>
        </div>
      )
    }
    return <{{entityName}}Datagrid />
  }

  return (
    <StandardListPageLayout
      header={
        <ListPageHeader
          title={tc(\`\${'{{camelCaseTag}}.title'}\`)}
          totalCountText={tc(\`\${'{{camelCaseTag}}.totalCount'}\`, { count: totalItems })}
          addButtonText={tc(\`\${'{{camelCaseTag}}.actions.add'}\`)}
          breadcrumbs={[
            { label: tc('navigation.dashboard'), href: '/' },
            { label: tc(\`\${'{{camelCaseTag}}.title'}\`) }
          ]}
          totalItems={totalItems}
          viewMode={viewMode}
          setViewMode={setViewMode}
          refreshData={refreshData}
          isLoading={isLoading}
          hasSelection={hasSelection}
          selectedRows={selectedRows}
          selectionCountText={tc(\`\${'{{camelCaseTag}}.selection.count'}\`, { count: selectedRows.length })}
          listViewText={tc(\`\${'{{camelCaseTag}}.view.list'}\`)}
          gridViewText={tc(\`\${'{{camelCaseTag}}.view.grid'}\`)}
          refreshText={tc(\`\${'{{camelCaseTag}}.actions.refresh'}\`)}
          moreActionsText={tc(\`\${'{{camelCaseTag}}.actions.more'}\`)}
          exportText={tc(\`\${'{{camelCaseTag}}.actions.export'}\`)}
          importText={tc(\`\${'{{camelCaseTag}}.actions.import'}\`)}
          onCreate={handleCreate}
          onImport={handleImport}
          onExport={handleExport}
        />
      }
      filter={<{{entityName}}Filter />}
      content={mainContent()}
    />
  )
}
`
