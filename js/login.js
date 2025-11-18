// ============================================
// LÓGICA DE LOGIN
// ============================================

// Usuarios de prueba (en producción vendrían de una API)
const USUARIOS_PRUEBA = {
    '11.111.111-1': {
        password: 'asistente123',
        rol: 'asistente',
        nombre: 'María López',
        redirect: 'dashboard-asistente.html'
    },
    '22.222.222-2': {
        password: 'veterinario123',
        rol: 'veterinario',
        nombre: 'Dr. Carlos Rodríguez',
        redirect: 'dashboard-veterinario.html'
    }
};

let intentosFallidos = 0;
const MAX_INTENTOS = 3;

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const rutInput = document.getElementById('rut');
    const passwordInput = document.getElementById('password');
    const loginBtn = document.getElementById('loginBtn');
    const errorMessage = document.getElementById('errorMessage');
    
    // Formatear RUT mientras se escribe
    rutInput.addEventListener('input', function(e) {
        const cursorPosition = e.target.selectionStart;
        const valorAnterior = e.target.value;
        e.target.value = formatearRUT(e.target.value);
        
        // Mantener posición del cursor
        if (e.target.value.length !== valorAnterior.length) {
            e.target.setSelectionRange(cursorPosition + 1, cursorPosition + 1);
        }
    });
    
    // Validar RUT al perder foco
    rutInput.addEventListener('blur', function() {
        const rut = this.value;
        
        if (rut && !validarRUT(rut)) {
            mostrarError('rut', 'RUT inválido. Verifique el dígito verificador.');
        } else if (rut) {
            limpiarError('rut');
        }
    });
    
    // Manejar envío del formulario
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Limpiar mensajes de error previos
        errorMessage.classList.remove('active');
        limpiarError('rut');
        limpiarError('password');
        
        const rut = rutInput.value.trim();
        const password = passwordInput.value.trim();
        
        // Validaciones
        if (!rut) {
            mostrarError('rut', 'Ingrese su RUT');
            return;
        }
        
        if (!validarRUT(rut)) {
            mostrarError('rut', 'RUT inválido');
            return;
        }
        
        if (!password) {
            mostrarError('password', 'Ingrese su contraseña');
            return;
        }
        
        // Verificar si la cuenta está bloqueada
        if (intentosFallidos >= MAX_INTENTOS) {
            mostrarErrorGlobal('Cuenta bloqueada por seguridad. Contacte al administrador.');
            return;
        }
        
        // Mostrar estado de carga
        loginBtn.disabled = true;
        loginBtn.innerHTML = 'Iniciando sesión... <span class="spinner"></span>';
        
        // Simular llamada a API (en producción sería una petición real)
        setTimeout(() => {
            const usuario = USUARIOS_PRUEBA[rut];
            
            if (usuario && usuario.password === password) {
                // Login exitoso
                intentosFallidos = 0;
                
                // Guardar sesión
                sessionStorage.setItem('usuario', JSON.stringify({
                    rut: rut,
                    nombre: usuario.nombre,
                    rol: usuario.rol
                }));
                
                // Redirigir según rol
                window.location.href = usuario.redirect;
            } else {
                // Login fallido
                intentosFallidos++;
                
                if (intentosFallidos >= MAX_INTENTOS) {
                    mostrarErrorGlobal('Cuenta bloqueada por seguridad. Contacte al administrador.');
                } else {
                    mostrarErrorGlobal(`Usuario o contraseña incorrectos. Intentos restantes: ${MAX_INTENTOS - intentosFallidos}`);
                }
                
                // Restaurar botón
                loginBtn.disabled = false;
                loginBtn.innerHTML = 'Iniciar Sesión';
                
                // Limpiar contraseña
                passwordInput.value = '';
                passwordInput.focus();
            }
        }, 1500); // Simular delay de red
    });
    
    function mostrarErrorGlobal(mensaje) {
        errorMessage.textContent = mensaje;
        errorMessage.classList.add('active');
    }
});