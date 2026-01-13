import { SchemaDefinition } from "../types.js"

export enum FieldType {
    TEXT = "text",
    NUMBER = "number",
    EMAIL = "email",
    DATE = "date",
    DATETIME = "datetime",
    URL = "url",
    CHECKBOX = "checkbox",
    TEXTAREA = "textarea",
    SELECT = "select",
    MULTISELECT = "multiselect",
    RELATIONSHIP = "relationship",
}

export class FieldTypeDetector {
    private excludedFields = [
        "id",
        "createdAt",
        "updatedAt",
        "deletedAt",
        "createdBy",
        "updatedBy",
        "deletedBy",
        "isDeleted",
    ]

    isExcluded(fieldName: string): boolean {
        return this.excludedFields.includes(fieldName)
    }

    isRelationship(fieldName: string): boolean {
        return fieldName.toLowerCase().endsWith("id") && fieldName.length > 2
    }

    detectType(fieldSchema: any, fieldName: string): FieldType {
        if (this.isRelationship(fieldName)) {
            return FieldType.RELATIONSHIP
        }

        if (fieldSchema.enum) {
            return FieldType.SELECT
        }

        if (fieldSchema.type === "array") {
            return FieldType.MULTISELECT
        }

        if (fieldSchema.format) {
            switch (fieldSchema.format) {
                case "email":
                    return FieldType.EMAIL
                case "date":
                    return FieldType.DATE
                case "date-time":
                    return FieldType.DATETIME
                case "uri":
                    return FieldType.URL
            }
        }

        if (fieldSchema.type === "boolean") {
            return FieldType.CHECKBOX
        }

        if (fieldSchema.type === "integer" || fieldSchema.type === "number") {
            return FieldType.NUMBER
        }

        if (fieldSchema.type === "string") {
            if (fieldSchema.maxLength && fieldSchema.maxLength > 255) {
                return FieldType.TEXTAREA
            }
            return FieldType.TEXT
        }

        return FieldType.TEXT
    }

    countRelevantFields(schema: SchemaDefinition): number {
        if (!schema.properties) return 0

        return Object.keys(schema.properties).filter(
            (field) => !this.isExcluded(field)
        ).length
    }

    getEntityFromRelationship(fieldName: string): string {
        if (!this.isRelationship(fieldName)) {
            return ""
        }
        const entityName = fieldName.slice(0, -2)
        return entityName.charAt(0).toUpperCase() + entityName.slice(1)
    }

    getRelationshipFields(schema: SchemaDefinition): string[] {
        if (!schema.properties) return []

        return Object.keys(schema.properties).filter((field) =>
            this.isRelationship(field)
        )
    }

    filterRelevantFields(schema: SchemaDefinition): [string, any][] {
        if (!schema.properties) return []

        return Object.entries(schema.properties).filter(
            ([fieldName]) => !this.isExcluded(fieldName)
        )
    }
}
