import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, Bell, Boxes, Check,
  ChevronDown, ChevronRight, CircleHelp, ClipboardList, Command, Download,
  LayoutDashboard, LogOut, Menu, MoreHorizontal, Package, Plus, Search,
  Settings, ShieldCheck, ShoppingBag, SlidersHorizontal, Sparkles, Truck,
  Users, X, ArrowUpDown, RefreshCw, LockKeyhole, Eye, EyeOff, Warehouse,
  ChartNoAxesCombined, BadgeCheck, CircleUserRound, Clock3, ArrowRight,
  PackagePlus, PackageMinus, CircleDollarSign, Ban
} from 'lucide-react';
import { api, clearSession, readSession, saveSession } from './api';

const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(value || 0));
const shortId = value => value ? `${value.slice(0, 8)}…` : '—';
const dateLabel = value => value ? new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const initials = name => (name || 'SM').split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase();

function Notice({ toast, onClose }) {
  useEffect(() => { if (!toast) return; const timer = setTimeout(onClose, 3600); return () => clearTimeout(timer); }, [toast, onClose]);
  if (!toast) return null;
  return <div className={`notice ${toast.type || 'success'}`}><span className="notice-mark">{toast.type === 'error' ? <AlertTriangle size={17}/> : <Check size={17}/>}</span><span>{toast.message}</span><button onClick={onClose} aria-label="Dismiss"><X size={16}/></button></div>;
}

function Modal({ title, subtitle, onClose, children, wide = false }) {
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <section className={`modal ${wide ? 'modal-wide' : ''}`}>
      <div className="modal-head"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="icon-button" onClick={onClose}><X size={19}/></button></div>
      {children}
    </section>
  </div>;
}

function Field({ label, children, hint }) {
  return <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}

function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const update = e => setForm(v => ({ ...v, [e.target.name]: e.target.value }));
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const result = mode === 'login' ? await api.login({ email: form.email, password: form.password }) : await api.register(form);
      saveSession(result); onAuthenticated(result);
    } catch (err) { setError(err.message || 'Unable to sign in. Check your details and try again.'); }
    finally { setBusy(false); }
  }
  return <main className="auth-page">
    <section className="auth-story">
      <div className="brand brand-light"><span className="brand-mark"><Boxes size={21}/></span><span>stockman<span className="brand-period">.</span></span></div>
      <div className="story-copy"><div className="eyebrow light-eyebrow"><span/> INVENTORY, IN GOOD ORDER</div><h1>Know what you have.<br/><em>Move with confidence.</em></h1><p>A calmer way to manage stock, orders and the small details that keep a business moving.</p></div>
      <div className="story-art" aria-hidden="true"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-card card-back"><div className="art-card-top"><span>STOCK HEALTH</span><span className="art-dot green"/></div><div className="art-bars"><i/><i/><i/><i/><i/><i/><i/></div><div className="art-card-foot"><b>86.4%</b><span>Healthy inventory</span></div></div><div className="art-card card-front"><div className="art-card-top"><span>INBOUND SHIPMENT</span><Truck size={16}/></div><div className="shipment-line"><span className="shipment-icon"><PackagePlus size={20}/></span><div><b>Restock received</b><small>PO · SM-2048</small></div><strong>+240</strong></div><div className="shipment-progress"><span/></div><small className="muted-light">Stock updated just now</small></div><div className="art-floating"><span><BadgeCheck size={15}/></span> All systems clear</div></div>
      <div className="story-footer"><span>BUILT FOR THE WORK BEHIND THE WORK.</span><span>01 — 03</span></div>
    </section>
    <section className="auth-panel"><div className="auth-panel-inner">
      <div className="mobile-brand brand"><span className="brand-mark"><Boxes size={20}/></span><span>stockman<span className="brand-period">.</span></span></div>
      <div className="auth-kicker">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</div>
      <h2>{mode === 'login' ? 'Sign in to your workspace' : 'Create your account'}</h2>
      <p className="auth-description">{mode === 'login' ? 'Your operations are right where you left them.' : 'Set up a customer account to start placing orders.'}</p>
      <form onSubmit={submit} className="auth-form">
        {mode === 'register' && <Field label="Full name"><input name="fullName" autoComplete="name" placeholder="Your name" value={form.fullName} onChange={update} required maxLength={120}/></Field>}
        <Field label="Email address"><input name="email" type="email" autoComplete="email" placeholder="you@company.com" value={form.email} onChange={update} required/></Field>
        <Field label="Password"><div className="password-wrap"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder={mode === 'login' ? 'Enter your password' : 'At least 10 characters'} value={form.password} onChange={update} required minLength={mode === 'register' ? 10 : 1}/><button type="button" onClick={() => setShowPassword(v => !v)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></Field>
        {error && <div className="form-error"><AlertTriangle size={16}/>{error}</div>}
        <button className="primary-button auth-submit" disabled={busy}>{busy ? <span className="spinner"/> : null}{mode === 'login' ? 'Sign in' : 'Create account'}<ArrowRight size={17}/></button>
      </form>
      <div className="auth-switch">{mode === 'login' ? 'New to StockMan?' : 'Already have an account?'} <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}> {mode === 'login' ? 'Create an account' : 'Sign in'}</button></div>
      <div className="auth-security"><ShieldCheck size={15}/> Your workspace is protected with encrypted authentication.</div>
    </div><div className="auth-bottom"><span>© 2026 StockMan</span><span>Thoughtful tools for better operations.</span></div></section>
  </main>;
}

