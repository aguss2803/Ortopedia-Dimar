// ========== PANEL DE ADMINISTRACIÓN DE STOCK ==========

// Contraseña (en producción, usar un backend seguro)
const ADMIN_PASSWORD = 'admin123';
const STOCK_KEY = 'dimarStock';
const OFERTAS_KEY = 'dimarOfertas';

// Estado actual
let stockData = {};
let ofertasData = [];
let isLoggedIn = false;
let updateChannel = null;

// Inicializar BroadcastChannel para comunicación entre pestañas
try {
    updateChannel = new BroadcastChannel('dimar-updates');
} catch (e) {
    console.log('BroadcastChannel no disponible, usando localStorage como fallback');
}

// Elementos del DOM
const loginSection = document.getElementById('login-section');
const adminSection = document.getElementById('admin-section');
const loginForm = document.getElementById('login-form');
const passwordInput = document.getElementById('password');
const logoutBtn = document.getElementById('logout-btn');
const stockTbody = document.getElementById('stock-tbody');
const saveStockBtn = document.getElementById('save-stock-btn');
const alertContainer = document.getElementById('alert-container');
const offerTbody = document.getElementById('offer-tbody');

// Inicializar
document.addEventListener('DOMContentLoaded', async () => {
    await cargarStock();
    await cargarOfertas();
    verificarSesion();
    agregarEventListeners();
});

// Cargar stock desde localStorage
async function cargarStock() {
    const stored = localStorage.getItem(STOCK_KEY);
    if (stored) {
        stockData = JSON.parse(stored);
        console.log('✅ Stock cargado desde localStorage:', stockData);
    } else {
        // Datos por defecto si no existen en localStorage
        stockData = {
            productos: [
                { id: "silla-de-ruedas-estandar", nombre: "Silla de Ruedas Estándar", stock: 15, precio: 550 },
                { id: "andador-plegable-con-ruedas", nombre: "Andador Plegable con Ruedas", stock: 8, precio: 120 },
                { id: "rodillera-de-compresion-ajustable", nombre: "Rodillera de Compresión Ajustable", stock: 25, precio: 80 },
                { id: "scooter-electrico-de-3-ruedas", nombre: "Scooter Eléctrico de 3 Ruedas", stock: 3, precio: 900 },
                { id: "silla-de-ruedas-liviana", nombre: "Silla de Ruedas Liviana", stock: 7, precio: 400 },
                { id: "andador-plegable", nombre: "Andador Plegable", stock: 12, precio: 85 },
                { id: "rodillera-de-compresion", nombre: "Rodillera de Compresión", stock: 20, precio: 60 },
                { id: "scooter-electrico-3-ruedas", nombre: "Scooter Eléctrico 3 Ruedas", stock: 2, precio: 750 },
                { id: "almohadon-antiescaras", nombre: "Almohadón Antiescaras", stock: 40, precio: 45 },
                { id: "tensimetro-digital", nombre: "Tensiómetro Digital", stock: 18, precio: 95 }
            ]
        };
        await guardarStock();
    }
}

// Guardar stock en localStorage
async function guardarStock() {
    try {
        localStorage.setItem(STOCK_KEY, JSON.stringify(stockData));
        console.log('✅ Stock guardado en localStorage');
        // Notificar a otras pestañas
        if (updateChannel) {
            updateChannel.postMessage({ type: 'stock_update', timestamp: Date.now() });
        }
        try { localStorage.setItem('stock_updated', Date.now().toString()); } catch(e) {}
    } catch (error) {
        console.error('Error al guardar stock:', error);
    }
}

// Cargar ofertas desde localStorage
async function cargarOfertas() {
    const stored = localStorage.getItem(OFERTAS_KEY);
    if (stored) {
        ofertasData = JSON.parse(stored);
        console.log('✅ Ofertas cargadas desde localStorage:', ofertasData);
    } else {
        ofertasData = [];
        console.log('ℹ️ No hay ofertas guardadas aún');
    }
}

// Guardar ofertas en localStorage
async function guardarOfertas() {
    try {
        localStorage.setItem(OFERTAS_KEY, JSON.stringify(ofertasData));
        console.log('✅ Ofertas guardadas en localStorage:', ofertasData);
        // Notificar a otras pestañas
        if (updateChannel) {
            updateChannel.postMessage({ type: 'oferta_update', timestamp: Date.now() });
        }
        try { localStorage.setItem('ofertas_updated', Date.now().toString()); } catch(e) {}
    } catch (error) {
        console.error('Error al guardar ofertas:', error);
    }
}

