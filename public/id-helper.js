// Helper para normalizar nombres a IDs consistentes
function normalizarAID(nombre) {
    return String(nombre)
        .toLowerCase()
        .replace(/\(.*?\)/g, '') // Remover paréntesis con notas
        .trim()
        // Remover acentos
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        // Remover caracteres especiales
        .replace(/[^a-z0-9\s-]/g, '')
        // Reemplazar espacios con guiones
        .replace(/\s+/g, '-')
        // Compactar guiones
        .replace(/-+/g, '-')
        // Quitar guiones al inicio/fin
        .replace(/^-+|-+$/g, '');
}

// Exponer en window por compatibilidad (ya lo hace al definirla globalmente)
window.normalizarAID = normalizarAID;
