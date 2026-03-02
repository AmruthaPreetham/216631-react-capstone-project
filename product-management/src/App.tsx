import { BrowserRouter, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import './App.css';
import type { Product } from './services/ProductService';
import { productService } from './services/ProductService';

function ProductList() {
  const [query, setQuery] = useState('');
  const [data, setData] = useState<{ products: Product[]; total: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    productService
      .getAllProducts()
      .then((products) => setData({ products, total: products.length }))
      .finally(() => setLoading(false));
  }, [query]);

  return (
    <div className="container">
      <div className="toolbar">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products..." />
        <button onClick={() => setQuery(query)}>Search</button>
        <button onClick={() => navigate('/products/new')}>Add Product</button>
      </div>
      {loading && <p>Loading...</p>}
      <ul className="list">
        {data?.products.map((p) => (
          <li key={p.id} className="card">
            <img src={p.thumbnail} alt={p.title} />
            <div className="card-body">
              <h3>{p.title}</h3>
              <small>{p.brand}</small>
              <p>{p.description?.slice(0, 100)}...</p>
              <p style={{ color: '#2e7d32', fontWeight: 700 }}>${p.price}</p>
              <div className="badges">
                <span className="badge">Stock: {p.stock ?? '-'}</span>
                <span className="badge">⭐ {p.rating ?? '-'}</span>
              </div>
              <div className="actions">
                <button className="edit" onClick={() => navigate(`/products/${p.id}/edit`)}>Edit</button>
                <button className="delete" onClick={() => navigate(`/products/${p.id}`)}>Delete</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    productService.getProductById(Number(id)).then(setProduct);
  }, [id]);

  const onDelete = async () => {
    if (!id) return;
    await productService.deleteProduct(Number(id));
    navigate('/');
  };

  if (!product) return <p>Loading...</p>;

  return (
    <div className="container">
      <button onClick={() => navigate(-1)}>Back</button>
      <h2>{product.title}</h2>
      <p>{product.description}</p>
      <p>
        <strong>Price:</strong> ${product.price}
      </p>
      <div className="actions">
        <button onClick={() => navigate(`/products/${product.id}/edit`)}>Edit</button>
        <button onClick={onDelete}>Delete</button>
      </div>
    </div>
  );
}

function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [form, setForm] = useState<Partial<Product>>({ title: '', description: '', price: 0, brand: '', category: '' });
  const navigate = useNavigate();

  useEffect(() => {
    if (isEdit && id) {
      productService.getProductById(Number(id)).then((p) =>
        setForm({ title: p.title, description: p.description, price: p.price, brand: p.brand, category: p.category })
      );
    }
  }, [id, isEdit]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isEdit && id) {
        await productService.updateProduct(Number(id), form);
      } else {
        await productService.createProduct(form);
      }
      navigate('/');
    } catch (err) {
      alert('Operation failed');
    }
  };

  return (
    <div className="container">
      <h2>{isEdit ? 'Edit' : 'Create'} Product</h2>
      <form className="form" onSubmit={onSubmit}>
        <label>
          Title
          <input value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        </label>
        <label>
          Description
          <textarea value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
        </label>
        <label>
          Price
          <input type="number" value={form.price ?? 0} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} required />
        </label>
        <label>
          Brand
          <input value={form.brand || ''} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
        </label>
        <label>
          Category
          <input value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })} />
        </label>
        <div className="actions">
          <button type="submit">Save</button>
          <button type="button" onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <header className="header">
        <Link to="/" className="logo">Product Manager</Link>
      </header>
      <Routes>
        <Route path="/" element={<ProductList />} />
        <Route path="/products/new" element={<ProductForm />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/products/:id/edit" element={<ProductForm />} />
      </Routes>
    </BrowserRouter>
  );
}
