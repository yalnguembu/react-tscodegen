import { BaseSpecializedGenerator, GenerationContext, GeneratedFile } from "./BaseSpecializedGenerator.js"
import STORE_TEMPLATE from "../templates/Store.template.js"
import { LayoutSelector } from "../utils/layoutSelector.js"
import { FieldTypeDetector } from "../utils/fieldTypeDetector.js"

export class StoreGenerator extends BaseSpecializedGenerator {
    protected fileType = "stores"
    private fieldDetector = new FieldTypeDetector()

    shouldGenerate(context: GenerationContext): boolean {
        return !!(context.endpoints.list || context.endpoints.search)
    }

    generate(context: GenerationContext): GeneratedFile[] {
        const { tag, schemas } = context
        const entityName = this.toPascalCase(tag)
        const camelCaseTag = this.toCamelCase(tag)

        const schema = schemas.createRequest || schemas.entity
        const fieldCount = schema ? this.fieldDetector.countRelevantFields(schema.definition) : 0
        const useModals = LayoutSelector.shouldUseModals(fieldCount)

        const modalStates = useModals ? `
    showCreateModal: boolean
    showEditModal: boolean
    showDetailsModal: boolean
    showDeleteModal: boolean
    selectedItemId: string | null` : ""

        const modalActions = useModals ? `
    setShowCreateModal: (show: boolean) => void
    setShowEditModal: (show: boolean) => void
    setShowDetailsModal: (show: boolean) => void
    setShowDeleteModal: (show: boolean) => void
    setSelectedItemId: (id: string | null) => void` : ""

        const modalInitialStates = useModals ? `
    showCreateModal: false,
    showEditModal: false,
    showDetailsModal: false,
    showDeleteModal: false,
    selectedItemId: null,` : ""

        const modalImplementations = useModals ? `
            setShowCreateModal: (show) =>
                set((state) => {
                    state.showCreateModal = show
                }),
            setShowEditModal: (show) =>
                set((state) => {
                    state.showEditModal = show
                }),
            setShowDetailsModal: (show) =>
                set((state) => {
                    state.showDetailsModal = show
                }),
            setShowDeleteModal: (show) =>
                set((state) => {
                    state.showDeleteModal = show
                }),
            setSelectedItemId: (id) =>
                set((state) => {
                    state.selectedItemId = id
                }),` : ""

        const content = this.processTemplate(STORE_TEMPLATE, {
            entityName,
            camelCaseTag,
            modalStates,
            modalActions,
            modalInitialStates,
            modalImplementations,
        })

        const fileName = `${camelCaseTag}ListStore.ts`
        const filePath = `features/${camelCaseTag}/stores/${fileName}`

        return [{ path: filePath, content }]
    }
}