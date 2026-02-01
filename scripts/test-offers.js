const fs = require('fs');
const path = require('path');

function loadStock() {
    const p = path.join(__dirname, '..', 'public', 'stock.json');
    const raw = fs.readFileSync(p, 'utf8');
    return JSON.parse(raw).productos;
}

function obtenerBadgeDisponibilidad(stock) {
    if (stock === 0) return '🔴 Sin stock';
    if (stock < 5) return `⚠️ ${stock} unidad${stock === 1 ? '' : 'es'}`;
    if (stock < 10) return `🟡 ${stock} disponibles`;
    return `✅ ${stock} disponibles`;
}

function generarTarjetasOfertas(stockData, ofertas) {
    const tarjetas = [];

    ofertas.filter(o => o.activa).forEach(oferta => {
        const producto = stockData.find(p => p.id === oferta.id);
        if (!producto) return;

        let precioOferta = producto.precio;
        const precioOriginal = producto.precio;

        if (oferta.tipo === 'precio') precioOferta = oferta.valor;
        else if (oferta.tipo === 'porcentaje') precioOferta = producto.precio * (1 - oferta.valor / 100);

        const tarjeta = {
            id: producto.id,
            nombre: producto.nombre,
            precioOriginal: precioOriginal,
            precioOferta: Number(precioOferta.toFixed(2)),
            badge: oferta.tipo === 'porcentaje' ? `-${oferta.valor}%` : `Oferta $${oferta.valor.toFixed(2)}`,
            stockBadge: obtenerBadgeDisponibilidad(producto.stock)
        };

        tarjetas.push(tarjeta);
    });

    return tarjetas;
}

function runTests() {
    const stock = loadStock();

    const ofertas = [
        { id: 'silla-de-ruedas-estandar', tipo: 'porcentaje', valor: 30, activa: true },
        { id: 'andador-plegable-con-ruedas', tipo: 'precio', valor: 100, activa: true },
        { id: 'producto-inexistente', tipo: 'porcentaje', valor: 10, activa: true }
    ];

    const tarjetas = generarTarjetasOfertas(stock, ofertas);

    console.log('Tarjetas generadas:', tarjetas);

    // Expect 2 tarjetas (producto inexistente ignored)
    if (tarjetas.length !== 2) {
        console.error('FALLÓ: cantidad de tarjetas esperada 2, obtenida', tarjetas.length);
        process.exit(1);
    }

    const silla = tarjetas.find(t => t.id === 'silla-de-ruedas-estandar');
    const andador = tarjetas.find(t => t.id === 'andador-plegable-con-ruedas');

    if (!silla) { console.error('FALLÓ: silla no encontrada en tarjetas'); process.exit(1); }
    if (!andador) { console.error('FALLÓ: andador no encontrado en tarjetas'); process.exit(1); }

    // Precio silla: stock.json precio 500 -> 30% off => 350
    if (silla.precioOferta !== 350) {
        console.error('FALLÓ: precio oferta silla esperado 350, obtenido', silla.precioOferta);
        process.exit(1);
    }

    // Precio andador: oferta precio fijo 100
    if (andador.precioOferta !== 100) {
        console.error('FALLÓ: precio oferta andador esperado 100, obtenido', andador.precioOferta);
        process.exit(1);
    }

    // Badges
    if (!silla.badge.includes('%')) { console.error('FALLÓ: badge silla no contiene %', silla.badge); process.exit(1); }
    if (!andador.badge.toLowerCase().includes('oferta')) { console.error('FALLÓ: badge andador no contiene texto Oferta', andador.badge); process.exit(1); }

    console.log('✅ Todas las pruebas pasaron correctamente');
    process.exit(0);
}

runTests();
