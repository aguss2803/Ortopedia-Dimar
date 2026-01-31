# 🔧 INSTRUCCIONES PARA VERIFICAR LA ACTUALIZACIÓN DE PRECIOS Y STOCKS

## ✅ Lo que se ha implementado:

### 1. **Servidor Express Backend** (`app.js`)
- API REST para obtener/guardar datos
- Rutas: `/api/stock` y `/api/ofertas`
- Los datos se persisten en archivos JSON

### 2. **Script de Actualización Automática** (`update-prices.js`)
- Se ejecuta en todas las páginas con productos
- Normaliza acentos y caracteres especiales en los nombres
- Actualiza dinámicamente precios, ofertas y stocks
- Logs en consola para debugging

### 3. **Funcionalidad de Carrito** (`productosC.js`)
- Obtiene precios y stocks actualizados del servidor
- Valida disponibilidad antes de agregar al carrito

---

## 🧪 PASOS PARA PROBAR:

### **Paso 1: Abrir el Panel de Administración**
1. Ve a http://localhost:3000/admin.html
2. Contraseña: `admin123`
3. Cambiar precios y stocks de algunos productos
4. Click en "Guardar Stock"

### **Paso 2: Verificar que los cambios se guardaron**
1. Abre DevTools (F12)
2. Ve a la pestaña "Network"
3. En el administrador, actualiza un precio (ej: Silla de Ruedas de $550 a $600)
4. Deberías ver una petición POST a `/api/stock` con estado 200 ✅

### **Paso 3: Verificar en la página de productos**
1. Ve a http://localhost:3000/productos.html
2. Abre DevTools (F12) → Console
3. Deberías ver logs como:
   - "📊 Datos cargados del servidor..."
   - "🔍 Buscando producto: Silla de Ruedas Estándar..."
   - "✅ Producto encontrado..."
   - "💰 Precio actualizado..."

4. Verifica que los precios reflejados son los nuevos (ej: $600 para Silla)

### **Paso 4: Probar ofertas**
1. En admin, agrega una oferta a un producto (ej: 20% descuento)
2. Click en "Aplicar Oferta"
3. Ve a productos.html → Recarga
4. El producto debe mostrar precio anterior y precio con descuento

### **Paso 5: Probar Carrito**
1. En productos.html, intenta agregar un producto al carrito
2. Verifica que el precio mostrado es el del servidor
3. Intenta agregar un producto sin stock (stock = 0)
4. Debe mostrar alerta: "❌ Este producto está agotado"

---

## 🔍 PUNTOS CLAVE DE VERIFICACIÓN:

✓ Los precios en **productos.html** actualizan al cargar la página
✓ Los precios en **ofertas.html** muestran el precio con descuento
✓ Los precios en **index.html** se actualizan
✓ Los cambios en admin se guardan en `/api/stock` y `/api/ofertas`
✓ Al agregar al carrito, usa el precio del servidor (no del HTML)
✓ La consola muestra logs de qué productos encontró/no encontró

---

## 🐛 Si algo no funciona:

1. Abre DevTools (F12) → Console
2. Busca mensajes de error (color rojo)
3. Verifica que el servidor esté corriendo: http://localhost:3000/api/stock
4. Si dice "not found", revisa que `stock.json` existe en `/public`

---

## 📁 ESTRUCTURA DE ARCHIVOS CREADA:

```
/public
  ├── update-prices.js       ← NUEVO (actualiza precios dinámicamente)
  ├── test-api.js            ← NUEVO (para testing)
  ├── productos.html         ← MODIFICADO (agrega update-prices.js)
  ├── ofertas.html          ← MODIFICADO (agrega update-prices.js)
  ├── index.html            ← MODIFICADO (agrega update-prices.js)
  ├── productosC.js         ← MODIFICADO (usa server para precios)
  ├── stock.json            ← SIN CAMBIOS (datos base)
  
/data
  └── ofertas.json          ← NUEVO (almacena ofertas)

/app.js                      ← MODIFICADO (servidor Express)
/package.json               ← MODIFICADO (agregó Express)
```

---

## 🚀 RESUMEN:

**Antes:** Los datos se guardaban solo en localStorage → no se sincronizaban
**Ahora:** Los datos se guardan en el servidor → se sincronizan automáticamente

El flujo es:
1. Admin modifica precios → Guarda en servidor (`stock.json`)
2. Cliente carga página → Fetch a `/api/stock` 
3. `update-prices.js` → Actualiza todos los precios dinámicamente
4. Al comprar → Lee del servidor (no del HTML)