function Sidebar({ page, setPage, role, onLogout, collapsed, setCollapsed }) {
  const groups = [
    { label: 'WORKSPACE', items: [{ id: 'overview', label: 'Overview', icon: LayoutDashboard }, { id: 'products', label: 'Products', icon: Package }, { id: 'inventory', label: 'Inventory', icon: Boxes }, { id: 'orders', label: 'Orders', icon: ClipboardList }] },
  ];
  return <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}>
    <div className="sidebar-brand"><div className="brand brand-light"><span className="brand-mark"><Boxes size={20}/></span>{!collapsed && <span>stockman<span className="brand-period">.</span></span>}</div><button className="sidebar-collapse" onClick={() => setCollapsed(v => !v)} title="Collapse sidebar"><ChevronDown size={16}/></button></div>
    <div className="workspace-switch"><div className="workspace-avatar">N</div>{!collapsed && <div className="workspace-name"><b>Northstar Supply</b><small>{role === 'ADMIN' ? 'Administrator' : role === 'STAFF' ? 'Operations team' : 'Customer workspace'}</small></div>}{!collapsed && <ChevronDown size={15}/>}</div>
    <nav className="side-nav">{groups.map(group => <div className="nav-group" key={group.label}><div className="nav-label">{!collapsed && group.label}</div>{group.items.map(item => <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => setPage(item.id)} title={collapsed ? item.label : undefined}><item.icon size={18}/>{!collapsed && <span>{item.label}</span>}{!collapsed && item.id === 'inventory' && <span className="nav-live"/>}</button>)}</div>)}</nav>
    <div className="sidebar-bottom"><div className="help-card">{!collapsed && <><div className="help-icon"><CircleHelp size={17}/></div><b>Need a hand?</b><p>Find your way around StockMan.</p><button onClick={() => setPage('help')}>Visit help centre <ArrowRight size={13}/></button></>}</div><button className="nav-item logout-item" onClick={onLogout}><LogOut size={18}/>{!collapsed && <span>Sign out</span>}</button><div className="sidebar-version">{!collapsed && <><span className="version-dot"/> All systems operational <small>v1.0.0</small></>}</div></div>
  </aside>;
}

function Topbar({ user, search, setSearch, onRefresh, onLogout, pageTitle }) {
  return <header className="topbar"><div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14}/><b>{pageTitle}</b></div><div className="topbar-actions"><label className="global-search"><Search size={16}/><input placeholder="Search products, SKU…" value={search} onChange={e => setSearch(e.target.value)}/><kbd>⌘ K</kbd></label><button className="icon-button refresh-button" onClick={onRefresh} title="Refresh data"><RefreshCw size={17}/></button><button className="icon-button notification-button" title="Notifications"><Bell size={17}/><i/></button><div className="top-divider"/><button className="profile-trigger" onClick={onLogout}><span className="avatar">{initials(user?.fullName)}</span><span className="profile-meta"><b>{user?.fullName || 'StockMan user'}</b><small>{user?.role || 'CUSTOMER'}</small></span><ChevronDown size={14}/></button></div></header>;
}

