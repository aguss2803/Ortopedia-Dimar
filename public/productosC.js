document.addEventListener('DOMContentLoaded', () => {
    // ========== FUNCIÓN PARA OBTENER STOCK ==========
    function obtenerStock(productoId) {
        const STOCK_KEY = 'dimarStock';
        const stockLocal = localStorage.getItem(STOCK_KEY);
        
        if (stockLocal) {
            const stockData = JSON.parse(stockLocal);
            const producto = stockData.productos.find(p => p.id === productoId);
            return producto ? producto.stock : 0;
        }
        return 0;
    }

    // ========== FUNCIÓN PARA OBTENER PRECIO ==========
    function obtenerPrecioDesdeStorage(productoId) {
        const STOCK_KEY = 'dimarStock';
        const OFERTAS_KEY = 'dimarOfertas';
        const stockLocal = localStorage.getItem(STOCK_KEY);
        
        if (stockLocal) {
            const stockData = JSON.parse(stockLocal);
            const producto = stockData.productos.find(p => p.id === productoId);
            
            if (producto) {
                // Verificar si hay una oferta aplicada
                const ofertasLocal = localStorage.getItem(OFERTAS_KEY);
                if (ofertasLocal) {
                    const ofertas = JSON.parse(ofertasLocal);
                    const oferta = ofertas.find(o => o.id === productoId && o.activa);
                    
                    if (oferta) {
                        if (oferta.tipo === 'precio') {
                            return oferta.valor;
                        } else if (oferta.tipo === 'porcentaje') {
                            return producto.precio * (1 - oferta.valor / 100);
                        }
                    }
                }
                return producto.precio;
            }
        }
        return 0;
    }

    // ========== FILTROS (solo si existen en la página) ==========
    const categoryFilters = document.querySelectorAll('#category-filters input[type="checkbox"]');
    const priceRange = document.getElementById('price-range');
    const minPriceDisplay = document.getElementById('min-price-display');
    const maxPriceDisplay = document.getElementById('max-price-display');
    const clearFiltersBtn = document.querySelector('.clear-filters');
    const productGrid = document.querySelector('.product-grid');
    const productCards = document.querySelectorAll('.product-card');

    // Solo aplicar filtros si existen los elementos
    if (categoryFilters.length > 0 && priceRange && maxPriceDisplay) {
        // Inicializar el valor máximo del rango de precio
        maxPriceDisplay.textContent = priceRange.value;

        function applyFilters() {
            const selectedCategories = Array.from(categoryFilters)
                                            .filter(checkbox => checkbox.checked)
                                            .map(checkbox => checkbox.value);
            const maxPrice = parseFloat(priceRange.value);

            productCards.forEach(card => {
                const productCategory = card.dataset.category;
                const productPrice = parseFloat(card.dataset.price);

                const categoryMatch = selectedCategories.length === 0 || selectedCategories.includes(productCategory);
                const priceMatch = productPrice <= maxPrice;

                if (categoryMatch && priceMatch) {
                    card.style.display = 'flex'; // Mostrar el producto
                } else {
                    card.style.display = 'none'; // Ocultar el producto
                }
            });
        }

        // Event Listeners para los filtros
        categoryFilters.forEach(checkbox => {
            checkbox.addEventListener('change', applyFilters);
        });

        priceRange.addEventListener('input', () => {
            maxPriceDisplay.textContent = priceRange.value;
            applyFilters();
        });

        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => {
                categoryFilters.forEach(checkbox => {
                    checkbox.checked = false;
                });
                priceRange.value = priceRange.max;
                maxPriceDisplay.textContent = priceRange.max;
                applyFilters();
            });
        }

        // Aplicar filtros iniciales
        applyFilters();
    }

    // ========== CARRITO DE COMPRAS FLOTANTE ==========
    let carrito = [];
    const cartModal = document.getElementById('cart-modal');
    const toggleCartBtn = document.getElementById('toggle-cart-btn');
    const closeCartBtn = document.querySelector('.close-cart-btn');
    const checkoutBtn = document.getElementById('checkout-btn');

    // Verificar si los elementos existen
    if (toggleCartBtn) {
        toggleCartBtn.addEventListener('click', () => {
            if (cartModal) {
                cartModal.classList.toggle('active');
            }
        });
    }

    if (closeCartBtn) {
        closeCartBtn.addEventListener('click', () => {
            if (cartModal) {
                cartModal.classList.remove('active');
            }
        });
    }

    // Cerrar modal al hacer clic fuera
    if (cartModal) {
        cartModal.addEventListener('click', (e) => {
            if (e.target === cartModal) {
                cartModal.classList.remove('active');
            }
        });
    }

    // 1. Escuchar clics en los botones de agregar al carrito
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-to-cart')) {
            const productCard = e.target.closest('.product-card');
            const nombre = productCard.querySelector('h3').textContent;
            
            // Crear ID desde el nombre usando el helper compartido
            const id = (typeof normalizarAID === 'function') ? normalizarAID(nombre) : nombre.toLowerCase()
                .replace(/\(.*?\)/g, '') // Remover ofertas
                .trim()
                .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // Remover acentos
                .replace(/\s+/g, '-');
            
            // Validar stock disponible
            const stock = obtenerStock(id);
            if (stock === 0) {
                alert('❌ Este producto está agotado.');
                return;
            }
            
            // Intentar obtener precio desde localStorage primero
            const precioDesdeStorage = obtenerPrecioDesdeStorage(id);
            let precio;
            
            if (precioDesdeStorage > 0) {
                precio = precioDesdeStorage;
            } else {
                // Si no hay en storage, usar el del DOM
                let precioElement = productCard.querySelector('.product-price.new-price');
                if (!precioElement) {
                    precioElement = productCard.querySelector('.product-price');
                }
                
                const precioText = precioElement.textContent;
                precio = parseFloat(precioText.replace('$', '').replace('.00', '').replace(/,/g, ''));
            }

            agregarAlCarrito(id, nombre, precio);
            // Abrir el carrito automáticamente
            if (cartModal) {
                cartModal.classList.add('active');
            }
        }
    });

    // 2. Función para añadir el objeto al arreglo
    function agregarAlCarrito(id, nombre, precio) {
        const existe = carrito.find(prod => prod.id === id);
        
        if (existe) {
            existe.cantidad++;
        } else {
            carrito.push({ id, nombre, precio, cantidad: 1 });
        }
        
        renderizarCarrito();
    }

    // 3. Dibujar el carrito en el HTML
    function renderizarCarrito() {
        const lista = document.getElementById('items-carrito');
        if (!lista) return;
        
        lista.innerHTML = '';
        let total = 0;

        if (carrito.length === 0) {
            lista.innerHTML = '<li class="empty-cart">El carrito está vacío</li>';
            document.getElementById('total-carrito').innerText = '0.00';
            if (document.getElementById('cart-count')) {
                document.getElementById('cart-count').innerText = '0';
            }
            return;
        }

        carrito.forEach((prod, index) => {
            const li = document.createElement('li');
            li.innerHTML = `
                <div class="cart-item-details">
                    <span>${prod.nombre}</span>
                    <span class="item-qty">x${prod.cantidad}</span>
                </div>
                <div class="cart-item-price">
                    <span>$${(prod.precio * prod.cantidad).toFixed(2)}</span>
                    <button class="btn-remove" data-index="${index}">❌</button>
                </div>
            `;
            lista.appendChild(li);
            total += prod.precio * prod.cantidad;
        });

        document.getElementById('total-carrito').innerText = total.toFixed(2);

        // Actualizar contador
        const totalItems = carrito.reduce((sum, prod) => sum + prod.cantidad, 0);
        if (document.getElementById('cart-count')) {
            document.getElementById('cart-count').innerText = totalItems;
        }

        // Agregar evento para eliminar productos
        document.querySelectorAll('.btn-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.target.getAttribute('data-index'));
                carrito.splice(index, 1);
                renderizarCarrito();
            });
        });
    }

    // 4. Proceder al checkout
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (carrito.length === 0) {
                alert('El carrito está vacío. Agregue productos antes de proceder.');
                return;
            }
            irAlCheckout();
        });
    }

    function irAlCheckout() {
        // Guardar carrito en localStorage
        localStorage.setItem('carrito', JSON.stringify(carrito));
        // Redirigir a factura
        window.location.href = 'factura.html';
    }
});