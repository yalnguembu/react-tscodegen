// Create Page Template
export const CREATE_PAGE_GEN_TEMPLATE = `import React from 'react'
import { useTranslation } from 'react-i18next'
// import { toast } from "sonner"
import { useNavigate } from '@tanstack/react-router'
import { StandardListPageLayout } from '@/shared/components/layouts/ListPageLayout'
import { CreatePageHeader } from '@/shared/components/CreatePageHeader'
import { {{entityName}}CreateForm } from '../components/{{entityName}}CreateForm'
import { createTranslationHelper } from '@/shared/hooks/useTranslationHelper'
import { use{{entityName}} } from '../hooks/use{{entityName}}'
import { Update{{entityName}}Request } from '@/shared/api'

export function Create{{entityName}}Page() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const tc = createTranslationHelper(t)
const { createMutation, error } = use{{entityName}}()

  const handleSubmit = (data:  Update{{entityName}}Request) => {
    createMutation.mutate(
      { body: data },
      {
        onSuccess: () => {
          navigate({ to: '/_protected/{{camelCaseTag}}s' })
        },
        onError:(error) => {
          // toast.error(t(error))
        }
      },
    )
  }

  const handleCancel = () => {
    navigate({ to: '/{{camelCaseTag}}' })
  }

  return (
    <StandardListPageLayout
      header={
        <CreatePageHeader
          title={tc('{{camelCaseTag}}.create')}
          breadcrumbs={[
            { label: tc('navigation.dashboard'), href: '/' },
            { label: tc('{{camelCaseTag}}.title'), href: '/{{camelCaseTag}}' },
            { label: tc('{{camelCaseTag}}.create') },
          ]}
        />
      }
      content={<{{entityName}}CreateForm mode="create" onSubmit={handleSubmit} onCancel={handleCancel} isLoading={false} />}
    />
  )
}`

