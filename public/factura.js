// ========== LÓGICA DE FACTURA ==========

// Obtener carrito del localStorage
function obtenerCarrito() {
    const carritoJSON = localStorage.getItem('carrito');
    return carritoJSON ? JSON.parse(carritoJSON) : [];
}

// Generar número de factura único
function generarNumeroFactura() {
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    const numero = Math.floor(Math.random() * 10000);
    return `${año}${mes}${dia}-${String(numero).padStart(4, '0')}`;
}

// Formatear fecha actual
function formatearFecha(fecha) {
    const opciones = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        timeZone: 'America/Argentina/Buenos_Aires'
    };
    return fecha.toLocaleDateString('es-ES', opciones);
}

// Formatear hora actual
function formatearHora(fecha) {
    const opciones = { 
        hour: '2-digit', 
        minute: '2-digit',
        timeZone: 'America/Argentina/Buenos_Aires'
    };
    return fecha.toLocaleTimeString('es-ES', opciones);
}

// Inicializar la factura
function inicializarFactura() {
    const carrito = obtenerCarrito();
    const fecha = new Date();

    // Llenar datos de fecha
    document.getElementById('current-date').textContent = formatearFecha(fecha);
    document.getElementById('current-time').textContent = formatearHora(fecha);
    document.getElementById('invoice-number').textContent = generarNumeroFactura();

    // Si hay carrito, llenar la tabla
    if (carrito.length > 0) {
        llenarTabla(carrito);
    } else {
        // Mostrar mensaje si no hay carrito
        const tbody = document.getElementById('items-tbody');
        tbody.innerHTML = '<tr><td colspan="4" class="text-center">No hay productos en el carrito</td></tr>';
    }

    // Agregar event listeners
    agregarEventListeners();
}

// Llenar tabla con productos del carrito
function llenarTabla(carrito) {
    const tbody = document.getElementById('items-tbody');
    tbody.innerHTML = '';

    carrito.forEach(producto => {
        const fila = document.createElement('tr');
        const totalProducto = producto.precio * producto.cantidad;

        fila.innerHTML = `
            <td>${producto.nombre}</td>
            <td class="text-center">${producto.cantidad}</td>
            <td class="text-right">$${producto.precio.toFixed(2)}</td>
            <td class="text-right">$${totalProducto.toFixed(2)}</td>
        `;

        tbody.appendChild(fila);
    });

    // Calcular totales
    calcularTotales(carrito);
}

// Calcular totales
function calcularTotales(carrito) {
    let subtotal = 0;

    carrito.forEach(producto => {
        subtotal += producto.precio * producto.cantidad;
    });

    const iva = subtotal * 0.21;
    const total = subtotal + iva;

    document.getElementById('subtotal').textContent = subtotal.toFixed(2);
    document.getElementById('tax').textContent = iva.toFixed(2);
    document.getElementById('total').textContent = total.toFixed(2);
}

// Agregar event listeners a botones
function agregarEventListeners() {
    // Botón descargar PDF
    const downloadPdfBtn = document.getElementById('download-pdf-btn');
    if (downloadPdfBtn) {
        downloadPdfBtn.addEventListener('click', descargarPDF);
    }

    // Botón imprimir
    const printBtn = document.getElementById('print-btn');
    if (printBtn) {
        printBtn.addEventListener('click', () => {
            window.print();
        });
    }

    // Validar nombre del cliente antes de descargar
    const clientNameInput = document.getElementById('client-name');
    if (clientNameInput) {
        clientNameInput.addEventListener('change', () => {
            if (clientNameInput.value.trim()) {
                // El nombre está completo
            }
        });
    }
}

// Descargar factura como PDF
function descargarPDF() {
    const clientName = document.getElementById('client-name').value.trim();

    if (!clientName) {
        alert('Por favor, ingrese el nombre del cliente antes de descargar.');
        document.getElementById('client-name').focus();
        return;
    }

    // Elementos a incluir en el PDF
    const invoiceBox = document.getElementById('invoice-box');
    const invoiceNumber = document.getElementById('invoice-number').textContent;
    const fecha = new Date().toISOString().split('T')[0];

    // Opciones para html2pdf
    const opciones = {
        margin: [10, 10, 10, 10],
        filename: `Factura_${invoiceNumber}_${fecha}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
    };

    // Generar y descargar PDF
    html2pdf().set(opciones).from(invoiceBox).save();
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    inicializarFactura();
});

// Limpiar carrito después de descargar (opcional)
function limpiarCarrito() {
    localStorage.removeItem('carrito');
    alert('Carrito vacío. Redirigiendo a productos...');
    setTimeout(() => {
        window.location.href = 'productos.html';
    }, 1500);
}
