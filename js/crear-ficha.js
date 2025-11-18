// ============================================
// LÓGICA DE CREACIÓN DE FICHA
// ============================================

let pasoActual = 1;
let datosFormulario = {};

document.addEventListener('DOMContentLoaded', function() {
    verificarAutenticacion();
    
    // Formatear RUT en tiempo real
    document.getElementById('rutDueno').addEventListener('input', function(e) {
        e.target.value = formatearRUT(e.target.value);
    });
    
    // Validar RUT al perder foco
    document.getElementById('rutDueno').addEventListener('blur', function() {
        const rut = this.value;
        if (rut && !validarRUT(rut)) {
            mostrarError('rutDueno', 'RUT inválido. Verifique el dígito verificador.');
        } else if (rut) {
            limpiarError('rutDueno');
        }
    });
    
    // Formatear teléfonos
    document.getElementById('telefono1').addEventListener('input', function(e) {
        e.target.value = formatearTelefono(e.target.value);
    });
    
    document.getElementById('telefono2').addEventListener('input', function(e) {
        e.target.value = formatearTelefono(e.target.value);
    });
    
    // Validar email
    document.getElementById('emailDueno').addEventListener('blur', function() {
        const email = this.value;
        if (email && !validarEmail(email)) {
            mostrarError('emailDueno', 'Email inválido. Use formato: usuario@dominio.com');
        } else if (email) {
            limpiarError('emailDueno');
        }
    });
    
    // Validar chip (solo números)
    document.getElementById('chipMascota').addEventListener('input', function(e) {
        e.target.value = e.target.value.replace(/\D/g, '');
    });
    
    document.getElementById('chipMascota').addEventListener('blur', function() {
        const chip = this.value;
        if (chip && !validarChip(chip)) {
            mostrarError('chipMascota', 'El chip debe tener exactamente 15 dígitos.');
        } else if (chip) {
            limpiarError('chipMascota');
        }
    });
    
    // Validar edad
    document.getElementById('edadMascota').addEventListener('blur', function() {
        const edad = parseInt(this.value);
        if (this.value && !validarEdad(edad)) {
            mostrarError('edadMascota', 'La edad debe estar entre 0 y 30 años.');
        } else if (this.value) {
            limpiarError('edadMascota');
        }
    });
    
    // Manejar envío del formulario
    document.getElementById('fichaForm').addEventListener('submit', function(e) {
        e.preventDefault();
        crearFicha();
    });
});

/**
 * Avanza al siguiente paso del wizard
 */
function siguientePaso(pasoActualNum) {
    if (!validarPaso(pasoActualNum)) {
        return;
    }
    
    // Guardar datos del paso actual
    guardarDatosPaso(pasoActualNum);
    
    // Ocultar paso actual
    document.getElementById(`paso${pasoActualNum}`).classList.add('hidden');
    
    // Mostrar siguiente paso
    const siguientePaso = pasoActualNum + 1;
    document.getElementById(`paso${siguientePaso}`).classList.remove('hidden');
    
    // Actualizar stepper
    actualizarStepper(pasoActualNum, siguientePaso);
    
    // Si es el paso de confirmación, mostrar resumen
    if (siguientePaso === 3) {
        mostrarResumen();
    }
    
    // Scroll al inicio
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    pasoActual = siguientePaso;
}

/**
 * Retrocede al paso anterior
 */
function anteriorPaso(pasoActualNum) {
    // Ocultar paso actual
    document.getElementById(`paso${pasoActualNum}`).classList.add('hidden');
    
    // Mostrar paso anterior
    const anteriorPaso = pasoActualNum - 1;
    document.getElementById(`paso${anteriorPaso}`).classList.remove('hidden');
    
    // Actualizar stepper
    actualizarStepper(pasoActualNum, anteriorPaso);
    
    // Scroll al inicio
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    pasoActual = anteriorPaso;
}

/**
 * Valida los campos del paso actual
 */
function validarPaso(paso) {
    let valido = true;
    
    if (paso === 1) {
        // Validar datos del dueño
        const rut = document.getElementById('rutDueno').value;
        const nombres = document.getElementById('nombresDueno').value;
        const apellidos = document.getElementById('apellidosDueno').value;
        const email = document.getElementById('emailDueno').value;
        const telefono1 = document.getElementById('telefono1').value;
        
        if (!rut) {
            mostrarError('rutDueno', 'El RUT es obligatorio');
            valido = false;
        } else if (!validarRUT(rut)) {
            mostrarError('rutDueno', 'RUT inválido');
            valido = false;
        } else {
            limpiarError('rutDueno');
        }
        
        if (!nombres) {
            mostrarError('nombresDueno', 'Los nombres son obligatorios');
            valido = false;
        } else {
            limpiarError('nombresDueno');
        }
        
        if (!apellidos) {
            mostrarError('apellidosDueno', 'Los apellidos son obligatorios');
            valido = false;
        } else {
            limpiarError('apellidosDueno');
        }
        
        if (!email) {
            mostrarError('emailDueno', 'El email es obligatorio');
            valido = false;
        } else if (!validarEmail(email)) {
            mostrarError('emailDueno', 'Email inválido');
            valido = false;
        } else {
            limpiarError('emailDueno');
        }
        
        if (!telefono1) {
            mostrarError('telefono1', 'El teléfono 1 es obligatorio');
            valido = false;
        } else if (!validarTelefono(telefono1)) {
            mostrarError('telefono1', 'Teléfono inválido');
            valido = false;
        } else {
            limpiarError('telefono1');
        }
        
    } else if (paso === 2) {
        // Validar datos de la mascota
        const nombre = document.getElementById('nombreMascota').value;
        const sexo = document.getElementById('sexoMascota').value;
        const edad = document.getElementById('edadMascota').value;
        const raza = document.getElementById('razaMascota').value;
        const chip = document.getElementById('chipMascota').value;
        
        if (!nombre) {
            mostrarError('nombreMascota', 'El nombre es obligatorio');
            valido = false;
        } else {
            limpiarError('nombreMascota');
        }
        
        if (!sexo) {
            mostrarError('sexoMascota', 'El sexo es obligatorio');
            valido = false;
        } else {
            limpiarError('sexoMascota');
        }
        
        if (!edad) {
            mostrarError('edadMascota', 'La edad es obligatoria');
            valido = false;
        } else if (!validarEdad(parseInt(edad))) {
            mostrarError('edadMascota', 'Edad inválida (0-30 años)');
            valido = false;
        } else {
            limpiarError('edadMascota');
        }
        
        if (!raza) {
            mostrarError('razaMascota', 'La raza es obligatoria');
            valido = false;
        } else {
            limpiarError('razaMascota');
        }
        
        if (!chip) {
            mostrarError('chipMascota', 'El número de chip es obligatorio');
            valido = false;
        } else if (!validarChip(chip)) {
            mostrarError('chipMascota', 'El chip debe tener 15 dígitos');
            valido = false;
        } else {
            limpiarError('chipMascota');
        }
    }
    
    return valido;
}

