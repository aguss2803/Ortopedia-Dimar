# 📊 Sistema de Gestión de Stock - Dimar Ortopedia

## 🎯 Descripción General

Sistema completo de gestión de inventario que permite:
- ✅ Control de stock por operarios del sistema
- ✅ Visualización en tiempo real de disponibilidad
- ✅ Validación de stock antes de agregar al carrito
- ✅ Panel administrativo protegido por contraseña
- ✅ Persistencia de datos en localStorage

---

## 📁 Archivos del Sistema

```
public/
├── admin.html              ← Panel administrativo
├── admin.js                ← Lógica del panel
├── stock.json              ← Base de datos de stock
├── stock-helper.js         ← Helper para mostrar stock en productos
├── productosC.js           ← Carrito con validación de stock
├── productos.html          ← Incluye stock-helper.js
├── ofertas.html            ← Incluye stock-helper.js
└── README_STOCK.md         ← Este archivo
```

---

## 🔐 Acceso al Panel de Administración

### URL
```
http://localhost/admin.html
```

### Credenciales Demo
- **Contraseña:** `admin123`

### Seguridad (Importante)
⚠️ En producción, cambiar:
1. La contraseña (archivo `admin.js`, línea 4)
2. Usar un backend seguro en lugar de localStorage
3. Implementar autenticación con base de datos

---

## 📊 Panel Administrativo (`admin.html`)

### Funcionalidades

#### 1. **Autenticación**
- Login con contraseña
- Sesión activa en sessionStorage
- Cierre de sesión seguro

#### 2. **Estadísticas en Tiempo Real**
- Total de productos
- Stock total disponible
- Productos con stock bajo (<10 unidades)
- Productos sin stock

#### 3. **Gestión de Stock**
| Columna | Descripción |
|---------|------------|
| Producto | Nombre e ID del producto |
| Precio | Precio unitario en $ |
| Stock Actual | Stock registrado actualmente |
| Nuevo Stock | Campo editable para actualizar |
| Estado | Badge con estado visual |

#### 4. **Estados de Stock**
| Estado | Rango | Color | Icono |
|--------|-------|-------|-------|
| Sin stock | 0 | 🔴 Rojo | No se vende |
| Stock crítico | 1-4 | ⚠️ Rojo oscuro | Alerta |
| Stock bajo | 5-9 | ⚠️ Naranja | Advertencia |
| Stock moderado | 10-19 | 🟡 Amarillo | Normal |
| Stock normal | 20+ | ✅ Verde | Disponible |

---

## 🛍️ Visualización en Productos

### Badge de Disponibilidad

Cada producto muestra un badge con:

```
✅ 25 disponibles     (Stock alto)
🟡 12 disponibles     (Stock moderado)
⚠️  7 unidades        (Stock bajo)
⚠️  2 unidades        (Stock crítico)
🔴 Sin stock          (Agotado)
```

### Comportamiento del Botón

- **Stock disponible:** Botón habilitado ✅
- **Sin stock:** Botón deshabilitado con texto "Agotado" ❌

---

## 💾 Datos de Stock

### Estructura JSON

```json
{
  "productos": [
    {
      "id": "silla-de-ruedas-estandar",
      "nombre": "Silla de Ruedas Estándar",
      "stock": 15,
      "precio": 550
    }
  ]
}
```

### Ubicación de Almacenamiento
- **Desarrollo:** `localStorage['dimarStock']`
- **Persistencia:** sessionStorage para sesión de admin

### Datos Iniciales

10 productos incluidos con stock variado:

1. Silla de Ruedas Estándar - 15 unidades
2. Andador Plegable con Ruedas - 8 unidades
3. Rodillera de Compresión Ajustable - 25 unidades
4. Scooter Eléctrico de 3 Ruedas - 3 unidades
5. Silla de Ruedas Liviana (30% OFF) - 7 unidades
6. Andador Plegable (30% OFF) - 12 unidades
7. Rodillera de Compresión (25% OFF) - 20 unidades
8. Scooter Eléctrico 3 Ruedas (17% OFF) - 2 unidades
9. Almohadón Antiescaras (50% OFF) - 40 unidades
10. Tensiómetro Digital (20% OFF) - 18 unidades

---

## 🔧 Funciones Principales

### En `stock-helper.js`

```javascript
// Obtener stock de un producto
obtenerStock(productoId)
// Retorna: número de unidades disponibles

// Obtener badge formateado
obtenerBadgeDisponibilidad(stock)
// Retorna: HTML del badge

// Mostrar stock en tarjetas
mostrarStockEnTarjetas()
// Ejecuta automáticamente al cargar

// Validar disponibilidad
validarStockDisponible(productoId, cantidad)
// Retorna: true/false

// Actualizar stock (después de compra)
actualizarStockDespuesDeCompra(carrito)
// Decrementa stock de productos comprados
```

### En `admin.js`

```javascript
// Funciones globales accesibles desde consola
getStock(productoId)          // Obtener stock actual
decreaseStock(productoId, qty) // Decrementar stock
getAllStock()                  // Obtener todos los productos
```

---

## 📱 Flujo de Interacción

