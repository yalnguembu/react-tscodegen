/**
 * Form layout types
 */
export enum FormLayoutType {
    MODAL = "modal",
    STEPPER = "stepper",
    STANDARD = "standard",
}

/**
 * Page pattern types
 */
export enum PagePatternType {
    SINGLE_PAGE_CRUD = "single-page-crud",
    MULTI_PAGE_CRUD = "multi-page-crud",
}

/**
 * Layout configuration
 */
export interface LayoutConfig {
    formType: FormLayoutType
    pagePattern: PagePatternType
    templateName: string
    pageTemplateName: string
    useModals: boolean
    gridColumns: string
}

/**
 * LayoutSelector - Smart layout selection engine
 * Determines the appropriate form layout and page pattern based on field count
 */
export class LayoutSelector {
    /**
     * Select form layout based on field count
     * 
     * Rules:
     * - <= 7 fields: Modal form with Single-Page CRUD
     * - > 12 fields: Stepper form with Multi-Page CRUD
     * - 8-12 fields: Standard form with Multi-Page CRUD
     */
    static selectFormLayout(fieldCount: number): LayoutConfig {
        if (fieldCount <= 7) {
            return {
                formType: FormLayoutType.MODAL,
                pagePattern: PagePatternType.SINGLE_PAGE_CRUD,
                templateName: "ModalForm",
                pageTemplateName: "SinglePageCrudList",
                useModals: true,
                gridColumns: "grid-cols-1 gap-6",
            }
        } else if (fieldCount > 12) {
            return {
                formType: FormLayoutType.STEPPER,
                pagePattern: PagePatternType.MULTI_PAGE_CRUD,
                templateName: "StepperForm",
                pageTemplateName: "MultiPageCrudList",
                useModals: false,
                gridColumns: "grid-cols-1 md:grid-cols-2 gap-6",
            }
        } else {
            return {
                formType: FormLayoutType.STANDARD,
                pagePattern: PagePatternType.MULTI_PAGE_CRUD,
                templateName: "StandardForm",
                pageTemplateName: "MultiPageCrudList",
                useModals: false,
                gridColumns: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6",
            }
        }
    }

    /**
     * Determine if modals should be used
     */
    static shouldUseModals(fieldCount: number): boolean {
        return fieldCount <= 7
    }

    /**
     * Get step groups for stepper forms
     * Groups fields into logical steps (max 6 fields per step)
     */
    static getStepGroups(fields: string[], maxFieldsPerStep: number = 6): string[][] {
        const groups: string[][] = []

        for (let i = 0; i < fields.length; i += maxFieldsPerStep) {
            groups.push(fields.slice(i, i + maxFieldsPerStep))
        }

        return groups
    }

    /**
     * Get recommended grid columns based on field count
     */
    static getGridColumns(fieldCount: number): string {
        if (fieldCount <= 7) {
            return "grid-cols-1 gap-6"
        } else if (fieldCount <= 12) {
            return "grid-cols-1 md:grid-cols-2 gap-6"
        } else {
            return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        }
    }
}
