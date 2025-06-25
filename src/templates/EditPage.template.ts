// Edit Page Template
export const EDIT_PAGE_GEN_TEMPLATE = `import {useEffect} from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from '@tanstack/react-router'
import { StandardListPageLayout } from '@/shared/components/layouts/ListPageLayout'
import { CreatePageHeader } from '@/shared/components/CreatePageHeader'
import { {{entityName}}EditForm } from '../components/{{entityName}}EditForm'
import { Loader2 } from 'lucide-react'
// import { toast } from "sonner"
import { createTranslationHelper } from '@/shared/hooks/useTranslationHelper'
import { use{{entityName}} } from '../hooks/use{{entityName}}'
import { Update{{entityName}}Request } from '@/shared/api'

export function Edit{{entityName}}Page() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const tc = createTranslationHelper(t)
  const { id } = useParams({ from: '/_protected/{{camelCaseTag}}s/$id/edit' })
  const { selected{{entityName}}: data, updateMutation, get{{entityName}}Query, isLoading, isError } = use{{entityName}}()

  const handleSubmit = (data:  Update{{entityName}}Request) => {
    updateMutation.mutate(
      { body: data },
      {
        onSuccess: () => {
          navigate({ to: '/{{camelCaseTag}}' })
        },
      },
    )
  }
  
  useEffect(() => {
    if (id) {
      get{{entityName}}Query(id)
    }
  }, [])

  const handleCancel = () => {
    navigate({ to: '/_protected/{{camelCaseTag}}s' })
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!data) {
    return (
      <div className="container mx-auto py-6 text-center">
        <p>{tc('{{camelCaseTag}}.form.edit.loadError')}</p>
      </div>
    )
  }

  if (isError && error) {
      // toast.error(t(error))
    }

  return (
    <StandardListPageLayout
      header={
        <CreatePageHeader
          title={tc('{{camelCaseTag}}.edit')}
          breadcrumbs={[
            { label: tc('navigation.dashboard'), href: '/' },
            { label: tc('{{camelCaseTag}}.title'), href: '/{{camelCaseTag}}' },
            { label: tc('{{camelCaseTag}}.edit') },
          ]}
        />
      }
      content={<{{entityName}}EditForm {{camelCaseTag}}Id={id} initialData={data} onSubmit={handleSubmit} onCancel={handleCancel} isLoading={false} mode="edit" />}
    />
  )
}`
