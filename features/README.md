# features

Backend code, one folder per feature. A request flows top to bottom:

| File | Runs on | Responsibility |
| --- | --- | --- |
| `*.actions.ts` | server (`'use server'`) | What pages call. Wraps the work in `runAction`: session check → validation → service → safe result. |
| `*.schema.ts` | client + server | Yup validation rules, shared by the form and the action so both apply the same rules. |
| `*.service.ts` | server | Business rules (duplicates, required related records, transactions). Throws `AppError` for expected failures. |
| `*.repository.ts` | server | SQL only. Accepts an optional `db` so it can run inside a transaction. |
| `*.types.ts` | client + server | Shapes of the records. |

Shared building blocks live in `lib/`:

- `lib/db/` — connection pool, `query` / `queryOne` / `execute` / `transaction`, MySQL error classification
- `lib/auth/` — signed session cookie
- `lib/actions/` — `ActionResult` (the response shape), `runAction`, `AppError`, and the client helpers `callAction` / `useActionFeedback`
- `lib/masters/` — list / add / edit / delete for the "id + name" master tables, configured per feature:
  `namedMasterRepository` (SQL), `namedMasterService` (duplicates, locking, "in use" checks),
  `createNamedRecord` / `updateNamedRecord` / `deleteNamedRecord` (action bodies), `masterName` / `withRecordId` (schemas)

Every action returns `{ success: true, message, data }` or `{ success: false, code, message, fieldErrors? }`.

To add an "id + name" master, copy `features/vehicle-make/` (four short files) and adjust the table,
columns and allowed characters. If other tables reference it by id, pass `findUsages` to the service
(see `features/branch/`) so it can't be deleted while in use. For anything with more fields, follow
`features/type-of-work/`.

Each admin list page keeps its own form in its own client file (e.g. `app/admin/(admin)/addMake/makes-page.tsx`,
copy it for a new one): an Add button above `DataTable` (`components/ui/datatable.tsx`; pass `onEdit` /
`onDelete` for the row icons) and the form inside the global `Modal` (`components/ui/modal.tsx`).
`useDeleteRecord()` (`lib/actions/use-delete-record.tsx`) gives the `onDelete` handler: it asks in the
global confirm popup (`useConfirm()` from `components/ui/confirm-dialog.tsx`, itself a `Modal`), deletes,
shows the toast and refreshes.
