import { useState, type FormEvent } from 'react'
import { isForeignKeyViolation } from '../../lib/postgresErrors'
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
  type Category,
} from './categoriesApi'

function CategoryRow({ category }: { category: Category }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(category.name)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const updateCategory = useUpdateCategory()
  const deleteCategory = useDeleteCategory()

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
      setDeleteError(
        isForeignKeyViolation(error)
          ? 'Diese Kategorie wird noch von mindestens einem Produkt verwendet und kann daher nicht gelöscht werden.'
          : 'Kategorie konnte nicht gelöscht werden.',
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
            <CategoryRow key={category.id} category={category} />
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