// Verificar si hay sesión activa
function verificarSesion() {
    const sessionActive = sessionStorage.getItem('adminSession');
    if (sessionActive) {
        isLoggedIn = true;
        mostrarPanel();
    }
}

// Agregar event listeners
function agregarEventListeners() {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        verificarPassword();
    });

    logoutBtn.addEventListener('click', cerrarSesion);
    saveStockBtn.addEventListener('click', guardarCambios);
}

// Verificar contraseña
function verificarPassword() {
    const password = passwordInput.value;
    
    if (password === ADMIN_PASSWORD) {
        isLoggedIn = true;
        sessionStorage.setItem('adminSession', 'true');
        passwordInput.value = '';
        mostrarPanel();
        mostrarAlerta('✅ Sesión iniciada correctamente', 'success');
    } else {
        mostrarAlerta('❌ Contraseña incorrecta', 'error');
        passwordInput.value = '';
        passwordInput.focus();
    }
}

// Mostrar panel administrativo
function mostrarPanel() {
    loginSection.classList.add('hidden');
    adminSection.classList.remove('hidden');
    renderizarTablaStock();
    renderizarTablaOfertas();
    actualizarEstadisticas();
}

// Cerrar sesión
function cerrarSesion() {
    isLoggedIn = false;
    sessionStorage.removeItem('adminSession');
    loginSection.classList.remove('hidden');
    adminSection.classList.add('hidden');
    passwordInput.focus();
    mostrarAlerta('✅ Sesión cerrada', 'success');
}

// Renderizar tabla de stock
function renderizarTablaStock() {
    stockTbody.innerHTML = '';
    
    stockData.productos.forEach((producto, index) => {
        const tr = document.createElement('tr');
        const estado = obtenerEstado(producto.stock);
        const badge = obtenerBadge(producto.stock);
        
        tr.innerHTML = `
            <td>
                <strong>${producto.nombre}</strong>
                <br><small style="color: var(--secondary-color);">${producto.id}</small>
            </td>
            <td><strong>$${producto.precio.toFixed(2)}</strong></td>
            <td>
                <input type="number" class="price-input" value="${producto.precio.toFixed(2)}" min="0" step="0.01" data-price-index="${index}">
            </td>
            <td><strong>${producto.stock}</strong></td>
            <td>
                <input type="number" class="stock-input" value="${producto.stock}" min="0" data-index="${index}">
            </td>
            <td>${badge}</td>
        `;
        
        stockTbody.appendChild(tr);
    });
}

// Obtener estado del stock
function obtenerEstado(cantidad) {
    if (cantidad === 0) return 'Sin stock';
    if (cantidad < 5) return 'Stock crítico';
    if (cantidad < 10) return 'Stock bajo';
    return 'Stock normal';
}

// Obtener badge de estado
function obtenerBadge(cantidad) {
    let clase = 'stock-high';
    let texto = '✅ Normal';
    
    if (cantidad === 0) {
        clase = 'stock-critical';
        texto = '🔴 Sin stock';
    } else if (cantidad < 5) {
        clase = 'stock-critical';
        texto = '⚠️ Crítico';
    } else if (cantidad < 10) {
        clase = 'stock-low';
        texto = '⚠️ Bajo';
    } else if (cantidad < 20) {
        clase = 'stock-medium';
        texto = '🟡 Moderado';
    }
    
    return `<span class="stock-badge ${clase}">${texto}</span>`;
}

// Actualizar estadísticas
function actualizarEstadisticas() {
    const totalProductos = stockData.productos.length;
    const totalStock = stockData.productos.reduce((sum, p) => sum + p.stock, 0);
    const bajos = stockData.productos.filter(p => p.stock > 0 && p.stock < 10).length;
    const sinStock = stockData.productos.filter(p => p.stock === 0).length;
    
    document.getElementById('total-productos').textContent = totalProductos;
    document.getElementById('total-stock').textContent = totalStock;
    document.getElementById('low-stock').textContent = bajos;
    document.getElementById('no-stock').textContent = sinStock;
}

