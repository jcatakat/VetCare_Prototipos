// ============================================
// LÓGICA DE AGENDA
// ============================================

// Horarios de atención: Lun-Sáb 09:00-18:00
const HORARIOS = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
    '15:00', '15:30', '16:00', '16:30', '17:00', '17:30'
];

// Citas de ejemplo
let citas = [
    {
        id: 1,
        mascota: 'Rocky',
        dueno: 'Juan Pérez',
        rut: '12.345.678-9',
        telefono: '+56 9 1234 5678',
        fecha: '2025-11-20',
        hora: '09:00',
        veterinario: 'Dr. Rodríguez',
        motivo: 'Control general',
        estado: 'confirmada'
    },
    {
        id: 2,
        mascota: 'Luna',
        dueno: 'Ana Silva',
        rut: '15.555.666-7',
        telefono: '+56 9 8765 4321',
        fecha: '2025-11-20',
        hora: '10:30',
        veterinario: 'Dra. López',
        motivo: 'Vacunación',
        estado: 'pendiente'
    },
    {
        id: 3,
        mascota: 'Max',
        dueno: 'Pedro Gómez',
        rut: '18.888.999-0',
        telefono: '+56 9 5555 6666',
        fecha: '2025-11-20',
        hora: '11:00',
        veterinario: 'Dr. Rodríguez',
        motivo: 'Consulta dermatológica',
        estado: 'completada'
    },
    {
        id: 4,
        mascota: 'Thor',
        dueno: 'María González',
        rut: '17.777.888-9',
        telefono: '+56 9 3333 4444',
        fecha: '2025-11-21',
        hora: '14:00',
        veterinario: 'Dr. Rodríguez',
        motivo: 'Control post-operatorio',
        estado: 'confirmada'
    },
    {
        id: 5,
        mascota: 'Mimi',
        dueno: 'Laura Torres',
        rut: '19.222.333-4',
        telefono: '+56 9 7777 8888',
        fecha: '2025-11-22',
        hora: '10:00',
        veterinario: 'Dra. López',
        motivo: 'Primera consulta',
        estado: 'confirmada'
    }
];

let citaActual = null;

document.addEventListener('DOMContentLoaded', function() {
    verificarAutenticacion();
    
    // Inicializar calendario
    generarCalendario();
    
    // Configurar fecha mínima (hoy)
    const hoy = new Date().toISOString().split('T')[0];
    document.getElementById('fechaCita').min = hoy;
    
    // Evento cambio de fecha en modal
    document.getElementById('fechaCita').addEventListener('change', function() {
        cargarHorariosDisponibles();
        validarDiaLaboral(this.value);
    });
    
    // Mostrar ficha seleccionada
    document.getElementById('buscarFicha').addEventListener('input', function() {
        if (this.value) {
            document.getElementById('fichaSeleccionada').classList.remove('hidden');
            document.getElementById('infoFicha').textContent = this.value;
        } else {
            document.getElementById('fichaSeleccionada').classList.add('hidden');
        }
    });
});

/**
 * Genera el calendario semanal
 */
function generarCalendario() {
    const grid = document.getElementById('calendarGrid');
    grid.innerHTML = '';
    
    // Generar slots por hora
    HORARIOS.forEach(hora => {
        // Columna de hora
        const timeSlot = document.createElement('div');
        timeSlot.className = 'time-slot';
        timeSlot.textContent = hora;
        grid.appendChild(timeSlot);
        
        // Columnas para cada día (Lun-Sáb)
        for (let dia = 0; dia < 6; dia++) {
            const dayColumn = document.createElement('div');
            dayColumn.className = 'day-column';
            dayColumn.dataset.dia = dia;
            dayColumn.dataset.hora = hora;
            
            // Buscar citas para este día y hora
            const fechaDia = getFechaByDia(dia);
            const citasDiaHora = citas.filter(c => 
                c.fecha === fechaDia && c.hora === hora
            );
            
            // Renderizar citas
            citasDiaHora.forEach(cita => {
                const appointment = crearElementoCita(cita);
                dayColumn.appendChild(appointment);
            });
            
            // Click para nueva cita
            dayColumn.addEventListener('click', function(e) {
                if (e.target === dayColumn) {
                    abrirModalNuevaCita(fechaDia, hora);
                }
            });
            
            grid.appendChild(dayColumn);
        }
    });
    
    // Marcar domingos como deshabilitados (si aplica)
    // En este caso, solo mostramos Lun-Sáb
}

