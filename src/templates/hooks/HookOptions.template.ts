export const HOOK_OPTIONS_TEMPLATE = `import { useQuery } from "@tanstack/react-query"
import {
{{optionsImports}}
} from "@/shared/api/@tanstack/react-query.gen"

export const use{{entityName}}Options = () => {
{{optionsQueries}}

    return {
{{optionsReturns}}
    }
}
`

export default HOOK_OPTIONS_TEMPLATE