function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function MetricCard({ label, value, note, icon: Icon, tone = 'blue', trend, foot }) {
  return <article className="metric-card"><div className="metric-top"><span>{label}</span><span className={`metric-icon ${tone}`}><Icon size={19}/></span></div><div className="metric-value">{value}</div><div className="metric-bottom"><span className={trend?.startsWith('+') ? 'positive' : 'neutral'}>{trend && <ArrowUpRight size={14}/>} {trend}</span><span>{note}</span></div>{foot && <div className="metric-foot">{foot}</div>}</article>;
}

function StockHealth({ inventory }) {
  const low = inventory.filter(i => i.lowStock || i.quantity <= i.reorderLevel).length;
  const healthy = Math.max(inventory.length - low, 0);
  const ratio = inventory.length ? Math.round((healthy / inventory.length) * 100) : 0;
  return <section className="panel stock-health"><div className="panel-heading"><div><h3>Stock health</h3><p>Inventory at a glance</p></div><button className="more-button"><MoreHorizontal size={19}/></button></div><div className="health-content"><div className="donut-wrap"><div className="donut" style={{ '--healthy': `${ratio}%` }}><div><strong>{ratio}%</strong><small>Healthy</small></div></div></div><div className="health-legend"><div><i className="legend-dot healthy-dot"/><span>Healthy stock</span><b>{healthy}</b></div><div><i className="legend-dot low-dot"/><span>Needs attention</span><b>{low}</b></div><div className="legend-note">{low === 0 ? 'Everything is comfortably above its reorder point.' : `${low} ${low === 1 ? 'item needs' : 'items need'} a closer look.`}</div></div></div></section>
}

