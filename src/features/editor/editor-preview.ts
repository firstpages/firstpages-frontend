import type { InvitationContent } from '@/features/invitations/types'
import { editorPlaceholders as examples, getAccountPlaceholders, getParentPlaceholders } from './editor-placeholders'

const exampleIfEmpty = (value: string, example: string) => value.trim() ? value : example

/** A disposable view model: examples must never become saved or published input. */
export function createEditorPreviewContent(source: InvitationContent): InvitationContent {
  const preview = structuredClone(source)
  for (const key of ['managementTitle', 'groomName', 'brideName', 'date', 'time', 'venueName', 'hall', 'address', 'shareTitle', 'shareDescription'] as const) {
    preview[key] = exampleIfEmpty(source[key], examples[key])
  }
  if (source.parentsEnabled) {
    const parents = source.parents
    preview.parents = parents.map(parent => {
      const index = parents.filter(person => person.side === parent.side).findIndex(person => person.id === parent.id)
      const example = getParentPlaceholders(parent.side, index)
      return { ...parent, relation: exampleIfEmpty(parent.relation, example.relation), name: exampleIfEmpty(parent.name, example.name) }
    })
  }
  if (source.contactsEnabled) {
    preview.contacts = source.contacts.map(person => ({
      ...person,
      name: exampleIfEmpty(person.name, person.side === 'groom' ? preview.groomName : preview.brideName),
      relation: exampleIfEmpty(person.relation, person.side === 'groom' ? '신랑' : '신부'),
    }))
  }
  if (source.accountsEnabled) {
    preview.accounts = source.accounts.map(account => {
      const example = getAccountPlaceholders(account.side)
      return { ...account, relation: exampleIfEmpty(account.relation, example.relation), bank: exampleIfEmpty(account.bank, example.bank), number: exampleIfEmpty(account.number, example.number), holder: exampleIfEmpty(account.holder, example.holder) }
    })
  }
  if (source.rsvp.enabled) {
    preview.rsvp.title = exampleIfEmpty(source.rsvp.title, examples.rsvpTitle)
    preview.rsvp.description = exampleIfEmpty(source.rsvp.description, examples.rsvpDescription)
  }
  return preview
}