/**
 * Crea elemento visual de cita
 */
function crearElementoCita(cita) {
    const div = document.createElement('div');
    div.className = `appointment ${cita.estado}`;
    div.innerHTML = `
        <div class="appointment-name">${cita.mascota}</div>
        <div class="appointment-owner">${cita.dueno}</div>
    `;
    
    div.addEventListener('click', function(e) {
        e.stopPropagation();
        mostrarDetalleCita(cita);
    });
    
    return div;
}

/**
 * Obtiene fecha según día de la semana
 */
function getFechaByDia(diaIndex) {
    // Semana base: 20-25 Nov 2025
    const fechas = [
        '2025-11-20', // Lunes
        '2025-11-21', // Martes
        '2025-11-22', // Miércoles
        '2025-11-23', // Jueves
        '2025-11-24', // Viernes
        '2025-11-25'  // Sábado
    ];
    
    return fechas[diaIndex];
}

/**
 * Abre modal de nueva cita con fecha y hora pre-seleccionadas
 */
function abrirModalNuevaCita(fecha, hora) {
    document.getElementById('fechaCita').value = fecha;
    cargarHorariosDisponibles();
    document.getElementById('horaCita').value = hora;
    mostrarModal('modalNuevaCita');
}

/**
 * Carga horarios disponibles según fecha seleccionada
 */
function cargarHorariosDisponibles() {
    const fecha = document.getElementById('fechaCita').value;
    const select = document.getElementById('horaCita');
    
    select.innerHTML = '<option value="">Seleccione hora...</option>';
    
    if (!fecha) return;
    
    HORARIOS.forEach(hora => {
        // Verificar si ya hay cita en este horario
        const ocupado = citas.some(c => c.fecha === fecha && c.hora === hora);
        
        const option = document.createElement('option');
        option.value = hora;
        option.textContent = hora + (ocupado ? ' (Ocupado)' : '');
        option.disabled = ocupado;
        
        select.appendChild(option);
    });
}

/**
 * Valida que la fecha sea día laboral (Lun-Sáb)
 */
function validarDiaLaboral(fecha) {
    const date = new Date(fecha + 'T00:00:00');
    const dia = date.getDay(); // 0=Domingo, 6=Sábado
    
    if (dia === 0) { // Domingo
        alert('No se atiende los domingos. Por favor seleccione otro día.');
        document.getElementById('fechaCita').value = '';
        return false;
    }
    
    return true;
}

/**
 * Agenda una nueva cita
 */
