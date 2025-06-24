export const DATA_GRID_ROW_ENTRY_GEN_TEMPLATE = `import { DataGridRowEntry } from '@/shared/types/data-grid'
// import { formatDate, formatDateTime } from '@/shared/lib/date-utils'
import { {{entityClassName}}Dto } from '@/shared/api/types.gen'
// import { zSearch{{entityClassName}}Request } from '@/shared/api/zod.gen'

export class {{entityClassName}}DataGridEntry implements DataGridRowEntry {
  constructor(private {{entityVariableName}}: {{entityClassName}}Dto) {}

  getId(): string {
    return this.{{entityVariableName}}.id?.toString() || ''
  }

  getTextFor(columnKey: string): string {
    // const schemaShape = z{{entityClassName}}._def.shape()
    // const zodType = schemaShape[columnKey]
    // const value = this.{{entityVariableName}}[columnKey]
// 
    // if (!zodType) return '-'
    // const typeName = zodType?._def?.typeName
// 
    // if (typeName === 'ZodDate') {
    //   return value ? formatDate(value) : '-'
    // }
    // if (typeName === 'ZodString' && columnKey.toLowerCase().includes('date')) {
    //   return value ? formatDateTime(value) : '-'
    // }
    // if (typeName === 'ZodNumber' || typeName === 'ZodBigInt') {
    //   return value?.toString() || '-'
    // }
    // if (typeName === 'ZodObject' && value && value.name) {
    //   return value.name
    // }
    // return value || '-'
    return this.{{entityVariableName}}[columnKey as keyof {{entityClassName}}Dto]?.toString() || ''
  }
}
`