// Renderizar tabla de ofertas
function renderizarTablaOfertas() {
    offerTbody.innerHTML = '';
    
    stockData.productos.forEach((producto, index) => {
        const oferta = ofertasData.find(o => o.id === producto.id);
        const tieneOferta = oferta && oferta.activa;
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="checkbox-col">
                <input type="checkbox" class="offer-checkbox" data-index="${index}" ${tieneOferta ? 'checked' : ''}>
            </td>
            <td>
                <strong>${producto.nombre}</strong>
                <br><small style="color: var(--secondary-color);">${producto.id}</small>
            </td>
            <td><strong>$${producto.precio.toFixed(2)}</strong></td>
            <td id="offer-status-${index}">
                ${tieneOferta ? `<span class="offer-badge">${oferta.tipo === 'precio' ? 'Precio: $' + oferta.valor.toFixed(2) : 'Descuento: ' + oferta.valor + '%'}</span>` : 'Sin oferta'}
            </td>
            <td>
                <button class="accordion-toggle" data-index="${index}">⚙️ Configurar</button>
            </td>
            <tr id="accordion-${index}" class="accordion-content ${tieneOferta ? 'open' : ''}">
                <td colspan="5">
                    <div class="radio-group">
                        <label>
                            <input type="radio" name="offer-type-${index}" value="precio" ${!tieneOferta || oferta.tipo === 'precio' ? 'checked' : ''}>
                            Precio fijo
                        </label>
                        <label>
                            <input type="radio" name="offer-type-${index}" value="porcentaje" ${tieneOferta && oferta.tipo === 'porcentaje' ? 'checked' : ''}>
                            % Descuento
                        </label>
                    </div>
                    <div class="form-group">
                        <label for="offer-value-${index}">
                            <span id="offer-label-${index}">Precio de Oferta ($)</span>
                        </label>
                        <input type="number" id="offer-value-${index}" class="offer-input" min="0" step="0.01" placeholder="Ingrese el valor" value="${tieneOferta && oferta.tipo === 'precio' ? oferta.valor.toFixed(2) : tieneOferta && oferta.tipo === 'porcentaje' ? oferta.valor : ''}">
                    </div>
                    <div style="display: flex; gap: 1rem;">
                        <button class="btn-apply-offer" data-index="${index}">✅ Aplicar Oferta</button>
                        ${tieneOferta ? `<button class="btn-remove-offer" data-index="${index}">❌ Remover Oferta</button>` : ''}
                    </div>
                </td>
            </tr>
        `;
        
        offerTbody.appendChild(tr);
    });
    
    // Agregar event listeners para los accordeones
    document.querySelectorAll('.accordion-toggle').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = e.target.getAttribute('data-index');
            const accordion = document.getElementById(`accordion-${index}`);
            accordion.classList.toggle('open');
        });
    });
    
    // Cambiar etiqueta cuando se selecciona tipo de oferta
    document.querySelectorAll('input[type="radio"][name^="offer-type-"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            const index = e.target.name.split('-')[2];
            const label = document.getElementById(`offer-label-${index}`);
            if (e.target.value === 'porcentaje') {
                label.textContent = '% Descuento';
                document.getElementById(`offer-value-${index}`).placeholder = 'Ingrese el porcentaje (0-100)';
            } else {
                label.textContent = 'Precio de Oferta ($)';
                document.getElementById(`offer-value-${index}`).placeholder = 'Ingrese el precio';
            }
        });
    });
    
    // Botones de aplicar y remover ofertas
    document.querySelectorAll('.btn-apply-offer').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.target.getAttribute('data-index'));
            const tipo = document.querySelector(`input[name="offer-type-${index}"]:checked`).value;
            const valor = parseFloat(document.getElementById(`offer-value-${index}`).value);
            
            if (isNaN(valor) || valor < 0) {
                mostrarAlerta('❌ Ingrese un valor válido', 'error');
                return;
            }
            
            if (tipo === 'porcentaje' && (valor < 0 || valor > 100)) {
                mostrarAlerta('❌ El porcentaje debe estar entre 0 y 100', 'error');
                return;
            }
            
            aplicarOferta(index, tipo, valor);
        });
    });
    
    document.querySelectorAll('.btn-remove-offer').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.target.getAttribute('data-index'));
            removerOferta(index);
        });
    });
}

// Aplicar oferta a un producto
function aplicarOferta(index, tipo, valor) {
    const producto = stockData.productos[index];
    
    console.log(`🎯 Aplicando oferta a ${producto.nombre}: ${tipo} ${valor}`);
    
    // Buscar si ya existe una oferta
    const ofertaExistente = ofertasData.findIndex(o => o.id === producto.id);
    
    if (ofertaExistente >= 0) {
        // Actualizar oferta existente
        ofertasData[ofertaExistente] = {
            id: producto.id,
            nombre: producto.nombre,
            tipo: tipo,
            valor: valor,
            activa: true
        };
    } else {
        // Crear nueva oferta
        ofertasData.push({
            id: producto.id,
            nombre: producto.nombre,
            tipo: tipo,
            valor: valor,
            activa: true
        });
    }
    
    guardarOfertas();
    // Notificar a otras pestañas por BroadcastChannel
    if (updateChannel) {
        updateChannel.postMessage({ type: 'oferta_update', timestamp: Date.now() });
        console.log('📢 BroadcastChannel: oferta_update enviado');
    }
    renderizarTablaOfertas();
    mostrarAlerta(`✅ Oferta aplicada a ${producto.nombre}`, 'success');
}

// Remover oferta de un producto
function removerOferta(index) {
    const producto = stockData.productos[index];
    ofertasData = ofertasData.filter(o => o.id !== producto.id);
    guardarOfertas();
    try { localStorage.setItem('ofertas_updated', Date.now().toString()); } catch(e) {}
    // Notificar a otras pestañas por BroadcastChannel
    if (updateChannel) {
        updateChannel.postMessage({ type: 'oferta_update', timestamp: Date.now() });
    }
    renderizarTablaOfertas();
    mostrarAlerta(`✅ Oferta removida de ${producto.nombre}`, 'success');
}

// Guardar cambios
function guardarCambios() {
    const inputsStock = document.querySelectorAll('.stock-input');
    const inputsPrice = document.querySelectorAll('.price-input');
    let cambios = false;
    
    // Procesar cambios de stock
    inputsStock.forEach((input) => {
        const index = parseInt(input.getAttribute('data-index'));
        const nuevoStock = parseInt(input.value);
        
        if (nuevoStock >= 0) {
            const stockAnterior = stockData.productos[index].stock;
            if (stockAnterior !== nuevoStock) {
                stockData.productos[index].stock = nuevoStock;
                cambios = true;
            }
        }
    });

    // Procesar cambios de precio
    inputsPrice.forEach((input) => {
        const index = parseInt(input.getAttribute('data-price-index'));
        const nuevoPrecio = parseFloat(input.value);
        
        if (nuevoPrecio >= 0) {
            const precioAnterior = parseFloat(stockData.productos[index].precio.toFixed(2));
            if (Math.abs(precioAnterior - nuevoPrecio) > 0.01) {
                stockData.productos[index].precio = nuevoPrecio;
                cambios = true;
            }
        }
    });
    
    if (cambios) {
        guardarStock();
        try { localStorage.setItem('stock_updated', Date.now().toString()); } catch(e) {}
        // Notificar a otras pestañas por BroadcastChannel
        if (updateChannel) {
            updateChannel.postMessage({ type: 'stock_update', timestamp: Date.now() });
        }
        renderizarTablaStock();
        actualizarEstadisticas();
        mostrarAlerta('✅ Stock y precios actualizados correctamente', 'success');
    } else {
        mostrarAlerta('ℹ️ No hay cambios para guardar', 'info');
    }
}

// Mostrar alerta
function mostrarAlerta(mensaje, tipo = 'info') {
    const alert = document.createElement('div');
    alert.className = `alert alert-${tipo}`;
    alert.textContent = mensaje;
    
    alertContainer.innerHTML = '';
    alertContainer.appendChild(alert);
    
    setTimeout(() => {
        alert.remove();
    }, 4000);
}

// Exportar funciones para usar en otras páginas
window.getStock = function(productoId) {
    const producto = stockData.productos.find(p => p.id === productoId);
    return producto ? producto.stock : 0;
};

window.getPrice = function(productoId) {
    const producto = stockData.productos.find(p => p.id === productoId);
    return producto ? producto.precio : 0;
};

window.decreaseStock = function(productoId, cantidad = 1) {
    const producto = stockData.productos.find(p => p.id === productoId);
    if (producto && producto.stock > 0) {
        producto.stock -= cantidad;
        guardarStock();
        return true;
    }
    return false;
};

window.getAllStock = function() {
    return stockData.productos;
};
