import { useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { api } from '@/api/client'
import useGet from '@/api/useGet'
import useTableState from '@/hooks/useTableState'
import Async from './ui/Async'
import Button from './ui/Button'
import ConfirmDialog from './ui/ConfirmDialog'
import DataTable from './ui/DataTable'
import EmptyState from './ui/EmptyState'
import PageHeader from './ui/PageHeader'
import Pagination from './ui/Pagination'
import SearchInput from './ui/SearchInput'
import { useToast } from './ui/useToast'
import FormModal from './FormModal'
import useLookups from './useLookups'

// API values -> form strings (times shown as HH:mm, passwords never pre-filled).
function toForm(fields, item) {
  return Object.fromEntries(fields.map(({ name, type }) => {
    if (!item || type === 'password') return [name, '']
    const value = item[name] ?? ''
    return [name, type === 'time' ? String(value).slice(0, 5) : String(value)]
  }))
}

// One generic list/add/edit/delete screen, configured per resource (mirrors the back end's CrudController).
export default function CrudPage({ title, subtitle, singular, endpoint, columns, fields, query = {}, fixed = {}, heading = true, actions, toolbar, empty, deleteNote, onDeleted }) {
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const toast = useToast()
  const lookups = useLookups(fields)
  const queryString = new URLSearchParams(Object.entries(query).filter(([, v]) => v != null && v !== '')).toString()
  const state = useGet(queryString ? `${endpoint}?${queryString}` : endpoint)
  const tableColumns = useMemo(() => columns.map((c) => ({ label: c.label, value: (item) => (c.render ? c.render(item, lookups) : item[c.key]), sortValue: c.sortValue })), [columns, lookups])
  const table = useTableState(state.data ?? [], tableColumns)
  const noun = singular.toLowerCase()

  async function save(body) {
    const payload = { ...body, ...fixed }
    if (editing.item) await api.put(`${endpoint}/${editing.item.id}`, payload)
    else await api.post(endpoint, payload)
    toast({ text: `${singular} ${editing.item ? 'updated' : 'added'}.` })
    setEditing(null)
    state.reload()
  }

  async function remove() {
    await api.delete(`${endpoint}/${deleting.id}`)
    toast({ text: `${singular} deleted.` })
    onDeleted?.(deleting)
    setDeleting(null)
    state.reload()
  }

  const addButton = <Button icon={Plus} onClick={() => setEditing({ item: null })}>Add {singular}</Button>
  const rowActions = (item) => (
    <>
      {actions?.(item)}
      <Button size="sm" variant="ghost" icon={Pencil} onClick={() => setEditing({ item })}>Edit</Button>
      <Button size="sm" variant="ghost" className="text-danger" icon={Trash2} onClick={() => setDeleting(item)}>Delete</Button>
    </>
  )

  return (
    <>
      {heading ? <PageHeader title={title} subtitle={subtitle}>{addButton}</PageHeader>
        : <div className="d-flex flex-wrap gap-2 align-items-center mb-3"><h2 className="h6 mb-0 me-auto">{title}</h2>{addButton}</div>}
      <div className="d-flex flex-wrap gap-2 align-items-end mb-3">
        <SearchInput value={table.search} onChange={table.setSearch} placeholder={`Search ${title.toLowerCase()}`} label={`Search ${title}`} />
        {toolbar}
      </div>
      <Async state={state} empty={empty ?? <EmptyState title={`No ${noun} records yet`} text={`Use "Add ${singular}" to create the first one.`} />}>
        {() => (table.total === 0
          ? <EmptyState title="No matches" text={`Nothing matches "${table.search}".`} />
          : <>
              <DataTable columns={tableColumns} items={table.rows} sort={table.sort} onSort={table.toggleSort} actions={rowActions} />
              <Pagination page={table.page} pageSize={table.pageSize} total={table.total} onPage={table.setPage} onPageSize={table.setPageSize} />
            </>)}
      </Async>
      {editing && (
        <FormModal title={`${editing.item ? 'Edit' : 'Add'} ${singular}`} fields={fields} initial={toForm(fields, editing.item)}
          lookups={lookups} isNew={!editing.item} onSubmit={save} onClose={() => setEditing(null)} />
      )}
      {deleting && (
        <ConfirmDialog title={`Delete ${noun}?`} confirmLabel="Delete" variant="danger" onConfirm={remove} onClose={() => setDeleting(null)}>
          {deleteNote ?? `This permanently removes the ${noun}. This cannot be undone.`}
        </ConfirmDialog>
      )}
    </>
  )
}