function Dashboard({ summary, inventory, orders, products, setPage }) {
  const low = inventory.filter(i => i.lowStock || i.quantity <= i.reorderLevel).sort((a,b) => a.quantity - b.quantity).slice(0, 5);
  const latestOrders = [...orders].slice(0, 5);
  const units = summary?.unitsInStock ?? inventory.reduce((s, i) => s + i.quantity, 0);
  const openOrders = summary?.openOrders ?? orders.filter(o => o.status === 'PLACED').length;
  return <>
    <PageHeading eyebrow="MONDAY, IN CONTROL" title="Good morning." description="Here's the pulse of your stockroom today." action={<button className="secondary-button" onClick={() => setPage('inventory')}><SlidersHorizontal size={16}/> Manage stock</button>}/>
    <div className="metric-grid">
      <MetricCard label="Active products" value={(summary?.activeProducts ?? products.length).toLocaleString('en-IN')} note="Across your catalogue" icon={Package} tone="blue" foot="Product catalogue"/>
      <MetricCard label="Units in stock" value={units.toLocaleString('en-IN')} note="Across tracked inventory" icon={Boxes} tone="teal" foot="Live quantity"/>
      <MetricCard label="Low stock items" value={(summary?.lowStockItems ?? low.length).toLocaleString('en-IN')} note="At or below reorder level" icon={AlertTriangle} tone="amber" trend="" foot="Needs attention"/>
      <MetricCard label="Open orders" value={openOrders.toLocaleString('en-IN')} note="Awaiting fulfilment" icon={ClipboardList} tone="violet" foot="Order pipeline"/>
    </div>
    <div className="dashboard-main-grid">
      <section className="panel priority-panel"><div className="panel-heading"><div><div className="panel-eyebrow">ACTION REQUIRED</div><h3>Restock watch</h3><p>Items approaching or below their reorder point.</p></div><button className="text-button" onClick={() => setPage('inventory')}>View inventory <ArrowRight size={14}/></button></div>
        {low.length ? <div className="table-wrap"><table><thead><tr><th>Product</th><th>Available</th><th>Reorder at</th><th>Status</th></tr></thead><tbody>{low.map(item => <tr key={item.id}><td><div className="product-cell"><span className="product-thumb">{(item.productName || 'P').slice(0,1)}</span><div><b>{item.productName}</b><small>{item.sku}</small></div></div></td><td><b className="qty-low">{item.quantity}</b></td><td>{item.reorderLevel}</td><td><span className="status-pill warning"><i/>Low stock</span></td></tr>)}</tbody></table></div> : <div className="empty-inline"><span className="empty-icon"><BadgeCheck size={20}/></span><div><b>You're in good shape</b><p>No items are currently below their reorder point.</p></div></div>}
      </section>
      <StockHealth inventory={inventory}/>
    </div>
    <div className="bottom-grid">
      <section className="panel orders-panel"><div className="panel-heading"><div><h3>Recent orders</h3><p>The latest activity in your workspace.</p></div><button className="text-button" onClick={() => setPage('orders')}>All orders <ArrowRight size={14}/></button></div>
        {latestOrders.length ? <div className="order-list">{latestOrders.map(order => <div className="order-row" key={order.id}><div className="order-symbol"><ShoppingBag size={17}/></div><div className="order-summary"><b>Order #{shortId(order.id)}</b><small>{dateLabel(order.createdAt)} · {order.items?.length || 0} line items</small></div><div className="order-total">{money(order.totalAmount)}</div><span className={`status-pill ${order.status === 'CANCELLED' ? 'muted' : 'success'}`}>{order.status === 'PLACED' ? 'Placed' : 'Cancelled'}</span></div>)}</div> : <div className="empty-inline compact"><div><b>No orders yet</b><p>Orders will appear here once customers check out.</p></div></div>}
      </section>
      <section className="panel quick-panel"><div className="panel-heading"><div><h3>Quick actions</h3><p>Common tasks, one click away.</p></div><Sparkles size={18} className="sparkle-icon"/></div><button className="quick-action" onClick={() => setPage('products')}><span className="quick-icon blue"><PackagePlus size={18}/></span><span><b>Add a product</b><small>Grow your catalogue</small></span><ChevronRight size={17}/></button><button className="quick-action" onClick={() => setPage('inventory')}><span className="quick-icon orange"><ArrowUpDown size={18}/></span><span><b>Adjust stock</b><small>Receive or reduce units</small></span><ChevronRight size={17}/></button><button className="quick-action" onClick={() => setPage('orders')}><span className="quick-icon purple"><ClipboardList size={18}/></span><span><b>Create an order</b><small>Start a new checkout</small></span><ChevronRight size={17}/></button></section>
    </div>
  </>;
}

function ProductsPage({ products, onRefresh, onToast, canManage }) {
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState({ name: '', sku: '', description: '', price: '' });
  function openCreate() { setEditTarget(null); setForm({ name:'', sku:'', description:'', price:'' }); setShowForm(true); }
  function openEdit(product) { setEditTarget(product); setForm({ name: product.name, sku: product.sku, description: product.description || '', price: String(product.price) }); setShowForm(true); }
  async function create(e) {
    e.preventDefault(); setBusy(true);
    try {
      const payload = { ...form, price: Number(form.price) };
      if (editTarget) await api.updateProduct(editTarget.id, payload);
      else await api.createProduct(payload);
      setShowForm(false); setEditTarget(null); setForm({ name:'', sku:'', description:'', price:'' });
      onToast(editTarget ? 'Product details updated.' : 'Product added to your catalogue.'); await onRefresh();
    } catch (err) { onToast(err.message, 'error'); } finally { setBusy(false); }
  }
  async function archive(product) {
    if (!window.confirm(`Archive ${product.name}? It will no longer be available for new orders.`)) return;
    try { await api.archiveProduct(product.id); onToast('Product archived.'); await onRefresh(); }
    catch (err) { onToast(err.message, 'error'); }
  }
  return <>
    <PageHeading eyebrow="CATALOGUE" title="Products" description="The items your business buys, stores and sells." action={canManage && <button className="primary-button" onClick={openCreate}><Plus size={17}/> Add product</button>}/>
    <div className="toolbar-panel"><div className="toolbar-count"><b>{products.length}</b> products in catalogue</div><div className="toolbar-right"><span className="filter-chip"><SlidersHorizontal size={14}/> All products</span><button className="icon-button" onClick={onRefresh}><RefreshCw size={16}/></button></div></div>
    <section className="panel data-panel"><div className="table-wrap"><table><thead><tr><th>Product</th><th>SKU</th><th>Unit price</th><th>Status</th><th>Created</th>{canManage && <th>Actions</th>}</tr></thead><tbody>{products.map(p => <tr key={p.id}><td><div className="product-cell"><span className="product-thumb">{p.name.slice(0,1).toUpperCase()}</span><div><b>{p.name}</b><small>{p.description || 'No description added'}</small></div></div></td><td><span className="sku-label">{p.sku}</span></td><td className="price-value">{money(p.price)}</td><td><span className={`status-pill ${p.active ? 'success' : 'muted'}`}><i/>{p.active ? 'Active' : 'Archived'}</span></td><td>{dateLabel(p.createdAt)}</td>{canManage && <td><div className="row-actions"><button className="small-action" onClick={() => openEdit(p)}>Edit</button>{p.active && <button className="small-action danger-action" onClick={() => archive(p)}>Archive</button>}</div></td>}</tr>)}</tbody></table>{!products.length && <div className="empty-state"><Package size={27}/><b>No products in the catalogue</b><span>Add your first product to begin tracking stock.</span></div>}</div></section>
    {showForm && <Modal title={editTarget ? "Edit product" : "Add a product"} subtitle={editTarget ? "Update catalogue details for this item." : "Add a new item to the StockMan catalogue."} onClose={() => setShowForm(false)}><form className="modal-form" onSubmit={create}><Field label="Product name"><input autoFocus required maxLength={150} placeholder="e.g. Wireless keyboard" value={form.name} onChange={e => setForm({...form,name:e.target.value})}/></Field><Field label="SKU" hint="A unique stock keeping unit."><input required maxLength={50} placeholder="e.g. KEY-204" value={form.sku} onChange={e => setForm({...form,sku:e.target.value.toUpperCase()})}/></Field><Field label="Description"><textarea rows="3" maxLength={1000} placeholder="A short description of this product" value={form.description} onChange={e => setForm({...form,description:e.target.value})}/></Field><Field label="Unit price (INR)"><div className="input-prefix"><span>₹</span><input type="number" min="0.01" step="0.01" required placeholder="0.00" value={form.price} onChange={e => setForm({...form,price:e.target.value})}/></div></Field><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? 'Saving…' : editTarget ? 'Save changes' : 'Save product'}</button></div></form></Modal>}
  </>;
}

function InventoryPage({ inventory, products, onRefresh, onToast, canManage }) {
  const [dialog, setDialog] = useState(null);
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [reorderLevel, setReorderLevel] = useState('10');
  const [busy, setBusy] = useState(false);
  const low = inventory.filter(i => i.lowStock || i.quantity <= i.reorderLevel);
  const noInventoryProducts = products.filter(p => !inventory.some(i => i.productId === p.id) && p.active);
  function open(kind, item = null) { setDialog({kind,item}); setProductId(item?.productId || ''); setQuantity(''); setReorderLevel(String(item?.reorderLevel ?? 10)); }
  async function submit(e) {
    e.preventDefault(); setBusy(true);
    try {
      const qty = Number(quantity);
      if (dialog.kind === 'create') await api.createInventory(productId, { quantity: qty, reorderLevel: Number(reorderLevel) });
      if (dialog.kind === 'add') await api.addStock(dialog.item.productId, qty);
      if (dialog.kind === 'reduce') await api.reduceStock(dialog.item.productId, qty);
      onToast(dialog.kind === 'create' ? 'Inventory record created.' : `Stock ${dialog.kind === 'add' ? 'received' : 'reduced'} successfully.`);
      setDialog(null); await onRefresh();
    } catch (err) { onToast(err.message, 'error'); } finally { setBusy(false); }
  }
  return <>
    <PageHeading eyebrow="STOCK CONTROL" title="Inventory" description="Keep an eye on availability and make stock adjustments." action={canManage && <button className="primary-button" onClick={() => open('create')}><Plus size={17}/> Set up inventory</button>}/>
    <div className="inventory-summary"><div className="summary-strip"><span className="summary-icon teal"><Boxes size={18}/></span><div><small>Tracked SKUs</small><b>{inventory.length}</b></div></div><div className="summary-strip"><span className="summary-icon amber"><AlertTriangle size={18}/></span><div><small>Low stock</small><b>{low.length}</b></div></div><div className="summary-strip"><span className="summary-icon blue"><Package size={18}/></span><div><small>Not yet stocked</small><b>{noInventoryProducts.length}</b></div></div></div>
    <section className="panel data-panel"><div className="panel-heading table-title"><div><h3>Stock overview</h3><p>Current quantity compared with each reorder point.</p></div><div className="legend-inline"><span><i className="legend-dot healthy-dot"/> Healthy</span><span><i className="legend-dot low-dot"/> Low stock</span></div></div><div className="table-wrap"><table><thead><tr><th>Product</th><th>Available</th><th>Reorder point</th><th>Stock level</th><th>Status</th><th>Actions</th></tr></thead><tbody>{inventory.map(item => { const isLow = item.lowStock || item.quantity <= item.reorderLevel; const pct = item.reorderLevel === 0 ? 100 : Math.min(100, Math.round(item.quantity / (item.reorderLevel * 2) * 100)); return <tr key={item.id}><td><div className="product-cell"><span className="product-thumb">{(item.productName || 'P').slice(0,1)}</span><div><b>{item.productName}</b><small>{item.sku}</small></div></div></td><td><b className={isLow ? 'qty-low' : 'qty-normal'}>{item.quantity}</b><small className="table-unit">units</small></td><td>{item.reorderLevel} <small className="table-unit">units</small></td><td><div className="stock-meter"><span className={isLow ? 'meter-low' : ''} style={{width:`${pct}%`}}/></div></td><td><span className={`status-pill ${isLow ? 'warning' : 'success'}`}><i/>{isLow ? 'Low stock' : 'In stock'}</span></td><td>{canManage && <div className="row-actions"><button className="small-action receive" onClick={() => open('add',item)} title="Receive stock"><Plus size={14}/> Add</button><button className="small-action" onClick={() => open('reduce',item)} title="Reduce stock"><ArrowDownRight size={14}/></button></div>}</td></tr>})}</tbody></table>{!inventory.length && <div className="empty-state"><Boxes size={27}/><b>No inventory records yet</b><span>Set up stock for one of your active products.</span></div>}</div></section>
    {dialog && <Modal title={dialog.kind === 'create' ? 'Set up inventory' : dialog.kind === 'add' ? 'Receive stock' : 'Reduce stock'} subtitle={dialog.kind === 'create' ? 'Choose a product and set its opening quantity.' : `${dialog.item?.productName} · ${dialog.item?.sku}`} onClose={() => setDialog(null)}>
      <form className="modal-form" onSubmit={submit}>
        {dialog.kind === 'create' && <Field label="Product"><select required value={productId} onChange={e => setProductId(e.target.value)}><option value="">Choose a product</option>{noInventoryProducts.map(p => <option value={p.id} key={p.id}>{p.name} · {p.sku}</option>)}</select></Field>}
        <Field label={dialog.kind === 'create' ? 'Opening quantity' : dialog.kind === 'add' ? 'Units received' : 'Units to reduce'}><input autoFocus required type="number" min={dialog.kind === 'create' ? 0 : 1} step="1" placeholder="Enter quantity" value={quantity} onChange={e => setQuantity(e.target.value)}/></Field>
        {dialog.kind === 'create' && <Field label="Reorder level" hint="You'll see a low-stock alert when quantity reaches this number."><input type="number" min="0" step="1" required value={reorderLevel} onChange={e => setReorderLevel(e.target.value)}/></Field>}
        {dialog.kind !== 'create' && <div className="stock-context"><span>Current available quantity</span><b>{dialog.item?.quantity} units</b></div>}
        <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setDialog(null)}>Cancel</button><button className="primary-button" disabled={busy || (dialog.kind === 'create' && noInventoryProducts.length === 0)}>{busy ? 'Saving…' : dialog.kind === 'create' ? 'Create inventory' : dialog.kind === 'add' ? 'Confirm receipt' : 'Confirm reduction'}</button></div>
      </form>
    </Modal>}
  </>;
}

function OrdersPage({ orders, products, onRefresh, onToast, canManage }) {
  const [showCreate, setShowCreate] = useState(false);
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [busy, setBusy] = useState(false);
  async function place(e) {
    e.preventDefault(); setBusy(true);
    try { const response = await api.createOrder([{ productId, quantity: Number(quantity) }]); onToast(`Order ${shortId(response.id)} placed successfully.`); setShowCreate(false); setProductId(''); setQuantity('1'); await onRefresh(); }
    catch (err) { onToast(err.message, 'error'); } finally { setBusy(false); }
  }
  async function fulfill(order) {
    try { await api.fulfillOrder(order.id); onToast('Order marked as fulfilled.'); await onRefresh(); }
    catch (err) { onToast(err.message, 'error'); }
  }
  async function cancel(order) {
    if (!window.confirm(`Cancel order ${shortId(order.id)}? Stock will be returned to inventory.`)) return;
    try { await api.cancelOrder(order.id); onToast('Order cancelled and stock restored.'); await onRefresh(); }
    catch (err) { onToast(err.message, 'error'); }
  }
  return <>
    <PageHeading eyebrow="ORDER DESK" title="Orders" description="A clear view of what has been placed and what needs attention." action={<button className="primary-button" onClick={() => setShowCreate(true)}><Plus size={17}/> New order</button>}/>
    <div className="toolbar-panel"><div className="toolbar-count"><b>{orders.length}</b> {canManage ? "orders in this workspace" : "orders in your account"}</div><div className="toolbar-right"><span className="filter-chip"><ClipboardList size={14}/> All orders</span><button className="icon-button" onClick={onRefresh}><RefreshCw size={16}/></button></div></div>
    <section className="panel data-panel"><div className="table-wrap"><table><thead><tr><th>Order</th><th>Date placed</th><th>Items</th><th>Total</th><th>Status</th><th>Action</th></tr></thead><tbody>{orders.map(order => <tr key={order.id}><td><b className="order-id">#{shortId(order.id)}</b></td><td>{dateLabel(order.createdAt)}</td><td>{order.items?.reduce((s,i) => s + i.quantity, 0) || 0} units <small className="table-unit">· {order.items?.length || 0} products</small></td><td className="price-value">{money(order.totalAmount)}</td><td><span className={`status-pill ${order.status === 'PLACED' || order.status === 'FULFILLED' ? 'success' : 'muted'}`}><i/>{order.status === 'PLACED' ? 'Placed' : order.status === 'FULFILLED' ? 'Fulfilled' : 'Cancelled'}</span></td><td>{order.status === 'PLACED' && (canManage ? <button className="small-action receive" onClick={() => fulfill(order)}><Check size={14}/> Fulfil</button> : <button className="small-action danger-action" onClick={() => cancel(order)}><Ban size={14}/> Cancel</button>)}</td></tr>)}</tbody></table>{!orders.length && <div className="empty-state"><ClipboardList size={27}/><b>No orders yet</b><span>Place an order to see it here.</span></div>}</div></section>
    {showCreate && <Modal title="Create an order" subtitle="Place an order for an active product. Stock is checked and reserved immediately." onClose={() => setShowCreate(false)}><form className="modal-form" onSubmit={place}><Field label="Product"><select required value={productId} onChange={e => setProductId(e.target.value)}><option value="">Choose a product</option>{products.filter(p => p.active).map(p => <option value={p.id} key={p.id}>{p.name} · {p.sku} · {money(p.price)}</option>)}</select></Field><Field label="Quantity"><input type="number" min="1" step="1" required value={quantity} onChange={e => setQuantity(e.target.value)}/></Field><div className="form-note"><ShieldCheck size={16}/> Stock availability is validated by the server before an order is placed.</div><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowCreate(false)}>Cancel</button><button className="primary-button" disabled={busy || !productId}>{busy ? 'Placing…' : 'Place order'}</button></div></form></Modal>}
  </>;
}

function HelpPage() {
  return <><PageHeading eyebrow="SUPPORT" title="Help centre" description="A few notes to help you get the most out of StockMan."/><div className="help-grid"><article className="panel help-tile"><div className="quick-icon blue"><Package size={20}/></div><h3>Products</h3><p>Keep your product names, SKUs and unit prices tidy. SKUs must be unique.</p></article><article className="panel help-tile"><div className="quick-icon orange"><Boxes size={20}/></div><h3>Inventory</h3><p>Set opening stock and reorder levels. Use receive or reduce to record stock movements.</p></article><article className="panel help-tile"><div className="quick-icon purple"><ClipboardList size={20}/></div><h3>Orders</h3><p>Order placement checks available stock and reserves units in one transaction.</p></article></div></>;
}

export default function App() {
  const [session, setSession] = useState(readSession());
  const [page, setPage] = useState('overview');
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [loadError, setLoadError] = useState('');
  const canManage = ['ADMIN', 'STAFF'].includes(session?.role);
  const isAdmin = session?.role === 'ADMIN';
  const pageTitles = { overview: 'Overview', products: 'Products', inventory: 'Inventory', orders: 'Orders', help: 'Help centre' };
  const showToast = useCallback((message, type = 'success') => setToast({ message, type }), []);
  const dismissToast = useCallback(() => setToast(null), []);

  const refresh = useCallback(async () => {
    if (!session?.token) return;
    setLoading(true); setLoadError('');
    const tasks = await Promise.allSettled([
      api.products(search),
      canManage ? api.inventory() : Promise.resolve([]),
      canManage ? api.lowStock() : Promise.resolve([]),
      api.orders(canManage),
      canManage ? api.summary() : Promise.resolve(null)
    ]);
    const [p, inv, low, ord, sum] = tasks;
    if (p.status === 'fulfilled') setProducts(p.value || []);
    else setLoadError(p.reason.message);
    if (inv.status === 'fulfilled') setInventory(inv.value || []);
    else if (inv.reason?.status === 401 || inv.reason?.status === 403) setLoadError('Your account does not have permission to manage inventory. Sign in with an administrator or staff account.');
    if (ord.status === 'fulfilled') setOrders(ord.value || []);
    if (sum.status === 'fulfilled') setSummary(sum.value);
    setLoading(false);
  }, [session, search, canManage]);

  useEffect(() => { if (session?.token) refresh(); }, [session?.token, refresh]);
  useEffect(() => { const handler = e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); document.querySelector('.global-search input')?.focus(); } }; window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown', handler); }, []);

  function logout() { clearSession(); setSession(null); setPage('overview'); setProducts([]); setInventory([]); setOrders([]); }
  if (!session?.token) return <><AuthScreen onAuthenticated={setSession}/><Notice toast={toast} onClose={dismissToast}/></>;

  return <div className="app-shell"><Sidebar page={page} setPage={setPage} role={session.role} onLogout={logout} collapsed={collapsed} setCollapsed={setCollapsed}/><main className="main-area"><Topbar user={session} search={search} setSearch={setSearch} onRefresh={refresh} onLogout={logout} pageTitle={pageTitles[page] || 'Workspace'}/><div className="page-content">{loadError && <div className="permission-banner"><AlertTriangle size={17}/><span>{loadError}</span><button onClick={() => setLoadError('')}><X size={16}/></button></div>}{loading && <div className="loading-line"><span/> Syncing workspace data…</div>}
    {page === 'overview' && <Dashboard summary={summary} inventory={inventory} orders={orders} products={products} setPage={setPage}/>}
    {page === 'products' && <ProductsPage products={products} onRefresh={refresh} onToast={showToast} canManage={isAdmin}/>}
    {page === 'inventory' && (canManage ? <InventoryPage inventory={inventory} products={products} onRefresh={refresh} onToast={showToast} canManage={canManage}/> : <div className="access-card"><LockKeyhole size={28}/><h2>Inventory access is restricted</h2><p>Sign in with an administrator or staff account to manage stock.</p></div>)}
    {page === 'orders' && <OrdersPage orders={orders} products={products} onRefresh={refresh} onToast={showToast} canManage={canManage}/>}
    {page === 'help' && <HelpPage/>}
    <footer className="page-footer"><span>StockMan <b>·</b> Clear stock. Confident decisions.</span><span><i className="version-dot"/> Workspace synced</span></footer>
  </div></main><Notice toast={toast} onClose={dismissToast}/></div>;
}