function agendarCita() {
    const ficha = document.getElementById('buscarFicha').value;
    const fecha = document.getElementById('fechaCita').value;
    const hora = document.getElementById('horaCita').value;
    const veterinario = document.getElementById('veterinarioCita').value;
    const motivo = document.getElementById('motivoCita').value;
    
    // Validaciones
    if (!ficha) {
        alert('Debe seleccionar una ficha');
        return;
    }
    
    if (!fecha) {
        alert('Debe seleccionar una fecha');
        return;
    }
    
    if (!validarDiaLaboral(fecha)) {
        return;
    }
    
    if (!hora) {
        alert('Debe seleccionar una hora');
        return;
    }
    
    if (!veterinario) {
        alert('Debe seleccionar un veterinario');
        return;
    }
    
    // Verificar disponibilidad
    const ocupado = citas.some(c => c.fecha === fecha && c.hora === hora);
    if (ocupado) {
        alert('Ya existe una cita en este horario');
        return;
    }
    
    // Crear nueva cita
    const nuevaCita = {
        id: citas.length + 1,
        mascota: ficha.split(' - ')[0],
        dueno: ficha.split(' - ')[1].split(' (')[0],
        rut: ficha.match(/\((.*?)\)/)[1],
        telefono: '+56 9 1234 5678', // En producción vendría de la ficha
        fecha: fecha,
        hora: hora,
        veterinario: document.getElementById('veterinarioCita').options[document.getElementById('veterinarioCita').selectedIndex].text,
        motivo: motivo || 'Sin especificar',
        estado: 'pendiente'
    };
    
    citas.push(nuevaCita);
    
    // Guardar en sessionStorage
    sessionStorage.setItem('citas', JSON.stringify(citas));
    
    // Cerrar modal y actualizar calendario
    ocultarModal('modalNuevaCita');
    generarCalendario();
    
    // Limpiar formulario
    document.getElementById('formNuevaCita').reset();
    document.getElementById('fichaSeleccionada').classList.add('hidden');
    
    mostrarNotificacion('Cita agendada exitosamente', 'success');
}

/**
 * Muestra detalle de una cita
 */
function mostrarDetalleCita(cita) {
    citaActual = cita;
    
    document.getElementById('detalleMascota').textContent = cita.mascota;
    document.getElementById('detalleDueno').textContent = cita.dueno;
    document.getElementById('detalleRut').textContent = cita.rut;
    document.getElementById('detalleTelefono').textContent = cita.telefono;
    document.getElementById('detalleFecha').textContent = formatearFecha(new Date(cita.fecha + 'T00:00:00'));
    document.getElementById('detalleHora').textContent = cita.hora;
    document.getElementById('detalleVeterinario').textContent = cita.veterinario;
    document.getElementById('detalleMotivo').textContent = cita.motivo;
    
    const estadoBadge = document.getElementById('detalleEstado');
    estadoBadge.textContent = cita.estado.charAt(0).toUpperCase() + cita.estado.slice(1);
    estadoBadge.className = 'badge';
    
    switch(cita.estado) {
        case 'confirmada':
            estadoBadge.classList.add('badge-success');
            break;
        case 'pendiente':
            estadoBadge.classList.add('badge-warning');
            break;
        case 'completada':
            estadoBadge.classList.add('badge-info');
            break;
        case 'cancelada':
            estadoBadge.classList.add('badge-danger');
            break;
    }
    
    mostrarModal('modalDetalleCita');
}

/**
 * Muestra modal de edición
 */
function mostrarModalEditar() {
    if (!citaActual) return;
    
    document.getElementById('editarFecha').value = citaActual.fecha;
    document.getElementById('editarHora').value = citaActual.hora;
    
    // Seleccionar veterinario
    const selectVet = document.getElementById('editarVeterinario');
    for (let option of selectVet.options) {
        if (option.text === citaActual.veterinario) {
            option.selected = true;
            break;
        }
    }
    
    document.getElementById('editarMotivo').value = citaActual.motivo;
    
    ocultarModal('modalDetalleCita');
    mostrarModal('modalEditarCita');
}

/**
 * Guarda edición de cita
 */
