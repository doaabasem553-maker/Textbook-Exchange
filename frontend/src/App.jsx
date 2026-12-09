import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Bookmark, Check, Clock3, CreditCard, GraduationCap, Heart, Menu, PackageCheck, Search, ShieldCheck, ShoppingCart, Sparkles, Tag, Trash2, UserRound, X } from 'lucide-react';
import { request } from './services/api.js';
import { useAuth } from './context/AuthContext.jsx';

const sampleBooks = [
  { _id: 'sample-1', title: 'The Design of Everyday Things', author: 'Don Norman', course: 'DES 210', price: 280, originalPrice: 520, condition: 'Like new', category: 'Design', cover: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=700&q=85', color: 'rose' },
  { _id: 'sample-2', title: 'Introduction to Psychology', author: 'James W. Kalat', course: 'PSY 101', price: 340, originalPrice: 690, condition: 'Good', category: 'Psychology', cover: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=700&q=85', color: 'peach' },
  { _id: 'sample-3', title: 'Calculus: Early Transcendentals', author: 'James Stewart', course: 'MATH 201', price: 450, originalPrice: 890, condition: 'Very good', category: 'Math', cover: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=700&q=85', color: 'sage' },
  { _id: 'sample-4', title: 'Medical Terminology', author: 'Barbara Janson Cohen', course: 'MED 101', price: 160, originalPrice: 310, condition: 'Like new', category: 'Medicine', cover: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=700&q=85', color: 'yellow' },
  { _id: 'sample-5', title: 'Clean Code', author: 'Robert C. Martin', course: 'CS 301', price: 320, originalPrice: 650, condition: 'Like new', category: 'Computer Science', cover: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=700&q=85', color: 'lavender' },
  { _id: 'sample-6', title: 'Fundamentals of Physics', author: 'David Halliday', course: 'PHY 102', price: 390, originalPrice: 750, condition: 'Good', category: 'Physics', cover: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=700&q=85', color: 'blue' },
  { _id: 'sample-7', title: 'The Lean Startup', author: 'Eric Ries', course: 'BUS 205', price: 250, originalPrice: 480, condition: 'Very good', category: 'Business', cover: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=700&q=85', color: 'peach' },
  { _id: 'sample-8', title: 'Database System Concepts', author: 'Abraham Silberschatz', course: 'CS 305', price: 420, originalPrice: 820, condition: 'Like new', category: 'Computer Science', cover: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=700&q=85', color: 'sage' },
];

function readCart() {
  try { return JSON.parse(localStorage.getItem('voltstack-cart') || '[]'); } catch { return []; }
}

function App() {
  const { user, logout } = useAuth();
  const [page, setPage] = useState('home');
  const [books, setBooks] = useState(sampleBooks);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [cartItems, setCartItems] = useState(readCart);
  const [paymentOrderId, setPaymentOrderId] = useState(new URLSearchParams(window.location.search).get('orderId') || '');
  useEffect(() => { localStorage.setItem('voltstack-cart', JSON.stringify(cartItems)); }, [cartItems]);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('payment') === 'order') setPage('payment');
  }, []);
  useEffect(() => {
    request('/books').then((data) => {
      const apiBooks = Array.isArray(data.books) ? data.books : [];
      setBooks(apiBooks.length ? apiBooks : sampleBooks);
    }).catch(() => {});
  }, [refreshKey]);
  const filtered = useMemo(() => books.filter((book) => `${book.title} ${book.author} ${book.course} ${book.category}`.toLowerCase().includes(search.toLowerCase())), [books, search]);
  function go(next) {
    if (page === 'payment' && next !== 'payment') {
      const url = new URL(window.location.href);
      url.searchParams.delete('payment'); url.searchParams.delete('orderId');
      window.history.replaceState({}, '', url);
    }
    setPage(next); setSelected(null); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function flash(message) { setNotice(message); window.setTimeout(() => setNotice(''), 3800); }
  function openBook(book) { setSelected(book); setPage('detail'); window.scrollTo(0, 0); }
  function addToCart(book) {
    if (book.status !== 'available') return flash('This book is no longer available.');
    if (cartItems.some((item) => item._id === book._id)) return go('cart');
    setCartItems((items) => [...items, book]);
    flash('Added to your cart.');
    go('cart');
  }
  function showOrder(orderId) {
    setPaymentOrderId(orderId);
    const url = new URL(window.location.href);
    url.searchParams.set('payment', 'order'); url.searchParams.set('orderId', orderId);
    window.history.replaceState({}, '', url);
    go('payment');
  }
  return <div className="app-shell">
    <header className="site-header"><div className="header-inner"><button className="brand" onClick={() => go('home')} aria-label="VoltStack home"><span className="brand-icon"><BookOpen size={20} /></span><span>voltstack</span></button>
      <nav className={menuOpen ? 'main-nav nav-open' : 'main-nav'}><button onClick={() => go('browse')}>Browse books</button><button onClick={() => go('sell')}>Sell a book</button>{user && <button onClick={() => go('dashboard')}>My dashboard</button>}</nav>
      <div className="header-actions"><button className="icon-button search-shortcut" aria-label="Search books" onClick={() => go('browse')}><Search size={19} /></button><button className="cart-header-button" aria-label={`Shopping cart, ${cartItems.length} books`} onClick={() => go('cart')}><ShoppingCart size={19}/><span>Cart</span>{cartItems.length > 0 && <b>{cartItems.length}</b>}</button>{user ? <><button className="profile-avatar-button" onClick={() => go('profile')} aria-label="Open your profile" title="Your profile"><span className="avatar">{user.name?.[0] || 'S'}</span></button><button className="button button-outline header-login" onClick={() => { logout(); flash('You have been signed out.'); }}>Sign out</button></> : <><button className="button button-text header-login" onClick={() => go('login')}>Log in</button><button className="button button-primary header-join" onClick={() => go('register')}>Join for free <ArrowRight size={16} /></button></>}<button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button></div>
    </div></header>
    <main>
      {page === 'home' && <Home books={books} go={go} openBook={openBook} setSearch={setSearch} />}
      {page === 'browse' && <Browse books={filtered} search={search} setSearch={setSearch} openBook={openBook} />}
      {page === 'detail' && <BookDetail book={selected || books[0]} user={user} go={go} flash={flash} addToCart={addToCart} />}
      {page === 'login' && <AuthForm mode="login" go={go} flash={flash} />}
      {page === 'register' && <AuthForm mode="register" go={go} flash={flash} />}
      {page === 'sell' && <SellForm user={user} go={go} flash={flash} refresh={() => setRefreshKey((key) => key + 1)} />}
      {page === 'dashboard' && <Dashboard user={user} go={go} flash={flash} openBook={openBook} showOrder={showOrder} refreshBooks={() => setRefreshKey((key) => key + 1)} />}
      {page === 'profile' && <ProfilePage user={user} go={go} flash={flash} />}
      {page === 'cart' && <CartPage items={cartItems} removeItem={(id) => setCartItems((items) => items.filter((item) => item._id !== id))} go={go} user={user} />}
      {page === 'checkout' && <CheckoutPage items={cartItems} user={user} go={go} showOrder={showOrder} />}
      {page === 'payment' && <PaymentReturn orderId={paymentOrderId} setCartItems={setCartItems} go={go} />}
      {page === 'moderator' && <Moderator user={user} flash={flash} />}
    </main>
    <footer className="site-footer"><div className="footer-main"><div><button className="brand footer-brand" onClick={() => go('home')}><span className="brand-icon"><BookOpen size={19} /></span><span>voltstack</span></button></div><div className="footer-links"><div><b>Explore</b><button onClick={() => go('browse')}>Browse books</button><button onClick={() => go('sell')}>Sell a book</button></div><div><b>Your account</b><button onClick={() => go(user ? 'dashboard' : 'login')}>Dashboard</button><button onClick={() => go('register')}>Join VoltStack</button></div><div><b>Built for students</b><span className="footer-tag"><GraduationCap size={16} /> Student-powered</span><span className="footer-tag"><ShieldCheck size={16} /> Secure checkout</span></div></div></div><div className="footer-bottom"><span>© 2026 VoltStack</span></div></footer>
    {notice && <div className="toast"><Check size={18} />{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={16} /></button></div>}
  </div>;
}

function Home({ books, go, openBook, setSearch }) {
  function findBooks(event) { event.preventDefault(); setSearch(event.currentTarget.elements.search.value); go('browse'); }
  return <><section className="hero"><div className="hero-wash wash-one"/><div className="hero-wash wash-two"/><div className="hero-inner"><div className="hero-copy"><div className="eyebrow"><Sparkles size={15} /> THE CAMPUS BOOK CIRCLE</div><h1>Great books.<br />Better <span>stories.</span></h1><p className="hero-lede">Find the textbooks you need from students who’ve already turned the page.</p><form className="hero-search" onSubmit={findBooks}><Search size={20} /><input name="search" placeholder="Search by title, author, or course..." aria-label="Search by title, author, or course"/><button type="submit">Find my book <ArrowRight size={16}/></button></form><div className="hero-proof"><div className="avatar-stack"><i>J</i><i>M</i><i>A</i><i>+</i></div><span><b>2,400+</b> students passed a book along</span><span className="proof-star">✳</span></div></div><div className="hero-art"><div className="art-sun"/><div className="hero-books"><div className="hero-book book-back"><img src="/covers/anatomy.svg" alt="Anatomy and physiology textbook cover"/></div><div className="hero-book book-mid"><img src="/covers/engineering.svg" alt="Engineering mechanics textbook cover"/></div><div className="hero-book book-front"><img src="/covers/calculus.svg" alt="Calculus textbook cover"/></div></div><div className="art-doodle">✳</div></div></div><div className="hero-bottom"><span>THE SMARTER WAY TO STUDY</span><span>Made for your campus <ArrowRight size={14}/></span></div></section>
    <section className="benefits"><div><span className="benefit-icon purple"><Tag size={19}/></span><b>Browse textbooks</b><span>Explore study books by subject.</span></div><div><span className="benefit-icon blue"><GraduationCap size={20}/></span><b>Shop your campus</b><span>Meet students in your community.</span></div><div><span className="benefit-icon orange"><Heart size={19}/></span><b>Give books a second life</b><span>Good reads deserve to travel.</span></div><div><span className="benefit-icon yellow"><ShieldCheck size={19}/></span><b>Keep it simple</b><span>Secure online checkout and seller-managed delivery.</span></div></section>
    <section className="section featured-section"><div className="section-heading"><div><span className="eyebrow">FRESH OFF THE SHELF</span><h2>Find your next <span>favorite.</span></h2></div><button className="text-link" onClick={() => go('browse')}>Browse all books <ArrowRight size={17}/></button></div><div className="book-grid">{books.slice(0, 4).map((book, i) => <BookCard key={book._id} book={book} index={i} onClick={() => openBook(book)} />)}</div></section>
    <section className="how-section"><div className="how-intro"><h2>Good things<br/>come <span>around.</span></h2><p>Three small steps to a better semester.</p><button className="button button-dark" onClick={() => go('register')}>Get started <ArrowRight size={16}/></button></div><div className="steps"><article><span className="step-number">01</span><div className="step-icon step-purple"><Search size={22}/></div><h3>Find your book</h3><p>Search by course, title, or the author your professor keeps quoting.</p></article><article><span className="step-number">02</span><div className="step-icon step-blue"><Heart size={22}/></div><h3>Add to your cart</h3><p>Add books to your cart and pay securely online.</p></article><article><span className="step-number">03</span><div className="step-icon step-orange"><BookOpen size={22}/></div><h3>Get it delivered</h3><p>Complete secure checkout and follow delivery status in your account.</p></article></div></section>
    <section className="cta-band"><div><span className="eyebrow">YOUR BOOKS CAN HELP SOMEONE</span><h2>Done with a book?<br/><span>Pass it on.</span></h2><p>Clear your shelf. Help a classmate. Make someone’s semester.</p><button className="button button-primary" onClick={() => go('sell')}>List a book for free <ArrowRight size={17}/></button></div><div className="cta-stamp">SAME<br/>CAMPUS<br/><span>✳</span><br/>NEW<br/>CHAPTER</div><div className="cta-flower">✳</div></section></>;
}

function BookCard({ book, index, onClick }) {
  const savings = book.originalPrice ? Math.round((1 - book.price / book.originalPrice) * 100) : null;
  return <button className="book-card" onClick={onClick}><div className={`book-cover ${book.color || ['rose','peach','sage','yellow'][index % 4]}`}>{book.cover ? <img src={book.cover} alt=""/> : <><span className="cover-label">{book.category || 'CAMPUS EDITION'}</span><strong>{book.title}</strong><span className="cover-author">{book.author}</span></>}</div><div className="book-card-content"><span className="course-label">{book.course || book.category || 'CAMPUS PICK'}</span><h3>{book.title}</h3><p>by {book.author}</p><div className="card-bottom"><span className="price">EGP {book.price}</span>{savings && <span className="saving">{savings}% less</span>}</div></div><span className="card-arrow"><ArrowRight size={16}/></span></button>;
}

function Browse({ books, search, setSearch, openBook }) {
  const [category, setCategory] = useState('All books');
  const [sort, setSort] = useState('recent');
  const categories = ['All books', 'Engineering', 'Math', 'Design', 'Science', 'Psychology', 'Business', 'Medicine'];
  const filtered = category === 'All books' ? books : books.filter((book) => (book.category || '').toLowerCase() === category.toLowerCase());
  const visible = [...filtered].sort((a, b) => sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  return <div className="page-wrap browse-page"><div className="page-kicker">THE CAMPUS BOOK CIRCLE</div><div className="browse-title"><div><h1>Browse the <span>shelf.</span></h1></div></div><label className="browse-search"><Search size={20}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Try a title, author, or course code..."/></label><div className="category-row">{categories.map((item) => <button key={item} className={item === category ? 'category-pill active' : 'category-pill'} onClick={() => setCategory(item)}>{item}</button>)}</div><div className="browse-tools"><span>Showing <b>{visible.length} books</b></span><label className="sort-label">Sort: <select value={sort} onChange={(event) => setSort(event.target.value)}><option value="recent">Recently added</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label></div><div className="book-grid browse-grid">{visible.map((book, i) => <BookCard key={book._id} book={book} index={i} onClick={() => openBook(book)}/>)}</div>{visible.length === 0 && <div className="empty-state"><BookOpen size={32}/><h3>No books on this shelf yet</h3><p>Try another search or be the first to add one.</p></div>}</div>;
}

function BookDetail({ book, user, go, flash, addToCart }) {
  const [reserved, setReserved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  if (!book) return <div className="empty-state"><h2>Book not found</h2><button className="button button-primary" onClick={() => go('browse')}>Back to books</button></div>;
  async function reserve() { if (!user) return go('login'); setSaving(true); try { await request('/reservations', { method: 'POST', body: JSON.stringify({ bookId: book._id }) }); setReserved(true); flash('Book reserved for 48 hours.'); } catch (error) { flash(error.message); } finally { setSaving(false); } }
  async function toggleWishlist() { if (!user) return go('login'); try { const data = await request('/users/me/wishlist', { method: 'POST', body: JSON.stringify({ bookId: book._id }) }); setSaved(data.saved); flash(data.saved ? 'Added to your wishlist.' : 'Removed from your wishlist.'); } catch (error) { flash(error.message); } }
  const unavailable = book.status !== 'available';
  return <div className="page-wrap detail-page"><button className="back-link" onClick={() => go('browse')}><ArrowLeft size={16}/>Back to the shelf</button><div className="detail-layout"><div className={`detail-cover book-cover ${book.color || 'lavender'}`}>{book.cover ? <img src={book.cover} alt={`Cover of ${book.title}`}/> : <><span className="cover-label">{book.category}</span><strong>{book.title}</strong><span className="cover-author">{book.author}</span></>}</div><div className="detail-copy"><span className="course-label">{book.course || book.category || 'CAMPUS PICK'}</span><div className="detail-title-row"><h1>{book.title}</h1><button className="wishlist-heart" onClick={toggleWishlist} aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'} title={saved ? 'Remove from wishlist' : 'Save to wishlist'}><Heart size={19} fill={saved ? 'currentColor' : 'none'}/></button></div><p className="detail-author">by {book.author}</p><div className="detail-price"><strong>EGP {book.price}</strong>{book.originalPrice && <del>EGP {book.originalPrice}</del>}{book.originalPrice && <span className="saving">{Math.round((1 - book.price / book.originalPrice) * 100)}% less</span>}</div>{book.description && <p className="detail-description">{book.description}</p>}<div className="detail-facts"><div><span>CONDITION</span><b>{book.condition || 'Good'}</b></div><div><span>COURSE</span><b>{book.course || 'Any course'}</b></div><div><span>DELIVERY</span><b>Enter your address at checkout</b></div></div><div className="detail-callout"><CreditCard size={18}/><span><b>Card option</b><br/>Choosing card places the order but does not process a payment. No card details are collected.</span></div><div className="detail-actions"><button className="button button-primary reserve-button" disabled={unavailable} onClick={() => addToCart(book)}>{unavailable ? 'Currently unavailable' : <>Add to cart <ShoppingCart size={17}/></>}</button><button className="button button-outline buy-now-button" disabled={unavailable} onClick={() => { addToCart(book); go('checkout'); }}>Buy now <ArrowRight size={16}/></button></div><button className="reserve-link" disabled={saving || reserved || unavailable} onClick={reserve}><Clock3 size={15}/>{reserved ? 'Reserved for 48 hours' : saving ? 'Reserving...' : 'Reserve for 48 hours'}</button></div></div></div>;
}
function CartPage({ items, removeItem, go, user }) {
  const total = items.reduce((sum, item) => sum + Number(item.price || 0), 0);
  return <div className="page-wrap checkout-page"><span className="eyebrow">YOUR NEXT CHAPTER</span><h1 className="checkout-title">Shopping <span>cart.</span></h1>{items.length ? <div className="checkout-layout"><section className="checkout-card cart-items">{items.map((item) => <article className="cart-item" key={item._id}><div className={`mini-cover ${item.color || 'lavender'}`}>{item.cover ? <img src={item.cover} alt=""/> : <BookOpen size={20}/>}</div><div className="cart-item-copy"><b>{item.title}</b><span>by {item.author}</span><small>{item.condition || 'Good'} condition</small></div><strong>EGP {Number(item.price).toFixed(2)}</strong><button className="cart-remove" aria-label={`Remove ${item.title}`} onClick={() => removeItem(item._id)}><Trash2 size={17}/></button></article>)}</section><aside className="checkout-card order-summary"><h2>Order summary</h2><div><span>Items ({items.length})</span><b>EGP {total.toFixed(2)}</b></div><div><span>Shipping</span><b>Calculated at checkout</b></div><hr/><div className="summary-total"><span>Total</span><b>EGP {total.toFixed(2)}</b></div><button className="button button-primary checkout-action" onClick={() => user ? go('checkout') : go('login')}>Continue to checkout <ArrowRight size={16}/></button></aside></div> : <div className="checkout-card cart-empty"><ShoppingCart size={35}/><h2>Your cart is waiting for a good book.</h2><p>Browse the shelf and add books to start your order.</p><button className="button button-primary" onClick={() => go('browse')}>Browse books <ArrowRight size={16}/></button></div>}</div>;
}

function CheckoutPage({ items, user, go, showOrder }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [governorate, setGovernorate] = useState('Cairo');
  const [paymentMethod, setPaymentMethod] = useState('cash_on_delivery');
  const subtotal = items.reduce((sum, item) => sum + Number(item.price || 0), 0);
  const shipping = ['Cairo', 'Giza'].includes(governorate) ? 60 : 120;
  const total = subtotal + shipping;
  async function submit(event) {
    event.preventDefault();
    if (!user) return go('login');
    if (!items.length) return go('cart');
    setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    const delivery = Object.fromEntries(form.entries());
    delete delivery.paymentChoice;
    try {
      const result = await request('/orders/checkout', { method: 'POST', body: JSON.stringify({ bookIds: items.map((item) => item._id), delivery, paymentMethod }) });
      localStorage.setItem('voltstack-pending-order', result.order.id);
      showOrder(result.order.id);
    } catch (err) { setError(err.message); setBusy(false); }
  }
  if (!user) return <div className="page-wrap cart-empty"><CreditCard size={35}/><h2>Sign in to continue to checkout</h2><p>Your cart will stay saved in this browser.</p><button className="button button-primary" onClick={() => go('login')}>Log in</button></div>;
  if (!items.length) return <CartPage items={items} removeItem={() => {}} go={go} user={user}/>;
  const governorates = ['Cairo', 'Giza', 'Alexandria', 'Dakahlia', 'Red Sea', 'Beheira', 'Fayoum', 'Gharbia', 'Ismailia', 'Menofia', 'Minya', 'Qalyubia', 'New Valley', 'Suez', 'Aswan', 'Assiut', 'Beni Suef', 'Port Said', 'Damietta', 'Sharkia', 'South Sinai', 'Kafr El Sheikh', 'Matrouh', 'Luxor', 'North Sinai', 'Qena', 'Sohag'];
  return <div className="page-wrap checkout-page"><button className="back-link" onClick={() => go('cart')}>Back to cart</button><span className="eyebrow">CHECKOUT</span><h1 className="checkout-title">Shipping <span>details.</span></h1><div className="checkout-layout"><form className="checkout-card checkout-form" onSubmit={submit}><h2>Where should we ship your order?</h2><p>Your shipping details are shared with the sellers fulfilling this order.</p><label>Full name<input name="fullName" required defaultValue={user.name || ''}/></label><label>Email address<input name="email" type="email" required defaultValue={user.email || ''}/></label><label>Phone number<input name="phone" type="tel" required placeholder="+20 1..."/></label><label>Street address<input name="address" required autoComplete="street-address"/></label><div className="checkout-two"><label>City<input name="city" required/></label><label>Governorate<select name="governorate" required value={governorate} onChange={(event) => setGovernorate(event.target.value)}>{governorates.map((item) => <option key={item}>{item}</option>)}</select></label></div><label>Postal code <span className="optional">optional</span><input name="postalCode"/></label><fieldset className="payment-methods"><legend>Payment method</legend><label><input type="radio" name="paymentChoice" checked={paymentMethod === 'cash_on_delivery'} onChange={() => setPaymentMethod('cash_on_delivery')}/> Cash on delivery</label><label><input type="radio" name="paymentChoice" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')}/> Credit or debit card</label></fieldset>{error && <p className="form-error">{error}</p>}<button className="button button-primary checkout-action" disabled={busy}>{busy ? 'Placing order...' : <>Place order <ArrowRight size={17}/></>}</button><p className="secure-note"><ShieldCheck size={15}/>{paymentMethod === 'card' ? 'Card is selected for the order, but no card payment is processed and no money is taken.' : 'Pay the seller when your book is delivered.'}</p></form><aside className="checkout-card order-summary"><h2>Your order</h2>{items.map((item) => <div className="summary-item" key={item._id}><span>{item.title}</span><b>EGP {Number(item.price).toFixed(2)}</b></div>)}<div><span>Shipping</span><b>EGP {shipping.toFixed(2)}</b></div><hr/><div className="summary-total"><span>Total</span><b>EGP {total.toFixed(2)}</b></div></aside></div></div>;
}

function PaymentReturn({ orderId, setCartItems, go }) {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let cancelled = false;
    async function checkOrder() {
      if (!orderId) { setError('We could not identify the order to confirm.'); return; }
      try {
        const result = await request(`/orders/${orderId}`);
        if (cancelled) return;
        setOrder(result.order);
        if (['paid', 'cash_due'].includes(result.order.status)) {
          const purchasedIds = new Set(result.order.items.map((item) => String(item.book)));
          setCartItems((items) => items.filter((item) => !purchasedIds.has(String(item._id))));
          localStorage.removeItem('voltstack-pending-order');
        }
      } catch (err) { if (!cancelled) setError(err.message); }
    }
    checkOrder();
    return () => { cancelled = true; };
  }, [orderId, setCartItems]);

  if (error) return <div className="page-wrap cart-empty"><ShieldCheck size={38}/><h1>Order status unavailable</h1><p>{error}</p><button className="button button-primary" onClick={() => go('dashboard')}>Go to dashboard</button></div>;
  if (!order || order.status === 'payment_pending') {
    return <div className="page-wrap cart-empty"><div className="payment-spinner"/><h1>Loading your receipt</h1><p>Your order details are being retrieved.</p></div>;
  }
  if (!['paid', 'cash_due'].includes(order.status)) return <div className="page-wrap cart-empty"><X size={38}/><h1>Payment not completed</h1><p>The order was not paid. Your books are available again; return to your cart to try once more.</p><button className="button button-primary" onClick={() => go('cart')}>Return to cart</button></div>;
  return <div className="receipt-overlay"><article className="receipt-card" role="dialog" aria-modal="true" aria-labelledby="receipt-title"><div className="receipt-success"><span><Check size={25}/></span><p>{order.payment.provider === 'cash_on_delivery' ? 'ORDER PLACED - CASH ON DELIVERY' : 'ORDER PLACED - CARD PAYMENT NOT PROCESSED'}</p></div><h1 id="receipt-title">Thank you for your order.</h1><p className="receipt-intro">{order.payment.provider === 'cash_on_delivery' ? 'Your order is confirmed. Pay the seller in cash when it arrives.' : 'Your order is confirmed, but no card payment was processed and no money was taken. Contact the seller to arrange payment.'}</p><div className="receipt-number"><span>ORDER NUMBER</span><b>{order.orderNumber}</b></div><div className="receipt-lines">{order.items.map((item) => <div key={item._id}><span>{item.title}</span><b>EGP {Number(item.price).toFixed(2)}</b></div>)}</div><div className="receipt-total"><span>Items subtotal</span><b>EGP {Number(order.subtotal).toFixed(2)}</b></div><div className="receipt-total"><span>Shipping</span><b>EGP {Number(order.shippingCost).toFixed(2)}</b></div><div className="receipt-total"><span>{order.payment.provider === 'cash_on_delivery' ? 'Total due on delivery' : 'Order total (not paid)'}</span><b>EGP {Number(order.total).toFixed(2)}</b></div><div className="receipt-delivery"><PackageCheck size={18}/><div><b>Deliver to</b><span>{order.delivery.fullName} · {order.delivery.phone}</span><span>{order.delivery.address}, {order.delivery.city}, {order.delivery.governorate}</span></div></div><p className="receipt-meta">{order.payment.provider === 'cash_on_delivery' ? 'Cash on delivery - ' : 'Card selected - not charged - '}{new Date(order.createdAt).toLocaleString()}</p>{order.payment.transactionIds?.[0] && <p className="receipt-meta">{order.payment.provider === 'simulated' ? 'Simulation reference: ' : 'Payment reference: '}{order.payment.transactionIds[0]}</p>}{order.fulfillmentIssue && <p className="form-error">The order is placed. Our team needs to verify one item’s availability before fulfillment.</p>}<button className="button button-primary checkout-action" onClick={() => go('dashboard')}>View my orders <ArrowRight size={16}/></button></article></div>;
}

function AuthForm({ mode, go, flash }) {
  const { login, register } = useAuth();
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';
  async function submit(event) { event.preventDefault(); setError(''); setBusy(true); const form = new FormData(event.currentTarget); try { if (isRegister) await register(form.get('name'), form.get('email'), form.get('password'), form.get('campus')); else await login(form.get('email'), form.get('password')); go('dashboard'); flash(isRegister ? 'Welcome to VoltStack!' : 'Welcome back!'); } catch (err) { setError(err.message); } finally { setBusy(false); } }
  return <div className="auth-page"><div className="auth-decoration"><span className="auth-asterisk">✳</span><div className="auth-book-stack"><div>GOOD<br/>BOOKS</div><div>NEW<br/>CHAPTERS</div><div>YOUR<br/>CAMPUS</div></div><span className="auth-note">your next<br/>chapter ✎</span></div><div className="auth-panel"><div className="page-kicker">{isRegister ? 'JOIN THE BOOK CIRCLE' : 'GOOD TO HAVE YOU BACK'}</div><h1>{isRegister ? <>Your next chapter<br/>starts <span>here.</span></> : <>Welcome<br/><span>back.</span></>}</h1>{isRegister && <p>A campus full of good reads is waiting.</p>}<form className="stack-form" onSubmit={submit}>{isRegister && <label>Your name<input name="name" required placeholder="e.g. Alex Morgan"/></label>}<label>University email<input name="email" type="email" required placeholder="you@university.edu"/></label>{isRegister && <label>Campus<input name="campus" required placeholder="Your university"/></label>}<label>Password<input name="password" type="password" required minLength="8" placeholder="At least 8 characters"/></label>{error && <p className="form-error">{error}</p>}<button className="button button-primary form-submit" disabled={busy}>{busy ? 'One moment…' : isRegister ? <>Create my account <ArrowRight size={17}/></> : <>Log in <ArrowRight size={17}/></>}</button></form><p className="auth-switch">{isRegister ? 'Already part of the circle?' : 'New around here?'} <button onClick={() => go(isRegister ? 'login' : 'register')}>{isRegister ? 'Log in' : 'Create an account'}</button></p><p className="auth-privacy"><ShieldCheck size={15}/> Student community. Your details stay yours.</p></div></div>;
}

function SellForm({ user, go, flash, refresh }) {
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(event) { event.preventDefault(); if (!user) return go('login'); setBusy(true); setError(''); const form = new FormData(event.currentTarget); try { const photo = form.get('coverFile'); const cover = photo?.size ? await compressCover(photo) : ''; const payload = Object.fromEntries(form.entries()); delete payload.coverFile; payload.cover = cover; await request('/books', { method: 'POST', body: JSON.stringify(payload) }); refresh(); flash('Your book is on the shelf!'); go('dashboard'); } catch (err) { setError(err.message); } finally { setBusy(false); } }
  return <div className="page-wrap form-page"><div className="listing-intro"><h1>Pass a book<br/><span>forward.</span></h1></div><form className="listing-form" onSubmit={submit}><div className="form-card-heading"><span className="benefit-icon purple"><BookOpen size={20}/></span><div><h2>Book details</h2></div></div><label>Book title<input name="title" required placeholder="e.g. Introduction to Psychology"/></label><div className="form-two"><label>Author<input name="author" required placeholder="Author name"/></label><label>Course code<input name="course" placeholder="e.g. PSY 101"/></label></div><div className="form-two"><label>Price (EGP)<input name="price" required type="number" min="1" placeholder="250"/></label><label>Original price (EGP)<input name="originalPrice" type="number" min="1" placeholder="Optional"/></label></div><div className="form-two"><label>Condition<select name="condition" defaultValue="Good"><option>Like new</option><option>Very good</option><option>Good</option><option>Fair</option></select></label><label>Category<select name="category" defaultValue="Other"><option>Engineering</option><option>Math</option><option>Design</option><option>Science</option><option>Psychology</option><option>Business</option><option>Medicine</option><option>Other</option></select></label></div><label className="upload-field"><span>Book cover photo</span><input className="book-cover-input" name="coverFile" type="file" accept="image/*"/><small>JPG, PNG, or WEBP. Up to 10 MB.</small></label><label>Anything else buyers should know?<textarea name="description" rows="3" placeholder="Notes, highlights, edition details…"/></label>{error && <p className="form-error">{error}</p>}<button className="button button-primary form-submit" disabled={busy}>{busy ? 'Listing…' : <>List my book <ArrowRight size={17}/></>}</button><p className="form-footnote"><ShieldCheck size={15}/> Card orders are placed without processing a payment.</p></form></div>;
}

async function compressCover(file) {
  if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) throw new Error('Choose an image file smaller than 10 MB.');
  const image = new Image();
  const source = URL.createObjectURL(file);
  try {
    await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(new Error('This image could not be opened.')); image.src = source; });
    const scale = Math.min(1, 800 / image.width, 1000 / image.height);
    const canvas = document.createElement('canvas'); canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale);
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    let data = canvas.toDataURL('image/jpeg', 0.72);
    if (data.length > 580000) data = canvas.toDataURL('image/jpeg', 0.5);
    if (data.length > 590000) throw new Error('This image is too detailed to upload. Try a smaller photo.');
    return data;
  } finally { URL.revokeObjectURL(source); }
}

function ProfilePage({ user, go, flash }) {
  const { updateProfile } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function save(event) {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    try { await updateProfile({ name: form.get('name'), campus: form.get('campus') }); flash('Profile updated.'); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  if (!user) return <div className="page-wrap cart-empty"><h2>Log in to open your profile</h2><button className="button button-primary" onClick={() => go('login')}>Log in</button></div>;
  return <div className="page-wrap profile-page"><h1 className="profile-title">Profile</h1><section className="checkout-card profile-card"><div className="profile-heading"><span className="profile-large-avatar">{user.name?.[0] || <UserRound/>}</span><div><h2>{user.name}</h2><p>Manage your account details.</p></div></div><form className="checkout-form" onSubmit={save}><label>Your name<input name="name" required maxLength="80" defaultValue={user.name}/></label><label>Email address<input value={user.email} readOnly/></label><label>Campus<input name="campus" required defaultValue={user.campus}/></label>{error && <p className="form-error">{error}</p>}<button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button><button className="button button-outline" type="button" onClick={() => go('dashboard')}>Back to dashboard</button></form></section></div>;
}

function Dashboard({ user, go, flash, openBook, showOrder, refreshBooks }) {
  const [books, setBooks] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  useEffect(() => {
    if (!user) return;
    Promise.all([request('/books/mine'), request('/reservations/mine'), request('/users/me/wishlist'), request('/orders/mine'), request('/orders/sales')])
      .then(([owned, reserved, saved, purchased, sales]) => {
        setBooks(owned.books || []); setReservations(reserved.reservations || []); setWishlist(saved.books || []);
        setOrders(purchased.orders || []); setSalesOrders(sales.orders || []);
      }).catch(() => {});
  }, [user]);
  async function confirmReservation(id) { try { await request(`/reservations/${id}/confirm`, { method: 'PATCH' }); setReservations((items) => items.map((item) => item._id === id ? { ...item, status: 'confirmed' } : item)); flash('Reservation confirmed.'); } catch (err) { flash(err.message); } }
  async function completeReservation(id) { try { await request(`/reservations/${id}/complete`, { method: 'PATCH' }); setReservations((items) => items.map((item) => item._id === id ? { ...item, status: 'completed' } : item)); flash('Handoff complete. The book is marked sold.'); } catch (err) { flash(err.message); } }
  async function cancelReservation(id) {
    const reservation = reservations.find((item) => item._id === id);
    try {
      const result = await request(`/reservations/${id}/cancel`, { method: 'PATCH' });
      setReservations((items) => items.map((item) => item._id === id ? result.reservation : item));
      const bookId = reservation?.book?._id || reservation?.book;
      setBooks((items) => items.map((book) => String(book._id) === String(bookId) ? { ...book, status: 'available' } : book));
      refreshBooks();
      flash('Reservation cancelled. The book is available again.');
    } catch (err) { flash(err.message); }
  }
  async function updateFulfillment(order, item, status) {
    try {
      const result = await request(`/orders/${order._id}/fulfillment`, { method: 'PATCH', body: JSON.stringify({ itemId: item._id, fulfillmentStatus: status }) });
      setSalesOrders((current) => current.map((saved) => saved._id === order._id ? result.order : saved));
      flash(`Order marked ${status}.`);
    } catch (err) { flash(err.message); }
  }
  if (!user) return <div className="empty-state dashboard-locked"><ShieldCheck size={38}/><h2>Your campus shelf is personal</h2><p>Log in to see your listings, orders, reservations, and wishlist.</p><button className="button button-primary" onClick={() => go('login')}>Log in to continue</button></div>;
  const nextFulfillment = { unfulfilled: 'processing', processing: 'shipped', shipped: 'delivered' };
  return <div className="page-wrap dashboard-page"><span className="eyebrow">YOUR CAMPUS CORNER</span><div className="dashboard-heading"><div><h1>Hey, {user.name?.split(' ')[0] || 'book lover'}<span> ✳</span></h1></div><button className="button button-primary" onClick={() => go('sell')}>List a book <ArrowRight size={16}/></button></div>
    <div className="dashboard-stats"><div><BookOpen/><span>YOUR LISTINGS</span><b>{books.length}</b></div><div><PackageCheck/><span>ORDERS</span><b>{orders.length}</b></div><div><Heart/><span>WISHLIST</span><b>{wishlist.length}</b></div></div>
    <section className="dashboard-card dashboard-orders"><div className="dashboard-card-title"><h2>Your purchases</h2><CreditCard size={18}/></div>{orders.length ? orders.map((order) => <div className="dashboard-row order-dashboard-row" key={order._id}><div className="row-book"><b>{order.items.map((item) => item.title).join(', ')}</b><span>{order.orderNumber} · {new Date(order.createdAt).toLocaleDateString()} · EGP {Number(order.total).toFixed(2)}</span><small>{order.payment.provider === 'card_unprocessed' ? 'Card selected; no money taken' : order.payment.method}</small><small>Delivery: {order.items.map((item) => item.fulfillmentStatus).join(", ")}</small></div><span className={`status-pill ${order.status}`}>{order.payment.provider === 'card_unprocessed' ? 'payment not taken' : order.status.replace('_', ' ')}</span><button className="confirm-button" onClick={() => showOrder(order._id)}>{order.status === 'paid' || order.status === 'cash_due' ? 'Receipt' : 'Status'}</button></div>) : <div className="dashboard-empty"><PackageCheck size={24}/><p>Your paid orders and receipts will appear here.</p><button onClick={() => go('browse')}>Browse books →</button></div>}</section>
    <section className="dashboard-card dashboard-orders"><div className="dashboard-card-title"><h2>Sales orders</h2><PackageCheck size={18}/></div>{salesOrders.length ? salesOrders.map((order) => order.items.filter((item) => String(item.seller) === String(user.id)).map((item) => <div className="dashboard-row order-dashboard-row" key={item._id}><div className="row-book"><b>{item.title}</b><span>{order.orderNumber} · {order.delivery.fullName} · {order.delivery.city}</span><small>{order.payment.provider === 'card_unprocessed' ? 'Card selected; no money taken' : order.payment.method}</small></div><span className="status-pill">{item.fulfillmentStatus}</span>{nextFulfillment[item.fulfillmentStatus] && <button className="confirm-button" onClick={() => updateFulfillment(order, item, nextFulfillment[item.fulfillmentStatus])}>Mark {nextFulfillment[item.fulfillmentStatus]}</button>}</div>)) : <div className="dashboard-empty"><PackageCheck size={24}/><p>Paid orders for your listings will appear here.</p></div>}</section>
    <div className="dashboard-columns"><section className="dashboard-card"><div className="dashboard-card-title"><h2>Your listings</h2><button className="text-link" onClick={() => go('sell')}>Add one <ArrowRight size={15}/></button></div>{books.length ? books.map((book) => <div className="dashboard-row" key={book._id}><div className={`mini-cover ${book.color || 'lavender'}`}><BookOpen size={18}/></div><div className="row-book"><b>{book.title}</b><span>EGP {book.price} · {book.condition}</span></div><span className={`status-pill ${book.status || 'available'}`}>{book.status || 'available'}</span></div>) : <div className="dashboard-empty"><BookOpen size={24}/><p>No listings yet. Give a good book a second chapter.</p><button onClick={() => go('sell')}>List your first book →</button></div>}</section>
      <section className="dashboard-card"><div className="dashboard-card-title"><h2>Reservations</h2><Clock3 size={18}/></div>{reservations.length ? reservations.map((item) => <div className="reservation-row" key={item._id}><div className="row-book"><b>{item.book?.title || 'Reserved book'}</b><span>Reserved {new Date(item.createdAt).toLocaleDateString()} · expires {new Date(item.expiresAt).toLocaleDateString()}</span></div><div className="reservation-actions">{item.status === 'pending' && String(item.seller) === String(user.id) && <button className="confirm-button" onClick={() => confirmReservation(item._id)}>Confirm</button>}{item.status === 'confirmed' && String(item.seller) === String(user.id) && <button className="confirm-button" onClick={() => completeReservation(item._id)}>Mark sold</button>}{['pending', 'confirmed'].includes(item.status) && (String(item.buyer) === String(user.id) || String(item.seller) === String(user.id)) ? <button className="cancel-reservation" onClick={() => cancelReservation(item._id)}>Cancel reservation</button> : <span className={`status-pill ${item.status}`}>{item.status}</span>}</div></div>) : <div className="dashboard-empty"><Bookmark size={24}/><p>Your reserved books will show up here.</p><button onClick={() => go('browse')}>Find your next read →</button></div>}</section></div>
    <section className="dashboard-card wishlist-card"><div className="dashboard-card-title"><h2>Your wishlist</h2><Heart size={18}/></div>{wishlist.length ? <div className="book-grid">{wishlist.map((book, index) => <BookCard key={book._id} book={book} index={index} onClick={() => openBook(book)}/>)}</div> : <div className="dashboard-empty"><Heart size={24}/><p>Save books you like and find them here.</p><button onClick={() => go('browse')}>Browse books →</button></div>}</section>
    {user.role === 'moderator' && <div className="dashboard-bottom"><button className="text-link" onClick={() => go('moderator')}>Open moderator dashboard <ShieldCheck size={15}/></button></div>}</div>;
}
function Moderator({ user, flash }) {
  const [books, setBooks] = useState([]);
  useEffect(() => { if (user?.role === 'moderator') request('/moderation/books').then((data) => setBooks(data.books || [])).catch((err) => flash(err.message)); }, [user, flash]);
  if (user?.role !== 'moderator') return <div className="empty-state"><ShieldCheck size={36}/><h2>Moderator access required</h2><p>This page is only available to approved moderators.</p></div>;
  async function remove(id) { try { await request(`/moderation/books/${id}`, { method: 'DELETE' }); setBooks((all) => all.filter((book) => book._id !== id)); flash('Listing removed.'); } catch (err) { flash(err.message); } }
  return <div className="page-wrap dashboard-page"><span className="eyebrow">COMMUNITY CARE</span><div className="dashboard-heading"><div><h1>Moderator <span>desk.</span></h1><p>Help keep the campus shelf useful and welcoming.</p></div><span className="benefit-icon purple"><ShieldCheck/></span></div><section className="dashboard-card moderation-card"><div className="dashboard-card-title"><h2>Active listings</h2><span>{books.length} listings</span></div>{books.map((book) => <div className="dashboard-row" key={book._id}><div className="row-book"><b>{book.title}</b><span>{book.author} · EGP {book.price}</span></div><button className="remove-button" onClick={() => remove(book._id)}>Remove listing</button></div>)}</section></div>;
}

export default App;
