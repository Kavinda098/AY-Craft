import { useEffect, useMemo, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "";
const WHATSAPP_NUMBER = (
  import.meta.env.VITE_WHATSAPP_NUMBER || "94753946544"
).replace(/\D/g, "");
const currency = new Intl.NumberFormat("en-LK", {
  style: "currency",
  currency: "LKR",
  maximumFractionDigits: 0,
});

function getWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function getOrderMessage(cart, total) {
  const items = cart.map(
    (item, index) =>
      `${index + 1}. *${item.name}* × ${item.quantity} — ${currency.format(item.price * item.quantity)}`,
  );

  return [
    "Hi AY CRAFT! 👋",
    "I'd like to place this order:",
    "",
    ...items,
    "",
    `*Order total: ${currency.format(total)}*`,
    "(Delivery fee to be confirmed)",
    "",
    "Please confirm my order. Thank you! 💛",
  ].join("\n");
}

function Icon({ name, size = 20 }) {
  const shared = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  if (name === "search") {
    return (
      <svg {...shared}>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.5 4.5" />
      </svg>
    );
  }
  if (name === "bag") {
    return (
      <svg {...shared}>
        <path d="M5 8h14l1 12H4L5 8Z" />
        <path d="M9 9V6a3 3 0 0 1 6 0v3" />
      </svg>
    );
  }
  if (name === "arrow") {
    return (
      <svg {...shared}>
        <path d="M4.5 12h14" />
        <path d="m13 5.5 6.5 6.5-6.5 6.5" />
      </svg>
    );
  }
  if (name === "close") {
    return (
      <svg {...shared}>
        <path d="m6 6 12 12M18 6 6 18" />
      </svg>
    );
  }
  if (name === "spark") {
    return (
      <svg {...shared}>
        <path d="m12 2 1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2Z" />
        <path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" />
      </svg>
    );
  }
  if (name === "whatsapp") {
    return (
      <svg {...shared}>
        <path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L3.5 20l1.1-4.4a8.2 8.2 0 1 1 15.6-3.9Z" />
        <path d="M8.7 8.1c.2-.5.4-.5.7-.5h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4 0 .5l-.5.7c-.2.2-.2.4 0 .6.4.7 1 1.3 1.7 1.7.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.7.8c.2.1.3.3.3.5 0 .6-.3 1.2-.8 1.5-.5.4-1.1.5-1.7.3-1-.3-2.2-.8-3.4-1.9-1-.9-1.7-2-2-2.9-.3-.8-.1-1.6.4-2.4Z" />
      </svg>
    );
  }
  return null;
}

function ProductCard({ product, onOpen, onAdd }) {
  return (
    <article className="product-card">
      <button
        className="product-image-button"
        onClick={() => onOpen(product)}
        aria-label={`View ${product.name}`}
      >
        <img className="product-image" src={product.image} alt={`${product.name} handmade wanted frame`} />
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <span className="image-view">Quick view</span>
      </button>
      <div className="product-details">
        <div>
          <p className="product-category">{product.category}</p>
          <button className="product-title" onClick={() => onOpen(product)}>
            {product.name}
          </button>
          <p className="product-subtitle">{product.subtitle}</p>
        </div>
        <div className="product-buy-row">
          <span className="price">{currency.format(product.price)}</span>
          <button
            className="add-button"
            onClick={() => onAdd(product)}
            aria-label={`Add ${product.name} to bag`}
          >
            <Icon name="bag" size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All pieces");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [toast, setToast] = useState("");

  async function loadProducts() {
    setLoading(true);
    setLoadError("");
    try {
      const response = await fetch(`${API_URL}/api/products`);
      if (!response.ok) throw new Error(`Products could not be loaded (${response.status}).`);
      const data = await response.json();
      setProducts(data.products);
    } catch (error) {
      setLoadError(error.message || "Products could not be loaded. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setSelectedProduct(null);
        setCartOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const categories = useMemo(
    () => ["All pieces", ...new Set(products.map((product) => product.category))],
    [products],
  );

  const visibleProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "All pieces" || product.category === activeCategory;
      const matchesSearch =
        !term ||
        `${product.name} ${product.subtitle} ${product.category}`
          .toLowerCase()
          .includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, products, search]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  function addToCart(product) {
    setCart((items) => {
      const existing = items.find((item) => item.id === product.id);
      return existing
        ? items.map((item) =>
            item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
          )
        : [...items, { ...product, quantity: 1 }];
    });
    setToast(`${product.name} added to your bag`);
  }

  function changeQuantity(productId, amount) {
    setCart((items) =>
      items
        .map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity + amount } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  return (
    <div className="site-shell">
      <div className="announcement">
        <Icon name="spark" size={15} />
        <span>Small-batch handmade pieces, made with a little extra love</span>
        <span className="announcement-dot">✳</span>
      </div>

      <header className="site-header">
        <a className="brand" href="#home" aria-label="AY CRAFT home">
          <span className="brand-mark">AY</span>
          <span className="brand-word">CRAFT<span>.</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#shop">Shop</a>
          <a href="#story">Our story</a>
          <a href="#care">Made with care</a>
        </nav>
        <div className="header-actions">
          <label className="header-search">
            <Icon name="search" size={18} />
            <input
              type="search"
              placeholder="Find your favourite"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
              }}
              aria-label="Search products"
            />
          </label>
          <button className="bag-button" onClick={() => setCartOpen(true)} aria-label={`Open bag, ${cartCount} items`}>
            <Icon name="bag" />
            <span className="bag-label">Bag</span>
            <span className="bag-count">{cartCount}</span>
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> A LITTLE JOY, MADE BY HAND</p>
            <h1>Little things.<br /><span>Made to mean</span> more.</h1>
            <p className="hero-description">
              Thoughtful, one-of-a-kind pieces for your space and your people. Crafted slowly, gifted with love.
            </p>
            <div className="hero-actions">
              <a className="button button-dark" href="#shop">
                Find your something <Icon name="arrow" size={18} />
              </a>
              <span className="hero-note">Made in Sri Lanka <span>✳</span></span>
            </div>
            <div className="hero-proof">
              <div className="proof-avatars" aria-hidden="true"><span>A</span><span>Y</span><span>✳</span></div>
              <p><strong>A little different, every time.</strong><br />That’s the magic of handmade.</p>
            </div>
            <span className="hero-doodle" aria-hidden="true">✳</span>
          </div>
          <div className="hero-art">
            <div className="hero-art-backdrop" />
            <div className="hero-art-frame">
              <img src="/images/wanted-luffy.jpg" alt="Handmade Luffy wanted poster frame by AY CRAFT" />
              <span className="art-sticker">MADE<br />WITH ♥</span>
            </div>
            <div className="art-caption"><span>01 / THE WANTED COLLECTION</span><span>Handmade, always.</span></div>
            <span className="hero-sparkle sparkle-one">✳</span>
            <span className="hero-sparkle sparkle-two">✦</span>
          </div>
          <div className="hero-bottom-note"><span>SCROLL TO DISCOVER</span><span className="scroll-line" /></div>
        </section>

        <section className="collection-section" id="shop">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><span className="eyebrow-line" /> THE LITTLE JOY SHOP</p>
              <h2>Find your <em>favourite.</em></h2>
            </div>
            <p className="section-aside">Each piece gets a little more love<br />than it strictly needs. On purpose.</p>
          </div>
          <div className="shop-toolbar">
            <div className="category-list" role="group" aria-label="Filter products by category">
              {categories.map((category) => {
                const label = category === "All pieces" ? category : category;
                return (
                  <button
                    className={`category-chip${activeCategory === category ? " active" : ""}`}
                    key={category}
                    onClick={() => setActiveCategory(category)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <span className="result-count">{visibleProducts.length} little treasures</span>
          </div>
          {loading ? (
            <div className="message-panel" role="status">Finding the good stuff…</div>
          ) : loadError ? (
            <div className="message-panel error-panel" role="alert">
              <p>{loadError}</p>
              <button className="button button-dark" onClick={loadProducts}>Try again</button>
            </div>
          ) : visibleProducts.length ? (
            <div className="product-grid">
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} onOpen={setSelectedProduct} onAdd={addToCart} />
              ))}
            </div>
          ) : (
            <div className="message-panel">No little treasures found. Try another search.</div>
          )}
          <div className="collection-footnote"><span>✳</span> Small batches. Big feelings. Always handmade.</div>
        </section>

        <section className="story-section" id="story">
          <div className="story-image-wrap">
            <img src="/images/wanted-ace.jpg" alt="Detailed handmade Portgas D. Ace wanted frame" />
            <span className="story-image-tag">A CLOSER LOOK <span>↗</span></span>
          </div>
          <div className="story-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> A NOTE FROM OUR LITTLE WORKSHOP</p>
            <h2>Not factory-made.<br /><em>Heart-made.</em></h2>
            <p>
              At AY CRAFT, we believe the best gifts feel like they were made just for you. Every layer, colour, and tiny detail is put together by hand — so no two pieces are quite the same.
            </p>
            <a className="text-link" href="#care">A little more about us <Icon name="arrow" size={17} /></a>
            <span className="story-doodle" aria-hidden="true">✳</span>
          </div>
        </section>

        <section className="care-section" id="care">
          <div className="care-heading">
            <p className="eyebrow"><span className="eyebrow-line" /> THE AY CRAFT PROMISE</p>
            <h2>Made with care.<br /><em>Meant to be kept.</em></h2>
          </div>
          <div className="care-grid">
            <article className="care-item">
              <span className="care-number">01</span><span className="care-icon">✳</span>
              <h3>Hands-on, always</h3><p>Every piece is assembled and finished by hand, right here in our little workshop.</p>
            </article>
            <article className="care-item">
              <span className="care-number">02</span><span className="care-icon">♡</span>
              <h3>Made for gifting</h3><p>Small details, thoughtful design, and the kind of gift that makes someone smile.</p>
            </article>
            <article className="care-item">
              <span className="care-number">03</span><span className="care-icon">↗</span>
              <h3>One of a kind</h3><p>Handmade means your piece has its own little story. No two are exactly alike.</p>
            </article>
          </div>
        </section>

        <section className="closing-banner">
          <span className="banner-spark">✳</span>
          <p>A LITTLE SOMETHING, WITH A LOT OF HEART.</p>
          <a href="#shop">Find your favourite <Icon name="arrow" size={18} /></a>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#home"><span className="brand-mark">AY</span><span className="brand-word">CRAFT<span>.</span></span></a>
        <p>Little things. Made to mean more.</p>
        <a className="footer-contact" href={getWhatsAppUrl("Hi AY CRAFT! I'd love to know more about your handmade gifts.")} target="_blank" rel="noreferrer">
          <Icon name="whatsapp" size={16} /> Chat with us
        </a>
        <span>© {new Date().getFullYear()} AY CRAFT Gift Shop</span>
      </footer>

      <a
        className="whatsapp-float"
        href={getWhatsAppUrl("Hi AY CRAFT! I'd love to know more about your handmade gifts.")}
        target="_blank"
        rel="noreferrer"
        aria-label="Contact AY CRAFT on WhatsApp"
      >
        <Icon name="whatsapp" size={21} />
        <span>Chat with us</span>
      </a>

      {cartOpen && (
        <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && setCartOpen(false)}>
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
            <div className="drawer-heading">
              <div><p className="eyebrow">YOUR LITTLE FINDS</p><h2 id="cart-title">Your bag <span>({cartCount})</span></h2></div>
              <button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Close bag"><Icon name="close" /></button>
            </div>
            {cart.length ? (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div className="cart-item" key={item.id}>
                      <img src={item.image} alt="" />
                      <div className="cart-item-info">
                        <strong>{item.name}</strong><span>{currency.format(item.price)}</span>
                        <div className="quantity-control">
                          <button onClick={() => changeQuantity(item.id, -1)} aria-label={`Remove one ${item.name}`}>−</button>
                          <span>{item.quantity}</span>
                          <button onClick={() => changeQuantity(item.id, 1)} aria-label={`Add one ${item.name}`}>+</button>
                        </div>
                      </div>
                      <strong className="cart-line-total">{currency.format(item.price * item.quantity)}</strong>
                    </div>
                  ))}
                </div>
                <div className="cart-summary">
                  <div><span>Subtotal</span><strong>{currency.format(cartTotal)}</strong></div>
                  <p>Your order details will be ready in WhatsApp. Delivery fee will be confirmed in chat.</p>
                  <a
                    className="button button-whatsapp full-button"
                    href={getWhatsAppUrl(getOrderMessage(cart, cartTotal))}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setCartOpen(false)}
                  >
                    <Icon name="whatsapp" size={19} /> Place order on WhatsApp
                  </a>
                </div>
              </>
            ) : (
              <div className="empty-bag"><span>♡</span><h3>Your bag is taking a little nap.</h3><p>Pop in a handmade favourite and come back here.</p><button className="button button-dark" onClick={() => setCartOpen(false)}>Explore the shop</button></div>
            )}
          </aside>
        </div>
      )}

      {selectedProduct && (
        <div className="overlay modal-overlay" onMouseDown={(event) => event.target === event.currentTarget && setSelectedProduct(null)}>
          <section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="modal-product-name">
            <button className="icon-button modal-close" onClick={() => setSelectedProduct(null)} aria-label="Close product details"><Icon name="close" /></button>
            <div className="modal-image"><img src={selectedProduct.image} alt={`${selectedProduct.name} handmade frame`} /></div>
            <div className="modal-info">
              <p className="eyebrow">{selectedProduct.category} · HANDMADE</p>
              <h2 id="modal-product-name">{selectedProduct.name}</h2>
              <p className="modal-subtitle">{selectedProduct.subtitle}</p>
              <p className="modal-description">{selectedProduct.description}</p>
              <div className="modal-colours"><span>FRAME COLOURS</span>{selectedProduct.colors.map((color) => <i key={color}>{color}</i>)}</div>
              <div className="modal-buy"><strong>{currency.format(selectedProduct.price)}</strong><button className="button button-dark" onClick={() => addToCart(selectedProduct)}>Add to bag <Icon name="bag" size={18} /></button></div>
              <p className="sample-price-note">Sample price — update this before launching your shop.</p>
            </div>
          </section>
        </div>
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

export default App;
