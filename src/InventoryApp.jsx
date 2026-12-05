import { useEffect, useState } from "react";
import "./Sgiv.css";

const STOCK_LIMIT = 5;
const REASONS = {
  entrada: [
    "Recepción de proveedor",
    "Devolución de cliente",
    "Ajuste de inventario",
  ],
  salida: ["Venta", "Producto dañado", "Ajuste de inventario"],
};
const SAMPLE_INVENTORY = [
  {
    referencia: "CAF-001",
    nombre: "Café molido Sierra 500 g",
    categoria: "Café",
    precio: 24500,
    cantidad: 18,
  },
  {
    referencia: "CAF-002",
    nombre: "Café en grano Origen 1 kg",
    categoria: "Café",
    precio: 46800,
    cantidad: 4,
  },
  {
    referencia: "INF-003",
    nombre: "Infusión de frutos rojos",
    categoria: "Infusiones",
    precio: 12900,
    cantidad: 32,
  },
  {
    referencia: "ACC-004",
    nombre: "Prensa francesa 600 ml",
    categoria: "Accesorios",
    precio: 58900,
    cantidad: 7,
  },
  {
    referencia: "ACC-005",
    nombre: "Filtro reutilizable de acero",
    categoria: "Accesorios",
    precio: 21900,
    cantidad: 0,
  },
  {
    referencia: "TAZ-006",
    nombre: "Taza esmaltada SGIV",
    categoria: "Menaje",
    precio: 17900,
    cantidad: 14,
  },
  {
    referencia: "DUL-007",
    nombre: "Chocolate de mesa 250 g",
    categoria: "Despensa",
    precio: 15800,
    cantidad: 9,
  },
  {
    referencia: "INF-008",
    nombre: "Té negro de montaña",
    categoria: "Infusiones",
    precio: 11200,
    cantidad: 21,
  },
];

function normalizeProduct(product) {
  const quantity = Number(product.cantidad ?? product.stock ?? 0);
  return {
    referencia: String(product.referencia ?? product.ref ?? ""),
    nombre: String(product.nombre ?? product.name ?? "Producto sin nombre"),
    categoria: String(product.categoria ?? product.cat ?? "Sin categoría"),
    precio: Number(product.precio ?? product.price ?? 0) || 0,
    cantidad: Number.isFinite(quantity) ? Math.max(0, quantity) : 0,
  };
}

// Reutiliza las claves y los campos guardados por la maquetación HTML original.
function readInventory() {
  try {
    const savedInventory = localStorage.getItem("inventario");
    if (savedInventory) {
      const parsedInventory = JSON.parse(savedInventory);
      if (Array.isArray(parsedInventory))
        return parsedInventory.map(normalizeProduct);
    }
    const oldProducts = JSON.parse(
      localStorage.getItem("myProducts") || "null",
    );
    if (Array.isArray(oldProducts) && oldProducts.length > 0) {
      return oldProducts.map((product) =>
        normalizeProduct({ ...product, cantidad: 10 }),
      );
    }
  } catch {
    return SAMPLE_INVENTORY.map((product) => ({ ...product }));
  }
  return SAMPLE_INVENTORY.map((product) => ({ ...product }));
}

function readMovements() {
  try {
    const movements = JSON.parse(localStorage.getItem("movimientos") || "[]");
    return Array.isArray(movements) ? movements : [];
  } catch {
    return [];
  }
}

function getStockStatus(quantity) {
  if (Number(quantity) <= 0)
    return { label: "Agotado", className: "status-empty" };
  if (Number(quantity) <= STOCK_LIMIT)
    return { label: "Stock bajo", className: "status-low" };
  return { label: "Disponible", className: "status-available" };
}

