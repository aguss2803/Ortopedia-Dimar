# 🛒 Sistema de Carrito de Compras - Dimar Ortopedia

## ✅ Funcionalidades Implementadas

### 1. **Carrito Flotante Modal**
- ✨ Botón flotante circular en la esquina inferior derecha
- 📱 Modal deslizable desde la parte inferior (responsive)
- 🔄 Se abre automáticamente cuando se agrega un producto
- ❌ Botón de cierre visible
- 📊 Contador de productos en el botón flotante

### 2. **Navegación Multi-página**
El carrito está disponible en:
- **productos.html** → Usar `productosC.js`
- **ofertas.html** → Usar `productosC.js`
- **index.html** → Usar `script.js` (carrito simple en las ofertas)

### 3. **Captura de Precios**
- 💰 **Precios de Oferta**: Captura automáticamente `.product-price.new-price` cuando existe
- 💵 **Precios Normales**: Si no hay precio de oferta, utiliza `.product-price`
- ✅ Compatible con ambas páginas (productos y ofertas)

### 4. **Funciones del Carrito**
- ➕ Agregar productos (aumenta cantidad si ya existe)
- ❌ Eliminar productos individuales
- 💾 Cálculo automático de total
- 🔢 Contador de items en el botón
- 📤 Proceder al Pago/Checkout

### 5. **Checkout y Facturación**
- 📋 Datos del cliente (nombre, email, teléfono)
- 📊 Tabla detallada de compra
- 💰 Cálculo automático de IVA (21%)
- 📥 **Descarga de PDF** con la factura
- 🖨️ Opción de imprimir
- 🔢 Número de factura único y automático

### 6. **Persistencia de Datos**
- 💾 Los productos del carrito se guardan en `localStorage`
- 🔄 Al hacer checkout, se pasa el carrito a factura.html
- ♻️ Se puede limpiar el carrito después de descargar la factura

---

## 📁 Archivos Principales

```
public/
├── index.html              (Página de inicio con ofertas)
├── productos.html          (Catálogo completo - USA: productosC.js)
├── ofertas.html            (Ofertas especiales - USA: productosC.js)
├── factura.html            (Facturación y PDF)
├── script.js               (Lógica de index.html)
├── productosC.js           (Carrito flotante + filtros para productos/ofertas)
├── factura.js              (Lógica de facturación y PDF)
├── style.css               (Estilos incluyendo carrito modal)
└── README_CARRITO.md       (Este archivo)
```

---

## 🎯 Flujo de Compra

```
1. Usuario navega a productos.html o ofertas.html
   ↓
2. Hace clic en "Agregar al Carrito"
   ↓
3. El producto se agrega (con precio de oferta si existe)
   ↓
4. Se abre automáticamente el modal del carrito flotante
   ↓
5. Usuario puede: agregar más, eliminar, o proceder al pago
   ↓
6. Hace clic en "Proceder al Pago"
   ↓
7. Se guarda el carrito en localStorage
   ↓
8. Redirige a factura.html
   ↓
9. Los datos se cargan automáticamente desde localStorage
   ↓
10. Usuario ingresa nombre del cliente
    ↓
11. Descarga PDF o imprime
```

---

## 🛠️ Características Técnicas

### JavaScript
- ✅ Event Delegation para agregar productos
- ✅ LocalStorage para persistencia
- ✅ Validación de elementos antes de usar
- ✅ Parsing automático de precios con múltiples formatos

### CSS
- ✅ Diseño Responsive
- ✅ Animaciones suaves (fade-in, slide-up)
- ✅ Media queries para dispositivos móviles
- ✅ Estilos de impresión optimizados

### PDF
- ✅ Librería html2pdf.js (CDN)
- ✅ Descarga automática con nombre dinámico
- ✅ Formato A4 profesional
- ✅ Incluye fecha, factura número e información de la empresa

---

## 📝 Estructura HTML del Carrito

