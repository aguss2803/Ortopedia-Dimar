// ========== SCRIPT PARA ACTUALIZAR PRECIOS Y STOCKS DESDE EL SERVIDOR ==========
// Este script se ejecuta en todas las páginas que tengan productos

// Usar el helper compartido `normalizarAID` si existe, sino definir un fallback
if (typeof normalizarAID !== 'function') {
    function normalizarAID(nombre) {
        return String(nombre)
            .toLowerCase()
            .replace(/\(.*?\)/g, '') // Remover (30% OFF), etc
            .trim()
            // Remover acentos
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            // Remover caracteres especiales
            .replace(/[^a-z0-9\s-]/g, '')
            // Reemplazar espacios con guiones
            .replace(/\s+/g, '-')
            // Remover guiones múltiples
            .replace(/-+/g, '-')
            // Remover guiones al inicio y final
            .replace(/^-+|-+$/g, '');
    }
}

async function actualizarProductosDesdeServidor() {
    try {
        const [stockResponse, ofertasResponse] = await Promise.all([
            fetch('/api/stock'),
            fetch('/api/ofertas')
        ]);
        
        if (!stockResponse.ok || !ofertasResponse.ok) {
            throw new Error('Error fetching data');
        }
        
        const stockData = await stockResponse.json();
        const ofertas = await ofertasResponse.json();
        
        console.log('📊 Datos cargados del servidor:', {
            productosCount: stockData.productos.length,
            ofertasCount: ofertas.length
        });
        
        // Actualizar cada tarjeta de producto en la página
        document.querySelectorAll('.product-card').forEach((card) => {
            const nombreProducto = card.querySelector('h3')?.textContent;
            
            if (!nombreProducto) return;
            
            const id = normalizarAID(nombreProducto);
            
            console.log(`🔍 Buscando producto: "${nombreProducto}" → ID: "${id}"`);
            
            const producto = stockData.productos.find(p => p.id === id);
            
            if (producto) {
                console.log(`✅ Producto encontrado: ${producto.nombre}`);
                
                // Actualizar data-price para los filtros
                card.setAttribute('data-price', producto.precio);
                
                // Buscar y actualizar el precio de oferta (si existe)
                const oferta = ofertas.find(o => o.id === id && o.activa);
                
                if (oferta) {
                    // Hay una oferta aplicada
                    let precioFinal = producto.precio;
                    
                    if (oferta.tipo === 'precio') {
                        precioFinal = oferta.valor;
                    } else if (oferta.tipo === 'porcentaje') {
                        precioFinal = producto.precio * (1 - oferta.valor / 100);
                    }
                    
                    console.log(`🎉 Oferta aplicada: $${producto.precio} → $${precioFinal.toFixed(2)}`);
                    
                    // Actualizar o crear elementos de precio
                    let oldPriceEl = card.querySelector('.product-price.old-price');
                    let newPriceEl = card.querySelector('.product-price.new-price');
                    
                    if (!oldPriceEl) {
                        oldPriceEl = document.createElement('p');
                        oldPriceEl.className = 'product-price old-price';
                        const priceContainer = card.querySelector('.product-info');
                        const existingPrice = priceContainer.querySelector('.product-price:not(.old-price):not(.new-price)');
                        if (existingPrice) {
                            priceContainer.insertBefore(oldPriceEl, existingPrice);
                        } else {
                            priceContainer.appendChild(oldPriceEl);
                        }
                    }
                    
                    if (!newPriceEl) {
                        newPriceEl = document.createElement('p');
                        newPriceEl.className = 'product-price new-price';
                        card.querySelector('.product-info').appendChild(newPriceEl);
                    }
                    
                    oldPriceEl.textContent = '$' + producto.precio.toFixed(2);
                    newPriceEl.textContent = '$' + precioFinal.toFixed(2);
                } else {
                    // Sin oferta - mostrar solo el precio normal
                    let priceEl = card.querySelector('.product-price:not(.old-price):not(.new-price)');
                    
                    // Si hay precios de oferta viejos, limpiarlos
                    const oldPriceEl = card.querySelector('.product-price.old-price');
                    const newPriceEl = card.querySelector('.product-price.new-price');
                    
                    if (oldPriceEl) oldPriceEl.remove();
                    if (newPriceEl) newPriceEl.remove();
                    
                    // Crear o actualizar el precio normal
                    if (!priceEl) {
                        priceEl = document.createElement('p');
                        priceEl.className = 'product-price';
                        card.querySelector('.product-info').appendChild(priceEl);
                    }
                    
                    priceEl.textContent = '$' + producto.precio.toFixed(2);
                    console.log(`💰 Precio actualizado: $${producto.precio.toFixed(2)}`);
                }
            } else {
                console.warn(`⚠️ Producto no encontrado en BD: "${id}"`);
            }
        });
    } catch (error) {
        console.error('❌ Error al actualizar productos desde servidor:', error);
    }
}

// Ejecutar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', actualizarProductosDesdeServidor);
} else {
    actualizarProductosDesdeServidor();
}
