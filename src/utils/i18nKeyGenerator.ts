/**
 * i18nKeyGenerator - Centralized i18n key generation utility
 * Ensures consistent translation key naming across all generated code
 */
export class I18nKeyGenerator {
    /**
     * Generate form field label key
     * @example formLabel("companies", "name") => "companies.form.nameLabel"
     */
    static formLabel(feature: string, fieldName: string): string {
        return `${feature}.form.${fieldName}Label`
    }

    /**
     * Generate form field placeholder key
     * @example formPlaceholder("companies", "email") => "companies.form.emailPlaceholder"
     */
    static formPlaceholder(feature: string, fieldName: string): string {
        return `${feature}.form.${fieldName}Placeholder`
    }

    /**
     * Generate form title key
     * @example formTitle("companies", "create") => "companies.form.create.title"
     */
    static formTitle(feature: string, action: 'create' | 'edit'): string {
        return `${feature}.form.${action}.title`
    }

    /**
     * Generate form description key
     * @example formDescription("companies", "create") => "companies.form.create.description"
     */
    static formDescription(feature: string, action: 'create' | 'edit'): string {
        return `${feature}.form.${action}.description`
    }

    /**
     * Generate form submit button key
     * @example formSubmit("companies", "create") => "companies.form.create.submit"
     */
    static formSubmit(feature: string, action: 'create' | 'edit'): string {
        return `${feature}.form.${action}.submit`
    }

    /**
     * Generate DataGrid field key
     * @example dataGridField("companies", "name") => "companies.fields.name"
     */
    static dataGridField(feature: string, fieldName: string): string {
        return `${feature}.fields.${fieldName}`
    }

    /**
     * Generate DataGrid group key
     * @example dataGridGroup("companies", "basicInfo") => "companies.groups.basicInfo"
     */
    static dataGridGroup(feature: string, groupName: string): string {
        return `${feature}.groups.${groupName}`
    }

    /**
     * Generate DataGrid header key
     * @example dataGridHeader("companies", "name") => "companies.headers.name"
     */
    static dataGridHeader(feature: string, fieldName: string): string {
        return `${feature}.headers.${fieldName}`
    }

    /**
     * Generate action key
     * @example action("companies", "add") => "companies.actions.add"
     */
    static action(feature: string, action: string): string {
        return `${feature}.actions.${action}`
    }

    /**
     * Generate message key
     * @example message("companies", "create", "success") => "companies.messages.create.success"
     */
    static message(feature: string, action: string, status: 'success' | 'error'): string {
        return `${feature}.messages.${action}.${status}`
    }

    /**
     * Generate bulk action key
     * @example bulkAction("companies", "delete") => "companies.bulk.delete"
     */
    static bulkAction(feature: string, action: string): string {
        return `${feature}.bulk.${action}`
    }

    /**
     * Generate page title key
     * @example pageTitle("companies") => "companies.title"
     */
    static pageTitle(feature: string): string {
        return `${feature}.title`
    }
}
