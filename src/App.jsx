import { useEffect, useState } from 'react';
import { productsData } from './products';
import './styles.css';

const PAGE_SIZE = 5;

export default function App() {
  const [products, setProducts] = useState(productsData);
  const [filteredProducts, setFilteredProducts] = useState(productsData);
  const [view, setView] = useState('list');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  /* ADD / EDIT STATE */
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: '',
    stock: '',
    description: '',
  });
  const [error, setError] = useState('');

  /* SEARCH WITH DEBOUNCE */
  useEffect(() => {
    const timer = setTimeout(() => {
      const result = products.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase())
      );
      setFilteredProducts(result);
      setCurrentPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [search, products]);

  /* PAGINATION */
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );
  const totalPages = Math.ceil(filteredProducts.length / PAGE_SIZE);

  /* FORM HANDLERS */
  const openAddForm = () => {
    setEditProduct(null);
    setFormData({
      name: '',
      price: '',
      category: '',
      stock: '',
      description: '',
    });
    setError('');
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditProduct(product);
    setFormData(product);
    setError('');
    setShowForm(true);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    /* VALIDATION */
    if (!formData.name || !formData.price || !formData.category) {
      setError('Name, Price and Category are required');
      return;
    }

    if (editProduct) {
      // Edit
      setProducts((prev) =>
        prev.map((p) => (p.id === editProduct.id ? formData : p))
      );
    } else {
      // Add
      setProducts((prev) => [...prev, { ...formData, id: Date.now() }]);
    }

    setShowForm(false);
  };

  return (
    <div className="app">
      <h1>Product Management</h1>

      {/* Controls */}
      <div className="controls">
        <input
          placeholder="Search by product name..."
          onChange={(e) => setSearch(e.target.value)}
        />
        <button onClick={() => setView('list')}>List View</button>
        <button onClick={() => setView('card')}>Card View</button>
        <button onClick={openAddForm}>Add Product</button>
      </div>

      {/* Product View */}
      {view === 'list' ? (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Price</th>
              <th>Category</th>
              <th>Stock</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {paginatedProducts.map((product) => (
              <tr key={product.id}>
                <td>{product.name}</td>
                <td>₹{product.price}</td>
                <td>{product.category}</td>
                <td>{product.stock}</td>
                <td>
                  <button onClick={() => openEditForm(product)}>Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="cards">
          {paginatedProducts.map((product) => (
            <div className="card" key={product.id}>
              <h3>{product.name}</h3>
              <p>₹{product.price}</p>
              <p>{product.category}</p>
              <p>Stock: {product.stock}</p>
              <button onClick={() => openEditForm(product)}>Edit</button>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      <div className="pagination">
        {Array.from({ length: totalPages }, (_, i) => (
          <button key={i} onClick={() => setCurrentPage(i + 1)}>
            {i + 1}
          </button>
        ))}
      </div>

      {/* MODAL FORM */}
      {showForm && (
        <div className="modal">
          <form className="form" onSubmit={handleSubmit}>
            <h2>{editProduct ? 'Edit Product' : 'Add Product'}</h2>

            <input
              name="name"
              placeholder="Name *"
              value={formData.name}
              onChange={handleChange}
            />

            <input
              name="price"
              type="number"
              placeholder="Price *"
              value={formData.price}
              onChange={handleChange}
            />

            <input
              name="category"
              placeholder="Category *"
              value={formData.category}
              onChange={handleChange}
            />

            <input
              name="stock"
              type="number"
              placeholder="Stock"
              value={formData.stock}
              onChange={handleChange}
            />

            <textarea
              name="description"
              placeholder="Description"
              value={formData.description}
              onChange={handleChange}
            />

            {error && <p className="error">{error}</p>}

            <div className="form-actions">
              <button type="submit">Save</button>
              <button type="button" onClick={() => setShowForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