### Modal Flotante
```html
<div id="cart-modal" class="cart-modal">
    <div class="cart-modal-content">
        <button class="close-cart-btn">&times;</button>
        <h2>🛒 Mi Carrito</h2>
        <ul id="items-carrito" class="cart-items">
            <li class="empty-cart">El carrito está vacío</li>
        </ul>
        <div class="cart-total">
            <strong>Total: $<span id="total-carrito">0.00</span></strong>
        </div>
        <button class="checkout-btn" id="checkout-btn">Proceder al Pago</button>
    </div>
</div>

<!-- Botón Flotante -->
<button class="floating-cart-btn" id="toggle-cart-btn">
    🛒 <span class="cart-count" id="cart-count">0</span>
</button>
```

---

## 💡 Cómo Funciona el Precio de Oferta

En **ofertas.html**, los productos tienen dos precios:

```html
<article class="product-card">
    <h3>Silla de Ruedas Liviana (30% OFF)</h3>
    <p class="product-price old-price">$570.00</p>        <!-- Precio original -->
    <p class="product-price new-price">$400.00</p>        <!-- Precio de oferta -->
    <button class="add-to-cart">Agregar al Carrito</button>
</article>
```

El JavaScript inteligentemente:
1. Busca `.product-price.new-price` primero
2. Si existe, lo usa (precio de oferta)
3. Si no existe, usa `.product-price` regular
4. Esto funciona en ambas páginas automáticamente ✨

---

## 📱 Responsividad

- ✅ **Desktop**: Modal de 450px máximo en la derecha
- ✅ **Tablet**: Ancho completo con máximo de 450px
- ✅ **Mobile**: Ancho 100% del pantalla, altura 85vh
- ✅ **Botón flotante**: Se ajusta a 70px en desktop, 60px en mobile

---

## 🔒 Validaciones

- ⚠️ No permite checkout si carrito está vacío
- ✅ Requiere nombre de cliente antes de descargar PDF
- ✅ Validación de elementos en DOM antes de usarlos
- ✅ Parsing seguro de precios con manejo de caracteres especiales

---

## 📊 Datos que se Pasan a Factura

```javascript
{
    id: "silla-de-ruedas-liviana-30-off",
    nombre: "Silla de Ruedas Liviana (30% OFF)",
    precio: 400.00,
    cantidad: 1
}
```

---

## 🎨 Personalización

### Cambiar color del botón flotante
Edita en `style.css`:
```css
.floating-cart-btn {
    background-color: var(--primary-color);  /* Cambiar aquí */
}
```

### Cambiar porcentaje IVA en factura
Edita en `factura.js`:
```javascript
const iva = subtotal * 0.21;  /* Cambiar 0.21 por el porcentaje deseado */
```

### Cambiar formato de descarga PDF
Edita en `factura.js`:
```javascript
const opciones = {
    filename: `Factura_${invoiceNumber}_${fecha}.pdf`,  /* Cambiar nombre */
    jsPDF: { orientation: 'portrait', format: 'a4' }   /* Cambiar orientación */
}
```

---

## ✨ Próximas Mejoras Sugeridas

- 🔐 Implementar verificación de stock
- 🌐 Integrar pasarela de pagos real
- 📧 Enviar factura por email automáticamente
- 🎁 Sistema de cupones descuento
- ⭐ Carrito persistente entre sesiones
- 🔔 Notificaciones visuales de producto agregado

---

## 🚀 Cómo Probar

1. Abre `productos.html` en el navegador
2. Haz clic en "Agregar al Carrito" en cualquier producto
3. El carrito flotante se abre automáticamente
4. Verifica que el precio sea correcto (oferta o normal)
5. Haz clic en "Proceder al Pago"
6. Ingresa tu nombre en la factura
7. Haz clic en "📥 Descargar PDF"
8. ¡La factura se descarga automáticamente! 🎉

---

**Desarrollado con ❤️ para Dimar Ortopedia**
