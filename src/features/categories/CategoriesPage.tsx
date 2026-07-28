import { useState, type FormEvent } from 'react'
import { isForeignKeyViolation } from '../../lib/postgresErrors'
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useReassignCategoryProducts,
  useUpdateCategory,
  type Category,
} from './categoriesApi'

function CategoryRow({
  category,
  allCategories,
}: {
  category: Category
  allCategories: Category[]
}) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(category.name)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const otherCategories = allCategories.filter((c) => c.id !== category.id)
  const [reassigning, setReassigning] = useState(false)
  const [reassignTargetId, setReassignTargetId] = useState(
    otherCategories[0]?.id ?? '',
  )
  const updateCategory = useUpdateCategory()
  const deleteCategory = useDeleteCategory()
  const reassignProducts = useReassignCategoryProducts()

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await updateCategory.mutateAsync({ id: category.id, name })
    setEditing(false)
  }

  async function handleDelete() {
    setDeleteError(null)
    try {
      await deleteCategory.mutateAsync(category.id)
    } catch (error) {
      if (!isForeignKeyViolation(error)) {
        setDeleteError('Kategorie konnte nicht gelöscht werden.')
        return
      }
      if (otherCategories.length === 0) {
        setDeleteError(
          'Diese Kategorie wird noch verwendet. Lege zuerst eine weitere Kategorie an, um ihre Produkte dorthin zu verschieben.',
        )
        return
      }
      setReassigning(true)
    }
  }

  async function handleReassignAndDelete(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setDeleteError(null)
    try {
      await reassignProducts.mutateAsync({
        fromCategoryId: category.id,
        toCategoryId: reassignTargetId,
      })
      await deleteCategory.mutateAsync(category.id)
      setReassigning(false)
    } catch {
      setDeleteError(
        'Produkte verschieben oder Kategorie löschen fehlgeschlagen.',
      )
    }
  }

  if (editing) {
    return (
      <li>
        <form onSubmit={handleSave}>
          <input
            type="text"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <button type="submit" disabled={updateCategory.isPending}>
            Speichern
          </button>{' '}
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setEditing(false)}
          >
            Abbrechen
          </button>
        </form>
      </li>
    )
  }

  return (
    <li>
      {category.name}{' '}
      <button
        type="button"
        className="btn-secondary"
        onClick={() => setEditing(true)}
      >
        Bearbeiten
      </button>{' '}
      <button
        type="button"
        className="btn-danger"
        onClick={handleDelete}
        disabled={deleteCategory.isPending}
      >
        Löschen
      </button>
      {deleteError && <p role="alert">{deleteError}</p>}

      {reassigning && (
        <form onSubmit={handleReassignAndDelete}>
          <p>
            „{category.name}“ wird noch von mindestens einem Produkt
            verwendet. Wähle eine Kategorie, in die diese Produkte
            verschoben werden sollen, bevor „{category.name}“ gelöscht wird:
          </p>
          <select
            value={reassignTargetId}
            onChange={(event) => setReassignTargetId(event.target.value)}
          >
            {otherCategories.map((other) => (
              <option key={other.id} value={other.id}>
                {other.name}
              </option>
            ))}
          </select>{' '}
          <button
            type="submit"
            className="btn-danger"
            disabled={reassignProducts.isPending || deleteCategory.isPending}
          >
            Produkte verschieben und Kategorie löschen
          </button>{' '}
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setReassigning(false)}
          >
            Abbrechen
          </button>
        </form>
      )}
    </li>
  )
}

export function CategoriesPage() {
  const { data: categories, isPending, error } = useCategories()
  const [newName, setNewName] = useState('')
  const createCategory = useCreateCategory()

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await createCategory.mutateAsync(newName)
    setNewName('')
  }

  return (
    <main>
      <h1>Kategorien</h1>

      {isPending && <p>Lädt…</p>}
      {error && <p role="alert">Kategorien konnten nicht geladen werden.</p>}

      {categories && categories.length === 0 && (
        <p>Noch keine Kategorien angelegt.</p>
      )}

      {categories && categories.length > 0 && (
        <ul>
          {categories.map((category) => (
            <CategoryRow
              key={category.id}
              category={category}
              allCategories={categories}
            />
          ))}
        </ul>
      )}

      <form onSubmit={handleCreate}>
        <label htmlFor="new-category-name">Neue Kategorie</label>
        <br />
        <input
          id="new-category-name"
          type="text"
          required
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
        />
        <button type="submit" disabled={createCategory.isPending}>
          Anlegen
        </button>
      </form>
    </main>
  )
}