```
CLIENTE
  ↓
1. Navega a productos.html o ofertas.html
  ↓
2. Se cargan badges de disponibilidad automáticamente
  ↓
3. Hace clic en "Agregar al Carrito"
  ↓
4. Se valida stock disponible
  ↓
5. Si hay stock → Se agrega al carrito ✅
   Si no → Muestra mensaje de agotado ❌
  ↓
6. Procede al checkout → Factura

---

OPERARIO
  ↓
1. Accede a admin.html
  ↓
2. Ingresa contraseña (admin123)
  ↓
3. Ve estadísticas y tabla de stock
  ↓
4. Modifica cantidades en la tabla
  ↓
5. Hace clic en "Guardar Cambios"
  ↓
6. Los cambios se sincronizan inmediatamente
  ↓
7. Los clientes ven el nuevo stock
```

---

## 🎨 Interfaz del Panel

### Pantalla de Login
- Campo de contraseña
- Botón "Iniciar Sesión"
- Hint de contraseña (solo para demo)

### Pantalla del Panel
- 4 tarjetas de estadísticas en la parte superior
- Tabla editable con todos los productos
- Botón "Guardar Cambios" en la parte inferior
- Botón "Cerrar Sesión" en la esquina superior derecha
- Sistema de alertas para confirmación de acciones

---

## 🔄 Sincronización en Tiempo Real

### Cómo Funciona

1. **Admin modifica stock:**
   ```
   admin.html → localStorage['dimarStock'] actualizado
   ```

2. **Cliente ve cambios:**
   ```
   stock-helper.js → Lee localStorage automáticamente
   → Actualiza badges en productos.html/ofertas.html
   ```

3. **Carrito valida:**
   ```
   productosC.js → Verifica stock actual antes de agregar
   ```

### Nota
Los cambios se sincronizan cuando el cliente:
- Recarga la página
- Navega a otra sección
- El stock-helper revisa cada vez que carga

---

## ⚙️ Instalación y Setup

### 1. Copiar archivos
```
admin.html      → public/
admin.js        → public/
stock.json      → public/
stock-helper.js → public/
```

### 2. Actualizar referencias en HTML
```html
<!-- Agregar a productos.html y ofertas.html ANTES de productosC.js -->
<script src="stock-helper.js"></script>
<script src="productosC.js"></script>
```

### 3. Verificar localStorage
```javascript
// En la consola del navegador
localStorage.getItem('dimarStock')
// Debe mostrar JSON con productos
```

---

## 🚀 Cómo Usar

### Para Operarios

1. Ir a `http://localhost/admin.html` 
2. Ingresar contraseña: `admin123`
3. Ver estadísticas y tabla
4. Modificar valores en la columna "Nuevo Stock"
5. Hacer clic en "💾 Guardar Cambios"
6. Confirmar que se actualicen los badges en productos

### Para Clientes

1. Ir a `productos.html` o `ofertas.html`
2. Ver badges de disponibilidad en cada producto
3. Si hay stock → Botón habilitado
4. Si no hay → Botón deshabilitado con "Agotado"
5. Agregar al carrito → Se valida stock

---

## 🐛 Troubleshooting

### Los badges no se muestran
- ❌ stock-helper.js no está incluido antes de productosC.js
- ✅ Agregar: `<script src="stock-helper.js"></script>`

### El panel no guarda cambios
- ❌ localStorage está deshabilitado
- ✅ Habilitar en configuración del navegador

### Los cambios no aparecen en productos
- ❌ La página no se recargó después de cambios
- ✅ Recargar con F5 o actualizar navegación

### Olvidé la contraseña
- Abrir `admin.js`
- Cambiar línea 4: `const ADMIN_PASSWORD = 'admin123';`
- Guardar y recargar

---

## 🔐 Seguridad en Producción

### Cambios Necesarios

1. **Backend Auth**
   ```javascript
   // Cambiar de localStorage a servidor
   // Implementar JWT o similar
   ```

2. **Contraseña Hash**
   ```javascript
   // No guardar contraseña en texto plano
   // Usar bcrypt o similar
   ```

3. **Base de Datos Real**
   ```sql
   CREATE TABLE productos (
     id VARCHAR(255) PRIMARY KEY,
     nombre VARCHAR(255),
     stock INT,
     precio DECIMAL
   );
   ```

4. **API REST**
   ```
   GET  /api/stock          → Obtener todos
   GET  /api/stock/:id      → Obtener uno
   POST /api/stock/:id      → Actualizar
   DEL  /api/stock/:id      → Eliminar
   ```

---

## 📊 Reportes Sugeridos

Funcionalidades adicionales para mejorar:

- 📈 Gráficos de stock por categoría
- 📊 Historial de cambios
- 📧 Alertas cuando stock < 5
- 📥 Importar/Exportar CSV
- 🔔 Notificaciones email
- 📱 App móvil para operarios

---

## 📞 Soporte

Para preguntas sobre el sistema de stock:
- Revisar `admin.js` línea a línea
- Abrir consola (F12) para errores
- Verificar localStorage: `console.log(localStorage.getItem('dimarStock'))`

---

**Desarrollado con ❤️ para Dimar Ortopedia**
Sistema de Stock v1.0 | Enero 2026
