import { useMemo, useState, type FormEvent } from 'react'
import { useCategories, useCreateCategory } from '../categories/categoriesApi'
import { useProducts, type Product } from '../products/productsApi'
import { searchProducts } from '../products/searchProducts'
import { useAddItem } from './inventoryApi'

const NEW_CATEGORY_VALUE = '__new__'

export function AddItemForm({
  boxId,
  onDone,
}: {
  boxId: string
  onDone: () => void
}) {
  const { data: products } = useProducts()
  const { data: categories } = useCategories()
  const createCategory = useCreateCategory()
  const addItem = useAddItem()

  const [name, setName] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [categoryId, setCategoryId] = useState('')
  const [newCategoryName, setNewCategoryName] = useState('')
  const [note, setNote] = useState('')
  const [quantity, setQuantity] = useState(1)

  const suggestions = useMemo(() => {
    if (selectedProduct) return []
    return searchProducts(products ?? [], name)
  }, [products, name, selectedProduct])

  function handleNameChange(value: string) {
    setName(value)
    setSelectedProduct(null)
  }

  function selectSuggestion(product: Product) {
    setSelectedProduct(product)
    setName(product.name)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (selectedProduct) {
      await addItem.mutateAsync({
        kind: 'existing',
        boxId,
        productId: selectedProduct.id,
        quantity,
      })
    } else {
      let finalCategoryId = categoryId
      if (categoryId === NEW_CATEGORY_VALUE) {
        const created = await createCategory.mutateAsync(newCategoryName)
        finalCategoryId = created.id
      }
      await addItem.mutateAsync({
        kind: 'new',
        boxId,
        name,
        categoryId: finalCategoryId,
        note: note.trim() === '' ? null : note,
        quantity,
      })
    }

    onDone()
  }

  const needsNewCategoryName = categoryId === NEW_CATEGORY_VALUE

  return (
    <form onSubmit={handleSubmit}>
      <p>
        <label htmlFor="item-name">Name</label>
        <br />
        <input
          id="item-name"
          type="text"
          required
          autoComplete="off"
          value={name}
          onChange={(event) => handleNameChange(event.target.value)}
        />
      </p>
      {suggestions.length > 0 && (
        <ul>
          {suggestions.map((product) => (
            <li key={product.id}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => selectSuggestion(product)}
              >
                „{product.name}“ übernehmen
              </button>
            </li>
          ))}
        </ul>
      )}
      {selectedProduct && (
        <p>
          Bestehendes Produkt ausgewählt.{' '}
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setSelectedProduct(null)}
          >
            Stattdessen neues Produkt anlegen
          </button>
        </p>
      )}
      {!selectedProduct && (
        <>
          <p>
            <label htmlFor="item-category">Kategorie</label>
            <br />
            <select
              id="item-category"
              required
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              <option value="" disabled>
                Bitte wählen…
              </option>
              {categories?.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
              <option value={NEW_CATEGORY_VALUE}>+ Neue Kategorie</option>
            </select>
          </p>
          {needsNewCategoryName && (
            <p>
              <label htmlFor="new-category">Name der neuen Kategorie</label>
              <br />
              <input
                id="new-category"
                type="text"
                required
                value={newCategoryName}
                onChange={(event) => setNewCategoryName(event.target.value)}
              />
            </p>
          )}
          <p>
            <label htmlFor="item-note">
              Notiz <small>(optional)</small>
            </label>
            <br />
            <input
              id="item-note"
              type="text"
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </p>
        </>
      )}
      <p>
        <label htmlFor="item-quantity">Anzahl</label>
        <br />
        <input
          id="item-quantity"
          type="number"
          min={1}
          required
          value={quantity}
          onChange={(event) => setQuantity(Number(event.target.value))}
        />
      </p>
      {addItem.isError && (
        <p role="alert">Gegenstand konnte nicht eingelagert werden.</p>
      )}
      <button type="submit" disabled={addItem.isPending}>
        {addItem.isPending ? 'Wird eingelagert…' : 'Einlagern'}
      </button>{' '}
      <button type="button" className="btn-secondary" onClick={onDone}>
        Abbrechen
      </button>
    </form>
  )
}