function guardarEdicion() {
    if (!citaActual) return;
    
    const nuevaFecha = document.getElementById('editarFecha').value;
    const nuevaHora = document.getElementById('editarHora').value;
    
    if (!validarDiaLaboral(nuevaFecha)) {
        return;
    }
    
    // Verificar disponibilidad (excepto la cita actual)
    const ocupado = citas.some(c => 
        c.id !== citaActual.id && 
        c.fecha === nuevaFecha && 
        c.hora === nuevaHora
    );
    
    if (ocupado) {
        alert('Ya existe una cita en este horario');
        return;
    }
    
    // Actualizar cita
    const index = citas.findIndex(c => c.id === citaActual.id);
    citas[index].fecha = nuevaFecha;
    citas[index].hora = nuevaHora;
    citas[index].veterinario = document.getElementById('editarVeterinario').options[document.getElementById('editarVeterinario').selectedIndex].text;
    citas[index].motivo = document.getElementById('editarMotivo').value;
    
    // Guardar en sessionStorage
    sessionStorage.setItem('citas', JSON.stringify(citas));
    
    ocultarModal('modalEditarCita');
    generarCalendario();
    
    mostrarNotificacion('Cita modificada exitosamente', 'success');
}

/**
 * Cancela una cita
 */
function cancelarCita() {
    if (!citaActual) return;
    
    if (!confirm('¿Está seguro que desea cancelar esta cita?')) {
        return;
    }
    
    // Actualizar estado
    const index = citas.findIndex(c => c.id === citaActual.id);
    citas[index].estado = 'cancelada';
    
    // Guardar en sessionStorage
    sessionStorage.setItem('citas', JSON.stringify(citas));
    
    ocultarModal('modalDetalleCita');
    generarCalendario();
    
    mostrarNotificacion('Cita cancelada', 'info');
}

/**
 * Filtra citas según criterios
 */
function filtrarCitas() {
    const veterinario = document.getElementById('filtroVeterinario').value;
    const estado = document.getElementById('filtroEstado').value;
    const busqueda = document.getElementById('buscarCita').value.toLowerCase();
    
    let citasFiltradas = citas;
    
    if (veterinario) {
        citasFiltradas = citasFiltradas.filter(c => 
            c.veterinario.toLowerCase().includes(veterinario.toLowerCase())
        );
    }
    
    if (estado) {
        citasFiltradas = citasFiltradas.filter(c => c.estado === estado);
    }
    
    if (busqueda) {
        citasFiltradas = citasFiltradas.filter(c => 
            c.mascota.toLowerCase().includes(busqueda) ||
            c.dueno.toLowerCase().includes(busqueda)
        );
    }
    
    // Renderizar solo citas filtradas
    renderizarCitasFiltradas(citasFiltradas);
}

/**
 * Renderiza citas filtradas
 */
function renderizarCitasFiltradas(citasFiltradas) {
    const grid = document.getElementById('calendarGrid');
    const dayColumns = grid.querySelectorAll('.day-column');
    
    // Limpiar todas las citas
    dayColumns.forEach(col => {
        col.innerHTML = '';
    });
    
    // Renderizar solo citas filtradas
    HORARIOS.forEach((hora, horaIndex) => {
        for (let dia = 0; dia < 6; dia++) {
            const columnIndex = horaIndex * 7 + dia + 1; // +1 por la columna de hora
            const dayColumn = grid.children[columnIndex];
            
            const fechaDia = getFechaByDia(dia);
            const citasDiaHora = citasFiltradas.filter(c => 
                c.fecha === fechaDia && c.hora === hora
            );
            
            citasDiaHora.forEach(cita => {
                const appointment = crearElementoCita(cita);
                dayColumn.appendChild(appointment);
            });
        }
    });
}

/**
 * Cambia semana del calendario
 */
function cambiarSemana(direccion) {
    // En una implementación real, cambiaría las fechas
    mostrarNotificacion('Funcionalidad de cambio de semana (demo)', 'info');
}

/**
 * Va a la semana actual
 */
function irHoy() {
    mostrarNotificacion('Volviendo a semana actual (demo)', 'info');
    generarCalendario();
}

/**
 * Cambia vista del calendario
 */
function cambiarVista(vista) {
    // Actualizar botones
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    if (vista === 'dia') {
        mostrarNotificacion('Vista de día (no implementada en demo)', 'info');
    } else if (vista === 'mes') {
        mostrarNotificacion('Vista de mes (no implementada en demo)', 'info');
    }
}