function formatCurrency(value) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function Sidebar() {
  const items = [
    "Inicio",
    "Productos",
    "Inventario",
    "Punto de venta",
    "Reportes",
  ];
  return (
    <aside className="sidebar">
      <a className="brand" href="#inventario" aria-label="SGIV, inventario">
        <span className="brand-mark" aria-hidden="true">
          S
        </span>
        <span>
          <strong>SGIV</strong>
          <small>Control comercial</small>
        </span>
      </a>
      <p className="nav-caption">MENÚ PRINCIPAL</p>
      <nav className="side-nav" aria-label="Navegación principal">
        {items.map((item, index) =>
          item === "Inventario" ? (
            <a
              className="nav-link is-active"
              href="#inventario"
              aria-current="page"
              key={item}
            >
              <span className="nav-marker">0{index + 1}</span>
              {item}
            </a>
          ) : (
            <span
              className="nav-link nav-disabled"
              aria-disabled="true"
              key={item}
            >
              <span className="nav-marker">0{index + 1}</span>
              {item}
            </span>
          ),
        )}
      </nav>
      <div className="sidebar-footer">
        <span className="user-avatar" aria-hidden="true">
          JF
        </span>
        <span className="user-copy">
          <strong>Jaime Hernández</strong>
          <small>Administrador</small>
        </span>
        <span className="user-menu-mark" aria-hidden="true">
          ···
        </span>
      </div>
    </aside>
  );
}

