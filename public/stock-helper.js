// ========== HELPER DE STOCK PARA PRODUCTOS ==========
// Este archivo se encarga de mostrar disponibilidad en las tarjetas de productos

const STOCK_KEY = 'dimarStock';
const OFERTAS_KEY = 'dimarOfertas';

// Crear canal de comunicación entre pestañas/ventanas
let updateChannel = null;
try {
    updateChannel = new BroadcastChannel('dimar-updates');
} catch (e) {
    console.log('BroadcastChannel no disponible, usando localStorage como fallback');
}

// Cargar stock desde localStorage
function cargarStockData() {
    const stockLocal = localStorage.getItem(STOCK_KEY);
    
    if (stockLocal) {
        const data = JSON.parse(stockLocal);
        console.log('📦 Datos de stock cargados de localStorage:', data.productos.map(p => ({ id: p.id, nombre: p.nombre, precio: p.precio, stock: p.stock })));
        return data.productos;
    } else {
        console.log('⚠️ No hay datos de stock en localStorage, usando defaults');
        // Datos por defecto si no hay stock guardado
        const defaultData = [
            { id: "silla-de-ruedas-estandar", nombre: "Silla de Ruedas Estándar", stock: 15, precio: 550 },
            { id: "andador-plegable-con-ruedas", nombre: "Andador Plegable con Ruedas", stock: 8, precio: 120 },
            { id: "rodillera-de-compresion-ajustable", nombre: "Rodillera de Compresión Ajustable", stock: 25, precio: 80 },
            { id: "scooter-electrico-de-3-ruedas", nombre: "Scooter Eléctrico de 3 Ruedas", stock: 3, precio: 900 },
        ];
        // Guardar los datos por defecto en localStorage
        try {
            localStorage.setItem(STOCK_KEY, JSON.stringify({ productos: defaultData }));
            console.log('💾 Datos por defecto guardados en localStorage');
        } catch (e) {
            console.warn('⚠️ No se pudo guardar en localStorage:', e);
        }
        return defaultData;
    }
}

// Obtener precio de un producto (puede ser oferta o precio base)
function obtenerPrecio(productoId) {
    const stockData = cargarStockData();
    const producto = stockData.find(p => p.id === productoId);
    
    if (producto) {
        // Verificar si hay una oferta aplicada
        const ofertasLocal = localStorage.getItem(OFERTAS_KEY);
        if (ofertasLocal) {
            const ofertas = JSON.parse(ofertasLocal);
            const oferta = ofertas.find(o => o.id === productoId && o.activa);
            
            if (oferta) {
                if (oferta.tipo === 'precio') {
                    return oferta.valor; // Precio directo
                } else if (oferta.tipo === 'porcentaje') {
                    return producto.precio * (1 - oferta.valor / 100); // Aplicar descuento %
                }
            }
        }
        return producto.precio;
    }
    return 0;
}

// Obtener stock de un producto específico
function obtenerStock(productoId) {
    const stockData = cargarStockData();
    const producto = stockData.find(p => p.id === productoId);
    return producto ? producto.stock : 0;
}

// Obtener badge de disponibilidad
function obtenerBadgeDisponibilidad(stock) {
    if (stock === 0) {
        return '<span class="stock-badge stock-critical">🔴 Sin stock</span>';
    } else if (stock < 5) {
        return `<span class="stock-badge stock-low">⚠️ ${stock} unidad${stock === 1 ? '' : 'es'}</span>`;
    } else if (stock < 10) {
        return `<span class="stock-badge stock-medium">🟡 ${stock} disponibles</span>`;
    } else {
        return `<span class="stock-badge stock-high">✅ ${stock} disponibles</span>`;
    }
}

