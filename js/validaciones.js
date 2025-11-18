// ============================================
// VALIDACIONES GENERALES
// ============================================

/**
 * Valida formato de RUT chileno
 * @param {string} rut - RUT a validar
 * @returns {boolean} - True si es válido
 */
function validarRUT(rut) {
    // Eliminar puntos y guión
    rut = rut.replace(/\./g, '').replace(/-/g, '');
    // Separar número y dígito verificador
    const rutLimpio = rut.slice(0, -1);
    const dv = rut.slice(-1).toUpperCase();
    
    // Validar que el RUT tenga al menos 7 dígitos
    if (rutLimpio.length < 7) {
        return false;
    }
    
    // Calcular dígito verificador
    let suma = 0;
    let multiplicador = 2;
    
    for (let i = rutLimpio.length - 1; i >= 0; i--) {
        suma += parseInt(rutLimpio.charAt(i)) * multiplicador;
        multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
    }
    
    const dvEsperado = 11 - (suma % 11);
    let dvCalculado;
    
    if (dvEsperado === 11) {
        dvCalculado = '0';
    } else if (dvEsperado === 10) {
        dvCalculado = 'K';
    } else {
        dvCalculado = dvEsperado.toString();
    }
    
    return dv === dvCalculado;
}

/**
 * Formatea RUT con puntos y guión
 * @param {string} rut - RUT sin formato
 * @returns {string} - RUT formateado
 */
function formatearRUT(rut) {
    // Eliminar todo excepto números y K
    rut = rut.replace(/[^0-9kK]/g, '');
    
    if (rut.length < 2) return rut;
    
    // Separar cuerpo y dígito verificador
    const cuerpo = rut.slice(0, -1);
    const dv = rut.slice(-1).toUpperCase();
    
    // Formatear cuerpo con puntos
    let cuerpoFormateado = '';
    let contador = 0;
    
    for (let i = cuerpo.length - 1; i >= 0; i--) {
        if (contador === 3) {
            cuerpoFormateado = '.' + cuerpoFormateado;
            contador = 0;
        }
        cuerpoFormateado = cuerpo[i] + cuerpoFormateado;
        contador++;
    }
    
    return cuerpoFormateado + '-' + dv;
}

/**
 * Valida formato de email
 * @param {string} email - Email a validar
 * @returns {boolean} - True si es válido
 */
function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

/**
 * Valida teléfono chileno (+56 9 XXXX XXXX)
 * @param {string} telefono - Teléfono a validar
 * @returns {boolean} - True si es válido
 */
function validarTelefono(telefono) {
    // Eliminar espacios y caracteres especiales
    const telefonoLimpio = telefono.replace(/[\s\-\(\)]/g, '');
    
    // Validar formato +56 9 XXXXXXXX (móvil) o +56 2 XXXXXXXX (fijo)
    const regex = /^\+?56[29]\d{8}$/;
    return regex.test(telefonoLimpio);
}

/**
 * Formatea teléfono chileno
 * @param {string} telefono - Teléfono sin formato
 * @returns {string} - Teléfono formateado
 */
function formatearTelefono(telefono) {
    // Eliminar todo excepto números
    const numeros = telefono.replace(/\D/g, '');
    
    if (numeros.length === 0) return '';
    
    // Si comienza con 56, asumir que es formato internacional
    let formato = '';
    if (numeros.startsWith('56')) {
        if (numeros.length <= 2) {
            formato = '+' + numeros;
        } else if (numeros.length <= 3) {
            formato = '+56 ' + numeros.slice(2);
        } else {
            const codigo = numeros.slice(2, 3);
            const numero = numeros.slice(3);
            formato = '+56 ' + codigo + ' ' + numero.slice(0, 4) + (numero.length > 4 ? ' ' + numero.slice(4, 8) : '');
        }
    } else {
        // Asumir que falta el prefijo 56
        if (numeros.length === 1) {
            formato = '+56 ' + numeros;
        } else {
            const codigo = numeros[0];
            const numero = numeros.slice(1);
            formato = '+56 ' + codigo + ' ' + numero.slice(0, 4) + (numero.length > 4 ? ' ' + numero.slice(4, 8) : '');
        }
    }
    
    return formato.trim();
}

/**
 * Valida número de chip (15 dígitos)
 * @param {string} chip - Número de chip
 * @returns {boolean} - True si es válido
 */
function validarChip(chip) {
    const chipLimpio = chip.replace(/\D/g, '');
    return chipLimpio.length === 15;
}

/**
 * Valida edad (entre 0 y 30 años para mascotas)
 * @param {number} edad - Edad a validar
 * @returns {boolean} - True si es válido
 */
function validarEdad(edad) {
    return edad >= 0 && edad <= 30;
}

/**
 * Muestra mensaje de error en un campo
 * @param {string} fieldId - ID del campo
 * @param {string} message - Mensaje de error
 */
function mostrarError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorElement = document.getElementById(fieldId + 'Error');
    
    if (field) {
        field.classList.add('is-invalid');
        field.classList.remove('is-valid');
    }
    
    if (errorElement) {
        errorElement.textContent = message;
    }
}

/**
 * Limpia mensaje de error de un campo
 * @param {string} fieldId - ID del campo
 */
function limpiarError(fieldId) {
    const field = document.getElementById(fieldId);
    const errorElement = document.getElementById(fieldId + 'Error');
    
    if (field) {
        field.classList.remove('is-invalid');
        field.classList.add('is-valid');
    }
    
    if (errorElement) {
        errorElement.textContent = '';
    }
}

/**
 * Valida formulario completo
 * @param {HTMLFormElement} form - Formulario a validar
 * @returns {boolean} - True si es válido
 */
function validarFormulario(form) {
    let valido = true;
    const campos = form.querySelectorAll('[required]');
    
    campos.forEach(campo => {
        if (!campo.value.trim()) {
            mostrarError(campo.id, 'Este campo es obligatorio');
            valido = false;
        }
    });
    
    return valido;
}