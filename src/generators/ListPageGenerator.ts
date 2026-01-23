import { BaseSpecializedGenerator, GenerationContext, GeneratedFile } from "./BaseSpecializedGenerator.js"
import SINGLE_PAGE_CRUD_LIST_TEMPLATE from "../templates/pages/SinglePageCrudList.template.js"
import MULTI_PAGE_CRUD_LIST_TEMPLATE from "../templates/pages/MultiPageCrudList.template.js"
import CREATE_PAGE_TEMPLATE from "../templates/pages/CreatePage.template.js"
import EDIT_PAGE_TEMPLATE from "../templates/pages/EditPage.template.js"
import DETAILS_PAGE_TEMPLATE from "../templates/pages/DetailsPage.template.js"
import { LayoutSelector, PagePatternType } from "../utils/layoutSelector.js"
import { FieldTypeDetector } from "../utils/fieldTypeDetector.js"

export class ListPageGenerator extends BaseSpecializedGenerator {
  protected fileType = "pages"
  private fieldDetector = new FieldTypeDetector()

  shouldGenerate(context: GenerationContext): boolean {
    return !!(context.endpoints.list || context.endpoints.search || context.schemas.entity)
  }

  generate(context: GenerationContext): GeneratedFile[] {
    const files: GeneratedFile[] = []
    const { tag, schemas } = context
    const entityName = this.toPascalCase(tag)
    const camelCaseTag = this.toCamelCase(tag)

    const schema = schemas.createRequest || schemas.entity
    const fieldCount = schema ? this.fieldDetector.countRelevantFields(schema.definition) : 0
    const layout = LayoutSelector.selectFormLayout(fieldCount)
    const shouldHaveCreateFrom = !!context.endpoints.create && !!context.schemas.createRequest
    const shouldHaveEditFrom = !!context.endpoints.update && (!!context.schemas.updateRequest || !!context.schemas.createRequest)
    console.log(context.endpoints.update, context.schemas.updateRequest)
    if (layout.pagePattern === PagePatternType.SINGLE_PAGE_CRUD) {
      files.push(this.generateSinglePageCrudList(entityName, camelCaseTag, shouldHaveCreateFrom, shouldHaveEditFrom))
    } else {
      files.push(this.generateMultiPageCrudList(entityName, camelCaseTag, shouldHaveCreateFrom, shouldHaveEditFrom))

      if (shouldHaveCreateFrom) {
        files.push(this.generateCreatePage(entityName, camelCaseTag))
      }
      if (shouldHaveEditFrom) {
        files.push(this.generateEditPage(entityName, camelCaseTag))
      }
      if (context.endpoints.getById) {
        files.push(this.generateDetailsPage(entityName, camelCaseTag))
      }
    }

    return files
  }

  private generateSinglePageCrudList(entityName: string, camelCaseTag: string, shouldHaveCreateFrom: boolean, shouldHaveEditFrom: boolean): GeneratedFile {
    const content = this.processTemplate(SINGLE_PAGE_CRUD_LIST_TEMPLATE, {
      entityName,
      camelCaseTag,
      shouldHaveCreateFrom,
      shouldHaveEditFrom,
    })

    const filePath = `features/${camelCaseTag}/pages/${entityName}sListPage.tsx`
    return { path: filePath, content }
  }

  private generateMultiPageCrudList(entityName: string, camelCaseTag: string, shouldHaveCreateFrom: boolean, shouldHaveEditFrom: boolean): GeneratedFile {
    const content = this.processTemplate(MULTI_PAGE_CRUD_LIST_TEMPLATE, {
      entityName,
      camelCaseTag,
      shouldHaveCreateFrom,
      shouldHaveEditFrom,
    })

    const filePath = `features/${camelCaseTag}/pages/${entityName}sListPage.tsx`
    return { path: filePath, content }
  }

  private generateCreatePage(entityName: string, camelCaseTag: string): GeneratedFile {
    const content = this.processTemplate(CREATE_PAGE_TEMPLATE, {
      entityName,
      camelCaseTag,
    })

    const filePath = `features/${camelCaseTag}/pages/Create${entityName}Page.tsx`
    return { path: filePath, content }
  }

  private generateEditPage(entityName: string, camelCaseTag: string): GeneratedFile {
    const content = this.processTemplate(EDIT_PAGE_TEMPLATE, {
      entityName,
      camelCaseTag,
    })


    const filePath = `features/${camelCaseTag}/pages/Edit${entityName}Page.tsx`
    return { path: filePath, content }
  }

  private generateDetailsPage(entityName: string, camelCaseTag: string): GeneratedFile {
    const content = this.processTemplate(DETAILS_PAGE_TEMPLATE, {
      entityName,
      camelCaseTag,
    })

    const filePath = `features/${camelCaseTag}/pages/${entityName}DetailsPage.tsx`
    return { path: filePath, content }
  }
}