// Presenta los productos y permite seleccionar uno para registrar un movimiento.
function InventoryTable({ products, selectedReference, onSelectProduct }) {
  if (products.length === 0) {
    return (
      <div className="empty-state">
        <strong>No hay productos para mostrar</strong>
        <p>Prueba con otra búsqueda o cambia los filtros aplicados.</p>
      </div>
    );
  }

  return (
    <div className="table-scroll">
      <table className="inventory-table">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Categoría</th>
            <th>Precio</th>
            <th>Existencias</th>
            <th>Estado</th>
            <th>
              <span className="visually-hidden">Acción</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const status = getStockStatus(product.cantidad);
            return (
              <tr
                className={
                  product.referencia === selectedReference ? "selected-row" : ""
                }
                key={product.referencia}
              >
                <td>
                  <span className="product-cell">
                    <span className="product-monogram" aria-hidden="true">
                      {product.nombre.slice(0, 1)}
                    </span>
                    <span className="product-identity">
                      <strong>{product.nombre}</strong>
                      <small>{product.referencia}</small>
                    </span>
                  </span>
                </td>
                <td className="category-cell">{product.categoria}</td>
                <td className="price-cell">{formatCurrency(product.precio)}</td>
                <td>
                  <span className="quantity-cell">
                    <strong>{product.cantidad}</strong>
                    <small>un.</small>
                  </span>
                </td>
                <td>
                  <span className={`status-tag ${status.className}`}>
                    {status.label}
                  </span>
                </td>
                <td>
                  <button
                    className="row-action"
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    aria-label={`Gestionar ${product.nombre}`}
                  >
                    Gestionar
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// Valida entradas y salidas, muestra la vista previa y registra el historial reciente.
function MovementPanel({
  product,
  movements,
  feedback,
  onConfirm,
  onClearFeedback,
}) {
  const [type, setType] = useState("entrada");
  const [quantity, setQuantity] = useState("1");
  const [reason, setReason] = useState(REASONS.entrada[0]);
  const [note, setNote] = useState("");
  const amount = Number(quantity);
  const stock = Number(product?.cantidad ?? 0);
  const nextStock = type === "entrada" ? stock + amount : stock - amount;
  const valid = Boolean(
    product && Number.isInteger(amount) && amount > 0 && nextStock >= 0,
  );

  function changeType(value) {
    setType(value);
    setReason(REASONS[value][0]);
    onClearFeedback();
  }

  function submitMovement(event) {
    event.preventDefault();
    if (!valid) return;
    onConfirm({ type, quantity: amount, reason, note: note.trim(), nextStock });
    setQuantity("1");
    setNote("");
  }

  return (
    <aside
      className="movement-column"
      aria-label="Registrar movimiento de inventario"
    >
      <section className="movement-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">ACTUALIZACIÓN DE STOCK</p>
            <h2>Nuevo movimiento</h2>
          </div>
          <span className="panel-step">BODEGA · 01</span>
        </div>
        <div className={`selected-product${product ? "" : " is-unselected"}`}>
          <span className="selected-product-mark" aria-hidden="true">
            {product?.nombre.slice(0, 1) ?? "—"}
          </span>
          <span className="selected-product-copy">
            <strong>{product?.nombre ?? "Selecciona un producto"}</strong>
            <small>
              {product
                ? `${product.referencia} · ${product.categoria}`
                : "Elige una fila del inventario"}
            </small>
          </span>
          <span className="current-stock">
            <small>STOCK ACTUAL</small>
            <strong>
              {stock} <i>un.</i>
            </strong>
          </span>
        </div>
        <form className="movement-form" onSubmit={submitMovement}>
          <fieldset className="movement-choice">
            <legend>Tipo de movimiento</legend>
            <div className="choice-options">
              {["entrada", "salida"].map((value) => (
                <label
                  className={`choice-option${type === value ? ` is-selected is-${value}` : ""}`}
                  key={value}
                >
                  <input
                    type="radio"
                    name="movement-type"
                    value={value}
                    checked={type === value}
                    onChange={() => changeType(value)}
                  />
                  <span className="choice-symbol" aria-hidden="true">
                    {value === "entrada" ? "+" : "−"}
                  </span>
                  <span>
                    <strong>
                      {value === "entrada" ? "Entrada" : "Salida"}
                    </strong>
                    <small>
                      {value === "entrada" ? "Aumenta stock" : "Reduce stock"}
                    </small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="form-two-columns">
            <label className="form-field" htmlFor="movement-quantity">
              <span>Cantidad</span>
              <div className="input-with-suffix">
                <input
                  id="movement-quantity"
                  type="number"
                  min="1"
                  step="1"
                  value={quantity}
                  onChange={(event) => {
                    setQuantity(event.target.value);
                    onClearFeedback();
                  }}
                  disabled={!product}
                  required
                />
                <small>UN.</small>
              </div>
            </label>
            <label className="form-field" htmlFor="movement-reason">
              <span>Motivo</span>
              <select
                id="movement-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                disabled={!product}
              >
                {REASONS[type].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="form-field" htmlFor="movement-note">
            <span>
              Nota <small>opcional</small>
            </span>
            <textarea
              id="movement-note"
              rows="2"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Agrega un detalle para el historial"
              disabled={!product}
            />
          </label>
          <div
            className={`stock-preview${type === "salida" ? " is-exit" : ""}`}
            aria-live="polite"
          >
            <span>
              <small>STOCK NUEVO</small>
              <strong>
                {product ? Math.max(0, nextStock) : "—"} <i>un.</i>
              </strong>
            </span>
            <span className="preview-sign" aria-hidden="true">
              {type === "entrada" ? "+" : "−"}
            </span>
            <span>
              <small>VALOR UNITARIO</small>
              <strong>{product ? formatCurrency(product.precio) : "—"}</strong>
            </span>
          </div>
          {type === "salida" && product && nextStock < 0 && (
            <p className="inline-error" role="alert">
              La salida supera el stock disponible.
            </p>
          )}
          {feedback && (
            <p
              className={`feedback-message is-${feedback.type}`}
              role={feedback.type === "error" ? "alert" : "status"}
            >
              {feedback.text}
            </p>
          )}
          <button
            className="button button-primary button-wide"
            type="submit"
            disabled={!valid}
          >
            Confirmar movimiento
          </button>
        </form>
      </section>
      <section className="recent-panel">
        <div className="recent-heading">
          <div>
            <h3>Últimos movimientos</h3>
            <p>{product?.referencia ?? "Selecciona un producto"}</p>
          </div>
          <span className="recent-count">{movements.length}</span>
        </div>
        {movements.length === 0 ? (
          <p className="no-movements">
            Este producto aún no tiene movimientos.
          </p>
        ) : (
          <ul className="movement-history">
            {movements.map((item, index) => (
              <li
                className="history-item"
                key={`${item.referencia}-${item.timestamp ?? item.fecha}-${index}`}
              >
                <span
                  className={`history-mark ${item.tipo}`}
                  aria-hidden="true"
                >
                  {item.tipo === "entrada" ? "+" : "−"}
                </span>
                <span className="history-copy">
                  <strong>
                    {item.tipo === "entrada" ? "Entrada" : "Salida"} ·{" "}
                    {item.motivo}
                  </strong>
                  <small>
                    {item.fecha}
                    {item.nota ? ` · ${item.nota}` : ""}
                  </small>
                </span>
                <strong className={`history-delta ${item.tipo}`}>
                  {item.tipo === "entrada" ? "+" : "−"}
                  {item.cantidad}
                </strong>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  );
}

function InventoryApp() {
  const [inventory, setInventory] = useState(readInventory);
  const [allMovements, setAllMovements] = useState(readMovements);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todas las categorías");
  const [stockState, setStockState] = useState("Todos los estados");
  const [selectedReference, setSelectedReference] = useState("");
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    // Guarda los datos en las mismas claves que consume el prototipo SGIV.
    localStorage.setItem("inventario", JSON.stringify(inventory));
  }, [inventory]);
  useEffect(() => {
    localStorage.setItem("movimientos", JSON.stringify(allMovements));
  }, [allMovements]);

  const selectedProduct =
    inventory.find((product) => product.referencia === selectedReference) ??
    null;
  const categories = [
    ...new Set(inventory.map((product) => product.categoria).filter(Boolean)),
  ];
  const query = search.trim().toLocaleLowerCase("es-CO");
  const visibleProducts = inventory.filter((product) => {
    const matchesText = [
      product.referencia,
      product.nombre,
      product.categoria,
    ].some((value) => String(value).toLocaleLowerCase("es-CO").includes(query));
    const matchesCategory =
      category === "Todas las categorías" || product.categoria === category;
    const matchesStatus =
      stockState === "Todos los estados" ||
      getStockStatus(product.cantidad).label === stockState;
    return matchesText && matchesCategory && matchesStatus;
  });
  const lowCount = inventory.filter(
    (product) =>
      Number(product.cantidad) > 0 && Number(product.cantidad) <= STOCK_LIMIT,
  ).length;
  const emptyCount = inventory.filter(
    (product) => Number(product.cantidad) <= 0,
  ).length;
  const units = inventory.reduce(
    (total, product) => total + Math.max(0, Number(product.cantidad) || 0),
    0,
  );
  const productMovements = selectedProduct
    ? allMovements
        .filter((item) => item.referencia === selectedProduct.referencia)
        .slice(0, 3)
    : [];

  function registerMovement({ type, quantity, reason, note, nextStock }) {
    const savedAt = new Date();
    const record = {
      referencia: selectedProduct.referencia,
      nombre: selectedProduct.nombre,
      tipo: type,
      cantidad: quantity,
      motivo: reason,
      nota: note,
      fecha: savedAt.toLocaleString("es-CO"),
      timestamp: savedAt.getTime(),
    };
    // Actualiza el stock y el historial mediante el mismo movimiento validado.
    setInventory((current) =>
      current.map((product) =>
        product.referencia === selectedProduct.referencia
          ? { ...product, cantidad: nextStock }
          : product,
      ),
    );
    setAllMovements((current) => [record, ...current].slice(0, 100));
    setFeedback({
      type: "success",
      text: `Movimiento registrado. Nuevo stock: ${nextStock} unidades.`,
    });
  }

  function clearFilters() {
    setSearch("");
    setCategory("Todas las categorías");
    setStockState("Todos los estados");
  }

  return (
    <div className="app-shell" id="inventario">
      <Sidebar />
      <main className="main-content">
        <header className="page-header">
          <div>
            <p className="eyebrow">OPERACIÓN · BODEGA PRINCIPAL</p>
            <h1>Inventario</h1>
            <p className="page-subtitle">
              Consulta existencias y registra entradas, salidas o ajustes.
            </p>
          </div>
          <div className="header-meta">
            <span className="live-dot" aria-hidden="true" />
            Datos guardados en este equipo
          </div>
        </header>
        <section className="summary-grid" aria-label="Resumen del inventario">
          <article className="summary-item">
            <span className="summary-label">Productos registrados</span>
            <strong>{inventory.length}</strong>
            <span className="summary-foot">Referencias en catálogo</span>
          </article>
          <article className="summary-item">
            <span className="summary-label">Unidades disponibles</span>
            <strong>{units.toLocaleString("es-CO")}</strong>
            <span className="summary-foot">Existencias actuales</span>
          </article>
          <article className="summary-item summary-low">
            <span className="summary-label">Stock bajo</span>
            <strong>{lowCount}</strong>
            <span className="summary-foot">
              Entre 1 y {STOCK_LIMIT} unidades
            </span>
          </article>
          <article className="summary-item summary-empty">
            <span className="summary-label">Agotados</span>
            <strong>{emptyCount}</strong>
            <span className="summary-foot">Requieren reposición</span>
          </article>
        </section>
        {(lowCount > 0 || emptyCount > 0) && (
          <div className="stock-alert" role="status">
            <span className="alert-mark" aria-hidden="true">
              !
            </span>
            <p>
              <strong>Revisión de existencias:</strong>
              {emptyCount > 0
                ? ` ${emptyCount} producto${emptyCount === 1 ? "" : "s"} agotado${emptyCount === 1 ? "" : "s"}`
                : ""}
              {emptyCount > 0 && lowCount > 0 ? " · " : ""}
              {lowCount > 0
                ? `${lowCount} con stock bajo (${STOCK_LIMIT} unidades o menos)`
                : ""}
            </p>
          </div>
        )}
        <section
          className="workspace-grid"
          aria-label="Gestión de productos y movimientos"
        >
          <section
            className="inventory-section"
            aria-labelledby="inventory-title"
          >
            <div className="section-heading">
              <div>
                <h2 id="inventory-title">Existencias</h2>
                <p>
                  {visibleProducts.length} de {inventory.length} productos
                </p>
              </div>
              <button
                className="button button-primary"
                type="button"
                onClick={() => {
                  if (!selectedProduct && inventory[0])
                    setSelectedReference(inventory[0].referencia);
                  setTimeout(
                    () => document.getElementById("movement-quantity")?.focus(),
                    0,
                  );
                }}
              >
                Registrar movimiento
              </button>
            </div>
            <div className="filter-bar">
              <label className="search-control">
                <span className="search-symbol" aria-hidden="true">
                  ⌕
                </span>
                <span className="visually-hidden">
                  Buscar por referencia, nombre o categoría
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar producto"
                />
              </label>
              <label className="filter-control">
                <span className="visually-hidden">Filtrar por categoría</span>
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  <option>Todas las categorías</option>
                  {categories.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label className="filter-control filter-stock">
                <span className="visually-hidden">Filtrar por estado</span>
                <select
                  value={stockState}
                  onChange={(event) => setStockState(event.target.value)}
                >
                  <option>Todos los estados</option>
                  <option>Disponible</option>
                  <option>Stock bajo</option>
                  <option>Agotado</option>
                </select>
              </label>
              {(search ||
                category !== "Todas las categorías" ||
                stockState !== "Todos los estados") && (
                <button
                  className="button button-quiet"
                  type="button"
                  onClick={clearFilters}
                >
                  Limpiar filtros
                </button>
              )}
            </div>
            <InventoryTable
              products={visibleProducts}
              selectedReference={selectedReference}
              onSelectProduct={(product) => {
                setSelectedReference(product.referencia);
                setFeedback(null);
              }}
            />
          </section>
          <MovementPanel
            product={selectedProduct}
            movements={productMovements}
            feedback={feedback}
            onConfirm={registerMovement}
            onClearFeedback={() => setFeedback(null)}
          />
        </section>
      </main>
    </div>
  );
}

export default InventoryApp;