/**
 * Guarda los datos del paso actual en el objeto global
 */
function guardarDatosPaso(paso) {
    if (paso === 1) {
        datosFormulario.dueno = {
            rut: document.getElementById('rutDueno').value,
            nombres: document.getElementById('nombresDueno').value,
            apellidos: document.getElementById('apellidosDueno').value,
            email: document.getElementById('emailDueno').value,
            telefono1: document.getElementById('telefono1').value,
            telefono2: document.getElementById('telefono2').value
        };
    } else if (paso === 2) {
        datosFormulario.mascota = {
            nombre: document.getElementById('nombreMascota').value,
            sexo: document.getElementById('sexoMascota').value,
            edad: document.getElementById('edadMascota').value,
            raza: document.getElementById('razaMascota').value,
            chip: document.getElementById('chipMascota').value
        };
    }
}

/**
 * Actualiza el estado visual del stepper
 */
function actualizarStepper(pasoAnterior, pasoNuevo) {
    // Marcar paso anterior como completado
    const stepAnterior = document.querySelector(`.step[data-step="${pasoAnterior}"]`);
    stepAnterior.classList.remove('active');
    stepAnterior.classList.add('completed');
    
    // Activar nuevo paso
    const stepNuevo = document.querySelector(`.step[data-step="${pasoNuevo}"]`);
    stepNuevo.classList.add('active');
    
    // Si retrocedemos, quitar 'completed' del paso nuevo
    if (pasoNuevo < pasoAnterior) {
        stepNuevo.classList.remove('completed');
        
        // Quitar 'completed' de pasos posteriores
        for (let i = pasoNuevo + 1; i <= 3; i++) {
            const step = document.querySelector(`.step[data-step="${i}"]`);
            step.classList.remove('completed');
            step.classList.remove('active');
        }
    }
}

/**
 * Muestra el resumen de datos en el paso 3
 */
function mostrarResumen() {
    const dueno = datosFormulario.dueno;
    const mascota = datosFormulario.mascota;
    
    // Datos del dueño
    document.getElementById('confirmRut').textContent = dueno.rut;
    document.getElementById('confirmNombre').textContent = `${dueno.nombres} ${dueno.apellidos}`;
    document.getElementById('confirmEmail').textContent = dueno.email;
    document.getElementById('confirmTelefono1').textContent = dueno.telefono1;
    document.getElementById('confirmTelefono2').textContent = dueno.telefono2 || 'No proporcionado';
    
    // Datos de la mascota
    document.getElementById('confirmNombreMascota').textContent = mascota.nombre;
    document.getElementById('confirmSexo').textContent = mascota.sexo;
    document.getElementById('confirmEdad').textContent = mascota.edad;
    document.getElementById('confirmRaza').textContent = mascota.raza;
    document.getElementById('confirmChip').textContent = mascota.chip;
}

/**
 * Crea la ficha clínica
 */
function crearFicha() {
    const btnCrear = document.getElementById('btnCrearFicha');
    btnCrear.disabled = true;
    btnCrear.innerHTML = 'Creando ficha... <span class="spinner"></span>';
    
    // Simular llamada a API
    setTimeout(() => {
        const numeroFicha = generarNumeroFicha();
        
        // Guardar ficha en sessionStorage (en producción sería en base de datos)
        const fichas = JSON.parse(sessionStorage.getItem('fichas') || '[]');
        fichas.push({
            numero: numeroFicha,
            dueno: datosFormulario.dueno,
            mascota: datosFormulario.mascota,
            fechaCreacion: new Date().toISOString(),
            atenciones: []
        });
        sessionStorage.setItem('fichas', JSON.stringify(fichas));
        
        // Mostrar modal de éxito
        document.getElementById('numeroFichaCreada').textContent = numeroFicha;
        document.getElementById('resumenMascota').textContent = `${datosFormulario.mascota.nombre} - ${datosFormulario.mascota.raza}`;
        document.getElementById('resumenDueno').textContent = `${datosFormulario.dueno.nombres} ${datosFormulario.dueno.apellidos}`;
        
        mostrarModal('modalExito');
        
        btnCrear.disabled = false;
        btnCrear.innerHTML = 'Crear Ficha';
    }, 2000);
}