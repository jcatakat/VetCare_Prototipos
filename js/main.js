// ============================================
// FUNCIONES GLOBALES
// ============================================

/**
 * Obtiene saludo según hora del día
 * @returns {string} - Saludo apropiado
 */
function obtenerSaludo() {
    const hora = new Date().getHours();
    
    if (hora >= 5 && hora < 12) {
        return 'Buenos días';
    } else if (hora >= 12 && hora < 20) {
        return 'Buenas tardes';
    } else {
        return 'Buenas noches';
    }
}

/**
 * Obtiene fecha actual formateada
 * @returns {string} - Fecha formateada
 */
function obtenerFechaActual() {
    const opciones = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    
    const fecha = new Date().toLocaleDateString('es-CL', opciones);
    return fecha.charAt(0).toUpperCase() + fecha.slice(1);
}

/**
 * Cierra sesión del usuario
 */
function cerrarSesion() {
    if (confirm('¿Está seguro que desea cerrar sesión?')) {
        sessionStorage.removeItem('usuario');
        window.location.href = 'login.html';
    }
    return false;
}

/**
 * Verifica si el usuario está autenticado
 * @returns {Object|null} - Datos del usuario o null
 */
function verificarAutenticacion() {
    const usuarioData = sessionStorage.getItem('usuario');
    
    if (!usuarioData) {
        window.location.href = 'login.html';
        return null;
    }
    
    return JSON.parse(usuarioData);
}

/**
 * Muestra modal
 * @param {string} modalId - ID del modal
 */
function mostrarModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
    }
}

/**
 * Oculta modal
 * @param {string} modalId - ID del modal
 */
function ocultarModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

/**
 * Muestra overlay de carga
 */
function mostrarCarga() {
    let overlay = document.getElementById('loadingOverlay');
    
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'loadingOverlay';
        overlay.className = 'loading-overlay';
        overlay.innerHTML = '<div class="loading-spinner"></div>';
        document.body.appendChild(overlay);
    }
    
    overlay.classList.add('active');
}

/**
 * Oculta overlay de carga
 */
function ocultarCarga() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.classList.remove('active');
    }
}

/**
 * Muestra notificación toast
 * @param {string} mensaje - Mensaje a mostrar
 * @param {string} tipo - Tipo: success, error, warning, info
 */
function mostrarNotificacion(mensaje, tipo = 'info') {
    const toast = document.createElement('div');
    toast.className = `alert alert-${tipo}`;
    toast.style.position = 'fixed';
    toast.style.top = '20px';
    toast.style.right = '20px';
    toast.style.zIndex = '10000';
    toast.style.minWidth = '300px';
    toast.textContent = mensaje;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s ease';
        
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

/**
 * Formatea fecha para mostrar
 * @param {Date|string} fecha - Fecha a formatear
 * @returns {string} - Fecha formateada
 */
function formatearFecha(fecha) {
    if (typeof fecha === 'string') {
        fecha = new Date(fecha);
    }
    
    const dia = String(fecha.getDate()).padStart(2, '0');
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const anio = fecha.getFullYear();
    
    return `${dia}/${mes}/${anio}`;
}

/**
 * Genera número de ficha único
 * @returns {string} - Número de ficha
 */
function generarNumeroFicha() {
    const numero = Math.floor(Math.random() * 99999) + 1;
    return 'FIC-' + String(numero).padStart(5, '0');
}

/**
 * Genera número de cita único
 * @returns {string} - Número de cita
 */
function generarNumeroCita() {
    const numero = Math.floor(Math.random() * 99999) + 1;
    return 'CITA-' + String(numero).padStart(5, '0');
}

// Cerrar modales al hacer click fuera
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal-overlay')) {
        e.target.classList.remove('active');
    }
});