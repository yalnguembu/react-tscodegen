// Element Filter Template
export const ELEMENT_FILTER_GEN_TEMPLATE = `import React from 'react'
import { useTranslation } from 'react-i18next'
import { BaseFilter } from '@/shared/components/filter'
import { FilterSectionBuilder } from '@/shared/components/filter/filter-utils'
import { FilterFieldType } from '@/shared/enums/filter'
import { zSearch{{entityName}}Request } from '@/shared/api/zod.gen'
import { use{{entityName}} } from '../hooks/use{{entityName}}'
import { Search{{entityName}}Request } from '@/shared/api/types.gen'
import { createTranslationHelper } from '@/shared/hooks/useTranslationHelper'

// Helper to map zod types to FilterFieldType
const getFieldType = (zodType: any, key: string) => {
  if (zodType?._def?.typeName === 'ZodEnum' || zodType?._def?.typeName === 'ZodNativeEnum') return FilterFieldType.SELECT
  if (zodType?._def?.typeName === 'ZodBoolean') return FilterFieldType.SELECT
  if (zodType?._def?.typeName === 'ZodDate') return FilterFieldType.DATE
  if (zodType?._def?.typeName === 'ZodString') {
    if (key.toLowerCase().includes('email')) return FilterFieldType.EMAIL
    if (key.toLowerCase().includes('phone')) return FilterFieldType.TEXT
    if (key.toLowerCase().includes('search')) return FilterFieldType.SEARCH
    if (key.toLowerCase().includes('date')) return FilterFieldType.DATE
    return FilterFieldType.TEXT
  }
  if (zodType?._def?.typeName === 'ZodNumber' || zodType?._def?.typeName === 'ZodBigInt') return FilterFieldType.NUMBER
  return FilterFieldType.TEXT
}

export const {{entityName}}Filter: React.FC = () => {
  const { t } = useTranslation()
  const tc = createTranslationHelper(t)
  const { applyFilters, clearFilters, filters, isLoading } = use{{entityName}}()

  const handleFilter = (values: Search{{entityName}}Request) => {
    applyFilters(values)
  }

  const handleReset = () => {
    clearFilters()
  }

  // Dynamically build filter fields from zod schema
  const schemaShape = zSearch{{entityName}}Request._def.shape()
  const sectionBuilder = new FilterSectionBuilder("")
  Object.entries(schemaShape).forEach(([key, zodType]) => {
    const type = getFieldType(zodType, key)
    if (type === FilterFieldType.SELECT) {
      sectionBuilder.addField({ key, type, options: [], placeholder: tc(\`\${'{{camelCaseTag}}.filter.'}\${key}\`) })
    } else {
      sectionBuilder.addField({ key, type, placeholder: tc(\`\${'{{camelCaseTag}}.filter.'}\${key}\`) })
    }
  })
  const sections = [sectionBuilder.build()]

  return (
    <BaseFilter<Search{{entityName}}Request>
      schema={zSearch{{entityName}}Request}
      sections={sections}
      onFilter={handleFilter}
      onReset={handleReset}
      defaultValues={filters}
      isLoading={isLoading}
      showResetButton={true}
      showFilterButton={true}
      className="mb-4"
      collapsible={true}
      defaultCollapsed={true}
      filterButtonText={tc(\`\${'{{camelCaseTag}}.filter.apply'}\`)}
      resetButtonText={tc(\`\${'{{camelCaseTag}}.filter.clear'}\`)}
    />
  )
}`