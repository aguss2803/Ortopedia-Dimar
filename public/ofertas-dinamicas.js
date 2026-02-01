// ========== CARGAR OFERTAS DINÁMICAMENTE EN OFERTAS.HTML ==========
const STOCK_KEY = 'dimarStock';
const OFERTAS_KEY = 'dimarOfertas';

// Crear canal para recibir actualizaciones en tiempo real
let updateChannel = null;
try {
    updateChannel = new BroadcastChannel('dimar-updates');
    if (updateChannel) {
        updateChannel.addEventListener('message', (event) => {
            if (event.data.type === 'oferta_update' || event.data.type === 'stock_update') {
                console.log('📡 Actualización de ofertas recibida');
                generarTarjetasOfertas();
            }
        });
    }
} catch (e) {
    console.log('BroadcastChannel no disponible');
}

// Escuchar cambios en localStorage
window.addEventListener('storage', (event) => {
    if (event.key === OFERTAS_KEY || event.key === STOCK_KEY) {
        console.log('💾 Actualizando ofertas desde storage');
        generarTarjetasOfertas();
    }
});

// Obtener datos de stock
function obtenerStockData() {
    const stockLocal = localStorage.getItem(STOCK_KEY);
    if (stockLocal) {
        return JSON.parse(stockLocal).productos;
    }
    return [];
}

// Obtener datos de ofertas
function obtenerOfertasData() {
    const ofertasLocal = localStorage.getItem(OFERTAS_KEY);
    if (ofertasLocal) {
        return JSON.parse(ofertasLocal);
    }
    return [];
}

// Generar tarjetas de ofertas dinámicamente
function generarTarjetasOfertas() {
    const productGrid = document.querySelector('.product-grid');
    if (!productGrid) return;
    
    const stockData = obtenerStockData();
    const ofertas = obtenerOfertasData();
    
    console.log('🎯 Generando tarjetas de ofertas. Total ofertas activas:', ofertas.filter(o => o.activa).length);
    
    // Limpiar grid
    productGrid.innerHTML = '';
    
    // Iterar sobre ofertas activas
    ofertas.filter(o => o.activa).forEach(oferta => {
        // Encontrar el producto correspondiente
        const producto = stockData.find(p => p.id === oferta.id);
        if (!producto) return;
        
        // Calcular precio de oferta
        let precioOferta = producto.precio;
        let precioOriginal = producto.precio;
        
        if (oferta.tipo === 'precio') {
            precioOferta = oferta.valor;
        } else if (oferta.tipo === 'porcentaje') {
            precioOferta = producto.precio * (1 - oferta.valor / 100);
        }
        
        // Crear tarjeta HTML
        const card = document.createElement('article');
        card.className = 'product-card';
        card.setAttribute('data-category', 'oferta');
        card.setAttribute('data-price', precioOferta);
        
        // Añadir badge de oferta y stock
        const offerBadgeHtml = (oferta.tipo === 'porcentaje')
            ? `<div class="offer-badge"><span class="offer-icon">🔥</span> <strong>- ${oferta.valor}%</strong></div>`
            : `<div class="offer-badge"><span class="offer-icon">🔥</span> <strong>Oferta $${oferta.valor.toFixed(2)}</strong></div>`;

        card.innerHTML = `
            ${offerBadgeHtml}
            <figure class="product-image">
                <img src="https://via.placeholder.com/250x200?text=${encodeURIComponent(producto.nombre)}" alt="${producto.nombre}">
            </figure>
            <div class="product-info">
                <h3>${producto.nombre}</h3>
                <p class="product-description">Oferta especial</p>
                <p class="product-price old-price">$${precioOriginal.toFixed(2)}</p>
                <p class="product-price new-price">$${precioOferta.toFixed(2)}</p>
                <div class="product-stock">${obtenerBadgeDisponibilidad(producto.stock)}</div>
                <button class="add-to-cart">Agregar al Carrito</button>
            </div>
        `;
        
        productGrid.appendChild(card);
    });
    
    if (ofertas.filter(o => o.activa).length === 0) {
        productGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 2rem; color: var(--secondary-color);">No hay ofertas activas en este momento</p>';
    }
    
    console.log('✅ Tarjetas de ofertas generadas');
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 ofertas-dinamicas.js iniciado');
    generarTarjetasOfertas();
});
