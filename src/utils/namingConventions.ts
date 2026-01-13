/**
 * NamingConventions - Utility for string transformations
 * Provides consistent naming across all generated code
 */
export class NamingConventions {
    /**
     * Convert to camelCase
     * @example toCamelCase("user-profile") => "userProfile"
     * @example toCamelCase("UserProfile") => "userProfile"
     */
    static toCamelCase(str: string): string {
        return str
            .replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ""))
            .replace(/^[A-Z]/, (c) => c.toLowerCase())
    }

    /**
     * Convert to PascalCase
     * @example toPascalCase("user-profile") => "UserProfile"
     * @example toPascalCase("userProfile") => "UserProfile"
     */
    static toPascalCase(str: string): string {
        const camelCase = this.toCamelCase(str)
        return camelCase.charAt(0).toUpperCase() + camelCase.slice(1)
    }

    /**
     * Convert to kebab-case
     * @example toKebabCase("UserProfile") => "user-profile"
     * @example toKebabCase("userProfile") => "user-profile"
     */
    static toKebabCase(str: string): string {
        return str
            .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
            .replace(/[\s_]+/g, "-")
            .toLowerCase()
    }

    /**
     * Convert to snake_case
     * @example toSnakeCase("UserProfile") => "user_profile"
     * @example toSnakeCase("userProfile") => "user_profile"
     */
    static toSnakeCase(str: string): string {
        return str
            .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
            .replace(/[\s-]+/g, "_")
            .toLowerCase()
    }

    /**
     * Convert to Title Case
     * @example toTitleCase("user-profile") => "User Profile"
     * @example toTitleCase("userProfile") => "User Profile"
     */
    static toTitleCase(str: string): string {
        return str
            .replace(/([A-Z])/g, " $1")
            .replace(/[-_]/g, " ")
            .trim()
            .split(/\s+/)
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(" ")
    }

    /**
     * Get entity name from relationship field
     * @example getEntityFromRelationship("companyId") => "Company"
     * @example getEntityFromRelationship("userId") => "User"
     */
    static getEntityFromRelationship(fieldName: string): string {
        if (!fieldName.toLowerCase().endsWith("id") || fieldName.length <= 2) {
            return ""
        }
        const entityName = fieldName.slice(0, -2)
        return this.toPascalCase(entityName)
    }

    /**
     * Pluralize entity name (simple English rules)
     * @example pluralize("Company") => "Companies"
     * @example pluralize("User") => "Users"
     */
    static pluralize(word: string): string {
        if (word.endsWith("y")) {
            return word.slice(0, -1) + "ies"
        }
        if (word.endsWith("s") || word.endsWith("x") || word.endsWith("ch") || word.endsWith("sh")) {
            return word + "es"
        }
        return word + "s"
    }

    /**
     * Get feature name from tag (lowercase plural)
     * @example getFeatureName("Company") => "companies"
     */
    static getFeatureName(entityName: string): string {
        const plural = this.pluralize(entityName)
        return plural.toLowerCase()
    }

    /**
     * Get file name for component
     * @example getComponentFileName("CompanyCreateForm") => "CompanyCreateForm.tsx"
     */
    static getComponentFileName(componentName: string): string {
        return `${componentName}.tsx`
    }

    /**
     * Get file name for hook
     * @example getHookFileName("useCompanyList") => "useCompanyList.ts"
     */
    static getHookFileName(hookName: string): string {
        return `${hookName}.ts`
    }

    /**
     * Get file name for store
     * @example getStoreFileName("companyListStore") => "companyListStore.ts"
     */
    static getStoreFileName(storeName: string): string {
        return `${storeName}.ts`
    }
}
