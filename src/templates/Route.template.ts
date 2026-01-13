export const ROUTE_TEMPLATE = `import { createFileRoute } from "@tanstack/react-router"
import { {{entityName}}sListPage } from "@/features/{{camelCaseTag}}/pages/{{entityName}}sListPage"

export const Route = createFileRoute("/_protected/{{camelCaseTag}}/")({
  component: {{entityName}}sListPage,
})
`

export const ROUTE_CREATE_TEMPLATE = `import { createFileRoute } from "@tanstack/react-router"
import { Create{{entityName}}Page } from "@/features/{{camelCaseTag}}/pages/Create{{entityName}}Page"

export const Route = createFileRoute("/_protected/{{camelCaseTag}}/add")({
  component: Create{{entityName}}Page,
})
`

export const ROUTE_EDIT_TEMPLATE = `import { createFileRoute } from "@tanstack/react-router"
import { Edit{{entityName}}Page } from "@/features/{{camelCaseTag}}/pages/Edit{{entityName}}Page"

export const Route = createFileRoute("/_protected/{{camelCaseTag}}/$id/edit")({
  component: Edit{{entityName}}Page,
})
`

export const ROUTE_DETAILS_TEMPLATE = `import { createFileRoute } from "@tanstack/react-router"
import { {{entityName}}DetailsPage } from "@/features/{{camelCaseTag}}/pages/{{entityName}}DetailsPage"

export const Route = createFileRoute("/_protected/{{camelCaseTag}}/$id/")({
  component: {{entityName}}DetailsPage,
})
`

export default ROUTE_TEMPLATE
