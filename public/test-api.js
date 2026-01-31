// Test script para verificar la sincronización de precios y stocks
console.log('=== TEST DE SINCRONIZACIÓN DE DATOS ===');

// Test 1: Cargar stock desde el servidor
fetch('/api/stock')
    .then(res => res.json())
    .then(data => {
        console.log('✅ Stock cargado correctamente:', data);
        console.log('Primer producto:', data.productos[0]);
    })
    .catch(err => console.error('❌ Error al cargar stock:', err));

// Test 2: Cargar ofertas desde el servidor
fetch('/api/ofertas')
    .then(res => res.json())
    .then(data => {
        console.log('✅ Ofertas cargadas correctamente:', data);
    })
    .catch(err => console.error('❌ Error al cargar ofertas:', err));

// Test 3: Guardar cambios en el servidor
function testGuardarStock() {
    const testData = {
        productos: [
            { id: "test-producto", nombre: "Producto de Test", stock: 100, precio: 999.99 }
        ]
    };
    
    fetch('/api/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testData)
    })
    .then(res => res.json())
    .then(data => console.log('✅ Stock guardado correctamente:', data))
    .catch(err => console.error('❌ Error al guardar stock:', err));
}

console.log('Para ejecutar testGuardarStock(), escribe: testGuardarStock()');