// Actualizar badges y precios en tiempo real
function actualizarStockYPreciosEnTarjetas() {
    const productCards = document.querySelectorAll('.product-card');
    console.log('🔍 Actualizando', productCards.length, 'tarjetas de productos');
    
    productCards.forEach(card => {
        const titulo = card.querySelector('h3');
        if (!titulo) return;
        
        // Crear ID desde el nombre del producto normalizando acentos
        const productoId = titulo.textContent.toLowerCase()
            .replace(/\(.*?\)/g, '') // Remover ofertas
            .trim()
            // Remover acentos
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/\s+/g, '-');
        
        console.log(`📦 Producto: "${titulo.textContent}" → ID: "${productoId}"`);
        
        // Actualizar PRECIO
        const precio = obtenerPrecio(productoId);
        console.log(`💰 Precio obtenido para ${productoId}: $${precio.toFixed(2)}`);
        
        const precioElements = card.querySelectorAll('.product-price');
        if (precioElements.length > 0) {
            // Si hay clase new-price, actualizar la última
            const newPriceEl = card.querySelector('.product-price.new-price');
            if (newPriceEl) {
                newPriceEl.textContent = `$${precio.toFixed(2)}`;
            } else {
                // Si no, actualizar el último
                precioElements[precioElements.length - 1].textContent = `$${precio.toFixed(2)}`;
            }
        }
        
        // Obtener stock
        const stock = obtenerStock(productoId);
        console.log(`📊 Stock para ${productoId}: ${stock}`);
        
        // Actualizar o crear elemento de disponibilidad
        let stockDiv = card.querySelector('.product-stock');
        if (!stockDiv) {
            stockDiv = document.createElement('div');
            stockDiv.className = 'product-stock';
            stockDiv.style.cssText = `
                margin-top: 0.5rem;
                padding-top: 0.5rem;
                border-top: 1px solid var(--border-color);
            `;
            const button = card.querySelector('.add-to-cart');
            if (button) {
                button.parentNode.insertBefore(stockDiv, button);
            }
        }
        
        stockDiv.innerHTML = obtenerBadgeDisponibilidad(stock);
        
        // Actualizar estado del botón
        const button = card.querySelector('.add-to-cart');
        if (button) {
            if (stock === 0) {
                button.disabled = true;
                button.textContent = 'Agotado';
                button.style.cssText = `
                    opacity: 0.6;
                    cursor: not-allowed;
                    background-color: var(--secondary-color);
                `;
            } else {
                button.disabled = false;
                button.textContent = 'Agregar al Carrito';
                button.style.cssText = '';
            }
        }
    });
}

// Validar stock antes de agregar al carrito
function validarStockDisponible(productoId, cantidad = 1) {
    const stock = obtenerStock(productoId);
    if (stock < cantidad) {
        alert(`❌ Stock insuficiente. Solo hay ${stock} unidad${stock === 1 ? '' : 'es'} disponible${stock === 1 ? '' : 's'}.`);
        return false;
    }
    return true;
}

// Actualizar stock después de compra (simulado)
function actualizarStockDespuesDeCompra(carrito) {
    const stockLocal = localStorage.getItem(STOCK_KEY);
    let stockData = stockLocal ? JSON.parse(stockLocal) : { productos: [] };
    
    // Actualizar cantidad para cada producto en el carrito
    carrito.forEach(item => {
        const producto = stockData.productos.find(p => p.id === item.id);
        if (producto && producto.stock >= item.cantidad) {
            producto.stock -= item.cantidad;
        }
    });
    
    // Guardar cambios
    localStorage.setItem(STOCK_KEY, JSON.stringify(stockData));
}

// Crear estilos para badges de stock
const style = document.createElement('style');
style.textContent = `
    .product-stock {
        display: flex;
        justify-content: center;
    }

    .stock-badge {
        display: inline-block;
        padding: 0.4rem 0.8rem;
        border-radius: 20px;
        font-size: 0.85rem;
        font-weight: bold;
        white-space: nowrap;
    }

    .stock-high {
        background-color: rgba(40, 167, 69, 0.2);
        color: #155724;
    }

    .stock-medium {
        background-color: rgba(255, 193, 7, 0.2);
        color: #856404;
    }

    .stock-low {
        background-color: rgba(220, 53, 69, 0.2);
        color: #721c24;
    }

    .stock-critical {
        background-color: rgba(220, 53, 69, 0.4);
        color: #721c24;
        font-weight: bold;
    }
`;
document.head.appendChild(style);

// Escuchar cambios por BroadcastChannel (instantáneo) - REGISTRAR PRIMERO
if (updateChannel) {
    updateChannel.addEventListener('message', (event) => {
        console.log('📡 BroadcastChannel message recibido:', event.data);
        if (event.data.type === 'stock_update' || event.data.type === 'oferta_update') {
            console.log('🔄 Actualizando stock y precios desde BroadcastChannel');
            actualizarStockYPreciosEnTarjetas();
        }
    });
}

// Escuchar cambios en localStorage en tiempo real (para navegadores sin BroadcastChannel)
window.addEventListener('storage', (event) => {
    console.log('💾 Storage event:', event.key, event.newValue);
    // React to direct stock or offers changes, or to explicit update flags
    if (event.key === STOCK_KEY || event.key === OFERTAS_KEY || event.key === 'stock_updated' || event.key === 'ofertas_updated') {
        // Actualizar precios y stock cuando cambian
        console.log('🔄 Actualizando stock y precios desde localStorage');
        actualizarStockYPreciosEnTarjetas();
    }
});

// Inicializar cuando el DOM esté listo - AL FINAL
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 stock-helper.js iniciado en DOMContentLoaded');
    actualizarStockYPreciosEnTarjetas();
});
