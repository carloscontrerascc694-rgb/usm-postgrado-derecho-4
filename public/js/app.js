// ============================================================
// app.js - Lógica del formulario de preinscripción
// Sistema de Preinscripción - Postgrado en Derecho USM
// ============================================================

let programaSeleccionado = null;
let listaProgramas = [];
let filtroTipoActual = 'todos';

// ============================================================
// Inicialización
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    cargarProgramas();

    // Establecer fecha máxima dinámica (mínimo 20 años de edad)
    const fnInput = document.getElementById('fecha_nacimiento');
    if (fnInput) {
        const today = new Date();
        const maxYear = today.getFullYear() - 20;
        const m = String(today.getMonth() + 1).padStart(2, '0');
        const d = String(today.getDate()).padStart(2, '0');
        fnInput.max = `${maxYear}-${m}-${d}`;
    }

    // Actualizar dinámicamente el año máximo de egreso permitido
    const anioInput = document.getElementById('anio_egreso');
    if (anioInput) {
        anioInput.max = String(Math.max(2027, new Date().getFullYear() + 1));
    }

    const form = document.getElementById('formPreinscripcion');
    if (form) {
        form.addEventListener('submit', enviarPreinscripcion);
        form.addEventListener('input', actualizarIndicadorPasos);
        form.addEventListener('change', actualizarIndicadorPasos);
    }

    // Cerrar modales con clic fuera o con tecla ESC
    const modal = document.getElementById('modalExito');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) cerrarModal();
        });
    }

    const modalP = document.getElementById('modalPensum');
    if (modalP) {
        modalP.addEventListener('click', (e) => {
            if (e.target === modalP) cerrarModalPensum();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            cerrarModal();
            cerrarModalPensum();
        }
    });
});

function irASeccion(id) {
    const el = document.getElementById(id);
    if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function actualizarIndicadorPasos() {
    const s1 = document.getElementById('stepIndicator1');
    const s2 = document.getElementById('stepIndicator2');
    const s3 = document.getElementById('stepIndicator3');
    const s4 = document.getElementById('stepIndicator4');
    if (!s1 || !s2 || !s3 || !s4) return;

    const p1Done = Boolean(programaSeleccionado);
    const p2Done = Boolean(
        document.getElementById('cedula')?.value.trim() &&
        document.getElementById('nombres')?.value.trim() &&
        document.getElementById('apellidos')?.value.trim() &&
        document.getElementById('fecha_nacimiento')?.value
    );
    const p3Done = Boolean(
        document.getElementById('email')?.value.trim() &&
        document.getElementById('telefono')?.value.trim()
    );
    const p4Done = Boolean(
        document.getElementById('universidad_egreso')?.value.trim() ||
        document.getElementById('titulo_obtenido')?.value.trim()
    );

    s1.className = `step-item ${p1Done ? 'completed' : 'active'}`;
    s2.className = `step-item ${p2Done ? 'completed' : (p1Done ? 'active' : '')}`;
    s3.className = `step-item ${p3Done ? 'completed' : (p2Done ? 'active' : '')}`;
    s4.className = `step-item ${p4Done ? 'completed' : (p3Done ? 'active' : '')}`;
}

function filtrarProgramasTipo(tipo, btn) {
    filtroTipoActual = tipo;
    document.querySelectorAll('.program-tab').forEach(t => t.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderizarProgramas(listaProgramas);
}

// ============================================================
// Cargar programas desde caché local instantánea + API (Stale-While-Revalidate)
// ============================================================
const PROGRAMAS_CACHE_KEY = 'usm_programas_cache_v1';

async function cargarProgramas() {
    let renderedFromCache = false;
    try {
        const cachedRaw = localStorage.getItem(PROGRAMAS_CACHE_KEY);
        if (cachedRaw) {
            const cachedData = JSON.parse(cachedRaw);
            if (Array.isArray(cachedData) && cachedData.length > 0) {
                listaProgramas = cachedData;
                renderizarProgramas(cachedData);
                renderedFromCache = true;
            }
        }
    } catch (e) {}

    try {
        const response = await fetch('/api/programas');
        const data = await response.json();

        if (data.success && Array.isArray(data.data)) {
            const freshJson = JSON.stringify(data.data);
            const oldJson = JSON.stringify(listaProgramas);
            listaProgramas = data.data;

            try {
                localStorage.setItem(PROGRAMAS_CACHE_KEY, freshJson);
            } catch (e) {}

            if (!renderedFromCache || freshJson !== oldJson) {
                renderizarProgramas(data.data);
            }
        } else if (!renderedFromCache) {
            mostrarAlerta('error', 'No se pudieron cargar los programas disponibles.');
        }
    } catch (error) {
        if (!renderedFromCache) {
            mostrarAlerta('error', 'Error de conexión al cargar los programas. Verifique que el servidor esté activo.');
        }
    }
}

// ============================================================
// Renderizar tarjetas de programas
// ============================================================
function renderizarProgramas(programas) {
    const grid = document.getElementById('programasGrid');
    if (!grid) return;

    const filtrados = filtroTipoActual === 'todos'
        ? programas
        : programas.filter(p => p.tipo === filtroTipoActual);

    if (filtrados.length === 0) {
        grid.innerHTML = `<p class="text-center text-muted" style="grid-column: 1 / -1; padding: 20px;">No hay programas en esta categoría.</p>`;
        return;
    }

    const iconClock = `<svg class="svg-icon svg-icon-sm" style="width:13px;height:13px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
    const iconPin = `<svg class="svg-icon svg-icon-sm" style="width:13px;height:13px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`;
    const iconBook = `<svg class="svg-icon svg-icon-sm" style="width:13px;height:13px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`;

    const html = filtrados.map(p => {
        const tipoClass = (p.tipo || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const isSelected = programaSeleccionado === p.id;
        return `
            <div class="programa-card ${isSelected ? 'selected' : ''}" data-id="${p.id}" onclick="seleccionarPrograma(${p.id}, this)">
                <div class="check-icon">✓</div>
                <div>
                    <span class="tipo-badge ${tipoClass}">${p.tipo}</span>
                    <h4>${p.nombre}</h4>
                    <p>${p.descripcion || ''}</p>
                </div>
                <div>
                    <div class="meta">
                        <span>${iconClock} ${p.duracion}</span>
                        <span>${iconPin} ${p.modalidad}</span>
                    </div>
                    <div class="programa-card-footer">
                        <span class="programa-card-select-hint">${isSelected ? 'Programa seleccionado' : 'Clic para elegir'}</span>
                        <button type="button" class="btn btn-xs btn-outline" onclick="event.stopPropagation(); abrirModalPensum(${p.id})">
                            ${iconBook} Ver Pensum
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    grid.innerHTML = html;
}

// ============================================================
// Modal de Pensum de Estudios
// ============================================================
function abrirModalPensum(id) {
    const prog = listaProgramas.find(p => p.id === id);
    if (!prog) return;

    document.getElementById('pensumModalTipo').textContent = prog.tipo;
    document.getElementById('pensumModalTitulo').textContent = prog.nombre;
    document.getElementById('pensumModalMeta').textContent = `Duración: ${prog.duracion} • Modalidad: ${prog.modalidad}`;

    const container = document.getElementById('pensumModalContenido');

    let pensum = prog.pensum;
    if (typeof pensum === 'string') {
        try { pensum = JSON.parse(pensum); } catch (e) { pensum = null; }
    }

    if (!pensum || !pensum.semestres) {
        container.innerHTML = `
            <p style="color: var(--text-secondary); padding: 20px 0;">El pensum detallado de este programa estará disponible próximamente en secretaría académica.</p>
        `;
    } else {
        let phtml = '';

        if (pensum.titulo || pensum.total_uc) {
            phtml += `
                <div style="background: var(--usm-info-bg); border: 1px solid var(--usm-info-border); padding: 14px 18px; border-radius: 10px; margin-bottom: 22px; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 10px; font-size: 13.5px;">
                    <div><strong>Título a Obtener:</strong> ${pensum.titulo || prog.nombre}</div>
                    <div><strong>Unidades de Crédito Totales:</strong> <span style="color: var(--usm-azul); font-weight: 800;">${pensum.total_uc} UC</span></div>
                </div>
            `;
        }

        pensum.semestres.forEach(sem => {
            phtml += `
                <div style="margin-bottom: 22px;">
                    <h4 style="color: var(--usm-navy); border-bottom: 2px solid var(--usm-dorado); padding-bottom: 6px; margin-bottom: 10px; font-size: 15px; font-weight: 700;">
                        ${sem.nombre}
                    </h4>
                    <div style="overflow-x: auto; border: 1px solid var(--border-color); border-radius: 8px;">
                        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
                            <thead>
                                <tr style="background: var(--bg-subtle); text-align: left; color: var(--text-secondary);">
                                    <th style="padding: 9px 12px; border-bottom: 1px solid var(--border-color);">Código</th>
                                    <th style="padding: 9px 12px; border-bottom: 1px solid var(--border-color);">Asignatura / Materia</th>
                                    <th style="padding: 9px 12px; border-bottom: 1px solid var(--border-color); text-align: center;">U.C.</th>
                                    <th style="padding: 9px 12px; border-bottom: 1px solid var(--border-color); text-align: center;">Horas</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${sem.materias.map(m => `
                                    <tr style="border-bottom: 1px solid var(--border-color);">
                                        <td style="padding: 9px 12px; font-family: monospace; color: var(--usm-azul); font-weight: 700;">${m.codigo}</td>
                                        <td style="padding: 9px 12px; color: var(--text-primary);">${m.nombre}</td>
                                        <td style="padding: 9px 12px; text-align: center; font-weight: 600;">${m.uc}</td>
                                        <td style="padding: 9px 12px; text-align: center; color: var(--text-muted);">${m.horas || '-'}h</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        });

        container.innerHTML = phtml;
    }

    const btnSelect = document.getElementById('btnSeleccionarDesdePensum');
    btnSelect.onclick = () => {
        const card = document.querySelector(`.programa-card[data-id="${id}"]`);
        if (card) {
            seleccionarPrograma(id, card);
        } else {
            programaSeleccionado = id;
            document.getElementById('programa_id').value = id;
            document.getElementById('programaError').style.display = 'none';
            actualizarIndicadorPasos();
        }
        cerrarModalPensum();
        const datosHeader = document.getElementById('cardDatosPersonales') || document.querySelector('.card:nth-of-type(2)');
        if (datosHeader) {
            datosHeader.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    document.getElementById('modalPensum').classList.add('active');
}

function cerrarModalPensum() {
    const modalP = document.getElementById('modalPensum');
    if (modalP) modalP.classList.remove('active');
}

// ============================================================
// Seleccionar programa
// ============================================================
function seleccionarPrograma(id, element) {
    document.querySelectorAll('.programa-card').forEach(card => {
        card.classList.remove('selected');
        const hint = card.querySelector('.programa-card-select-hint');
        if (hint) hint.textContent = 'Clic para elegir';
    });

    element.classList.add('selected');
    const hint = element.querySelector('.programa-card-select-hint');
    if (hint) hint.textContent = 'Programa seleccionado';

    programaSeleccionado = id;
    document.getElementById('programa_id').value = id;
    document.getElementById('programaError').style.display = 'none';
    actualizarIndicadorPasos();
}

// ============================================================
// Enviar formulario de preinscripción
// ============================================================
async function enviarPreinscripcion(e) {
    e.preventDefault();

    if (!validarFormulario()) return;

    document.getElementById('loadingOverlay').classList.add('active');
    document.getElementById('btnSubmit').disabled = true;

    const formData = {
        cedula: document.getElementById('cedula').value.trim(),
        nombres: document.getElementById('nombres').value.trim(),
        apellidos: document.getElementById('apellidos').value.trim(),
        fecha_nacimiento: document.getElementById('fecha_nacimiento').value || null,
        genero: document.getElementById('genero').value || null,
        email: document.getElementById('email').value.trim(),
        telefono: document.getElementById('telefono').value.trim(),
        direccion: document.getElementById('direccion').value.trim() || null,
        ciudad: document.getElementById('ciudad').value.trim() || null,
        estado: document.getElementById('estado_residencia').value || null,
        universidad_egreso: document.getElementById('universidad_egreso').value.trim() || null,
        titulo_obtenido: document.getElementById('titulo_obtenido').value.trim() || null,
        anio_egreso: document.getElementById('anio_egreso').value || null,
        programa_id: programaSeleccionado,
        motivacion: document.getElementById('motivacion').value.trim() || null
    };

    try {
        const response = await fetch('/api/preinscripcion', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (data.success) {
            document.getElementById('codigoSolicitud').textContent = data.data.codigo_solicitud;
            const correoSpan = document.getElementById('correoConfirmado');
            if (correoSpan) correoSpan.textContent = formData.email;
            document.getElementById('linkConsulta').href = data.data.link_consulta;

            const btnCorreo = document.getElementById('linkVerCorreo');
            if (btnCorreo) {
                btnCorreo.href = data.data.preview_correo_url || data.data.link_correo;
            }

            document.getElementById('modalExito').classList.add('active');

            document.getElementById('formPreinscripcion').reset();
            const progInput = document.getElementById('programa_id');
            if (progInput) progInput.value = '';
            programaSeleccionado = null;
            renderizarProgramas(listaProgramas);
            actualizarIndicadorPasos();

            mostrarAlerta('success', `¡Preinscripción exitosa! El correo con los recaudos y enlaces oficiales ha sido enviado a ${formData.email}.`);
        } else {
            mostrarAlerta('error', data.message);
        }
    } catch (error) {
        mostrarAlerta('error', 'Error de conexión. Por favor intente nuevamente.');
    } finally {
        document.getElementById('loadingOverlay').classList.remove('active');
        document.getElementById('btnSubmit').disabled = false;
    }
}

// ============================================================
// Validación del formulario
// ============================================================
function validarFormulario() {
    let valido = true;

    document.querySelectorAll('.form-group').forEach(g => g.classList.remove('has-error'));
    document.querySelectorAll('input, select').forEach(i => i.classList.remove('error'));

    if (!programaSeleccionado) {
        document.getElementById('programaError').style.display = 'block';
        valido = false;
    }

    const camposRequeridos = [
        { id: 'cedula', msg: 'Ingrese su número de cédula.' },
        { id: 'nombres', msg: 'Ingrese sus nombres.' },
        { id: 'apellidos', msg: 'Ingrese sus apellidos.' },
        { id: 'email', msg: 'Ingrese un correo electrónico válido.' },
        { id: 'telefono', msg: 'Ingrese su número de teléfono.' }
    ];

    camposRequeridos.forEach(campo => {
        const input = document.getElementById(campo.id);
        if (!input.value.trim()) {
            input.classList.add('error');
            input.closest('.form-group').classList.add('has-error');
            valido = false;
        }
    });

    const emailInput = document.getElementById('email');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (emailInput.value.trim() && !emailRegex.test(emailInput.value.trim())) {
        emailInput.classList.add('error');
        emailInput.closest('.form-group').classList.add('has-error');
        valido = false;
    }

    const fnInput = document.getElementById('fecha_nacimiento');
    const fnVal = fnInput.value;
    const fnErrorMsg = document.getElementById('fechaNacimientoError');

    if (!fnVal) {
        fnInput.classList.add('error');
        fnInput.closest('.form-group').classList.add('has-error');
        if (fnErrorMsg) fnErrorMsg.textContent = 'Ingrese su fecha de nacimiento.';
        valido = false;
    } else {
        const parts = fnVal.trim().split('-');
        const bYear = parseInt(parts[0], 10);
        const bMonth = parseInt(parts[1], 10);
        const bDay = parseInt(parts[2], 10);

        const now = new Date();
        let age = now.getFullYear() - bYear;
        const currM = now.getMonth() + 1;
        const currD = now.getDate();
        if (currM < bMonth || (currM === bMonth && currD < bDay)) age--;

        if (isNaN(bYear) || isNaN(bMonth) || isNaN(bDay) || bMonth < 1 || bMonth > 12 || bDay < 1 || bDay > 31) {
            fnInput.classList.add('error');
            fnInput.closest('.form-group').classList.add('has-error');
            if (fnErrorMsg) fnErrorMsg.textContent = 'Fecha de nacimiento inválida.';
            valido = false;
        } else if (age < 20) {
            fnInput.classList.add('error');
            fnInput.closest('.form-group').classList.add('has-error');
            if (fnErrorMsg) fnErrorMsg.textContent = `Debe tener al menos 20 años para postularse al postgrado (edad calculada: ${age >= 0 ? age : 0} años).`;
            valido = false;
        } else if (age > 95) {
            fnInput.classList.add('error');
            fnInput.closest('.form-group').classList.add('has-error');
            if (fnErrorMsg) fnErrorMsg.textContent = 'La fecha de nacimiento ingresada no es válida.';
            valido = false;
        }
    }

    if (!valido) {
        mostrarAlerta('error', 'Por favor complete todos los campos obligatorios marcados con (*).');
        const primerError = document.querySelector('.error, #programaError[style*="block"]');
        if (primerError) {
            primerError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    return valido;
}

// ============================================================
// Mostrar alertas
// ============================================================
function mostrarAlerta(tipo, mensaje) {
    const container = document.getElementById('alertContainer');
    const iconos = {
        success: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
        error: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
        warning: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
        info: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
    };

    const alert = document.createElement('div');
    alert.className = `alert alert-${tipo}`;
    alert.innerHTML = `<span style="flex-shrink:0; margin-top:1px;">${iconos[tipo] || ''}</span><span>${mensaje}</span>`;

    container.prepend(alert);

    setTimeout(() => {
        alert.style.opacity = '0';
        alert.style.transition = 'opacity 0.3s ease';
        setTimeout(() => alert.remove(), 300);
    }, 8000);
}

// ============================================================
// Cerrar modal
// ============================================================
function cerrarModal() {
    document.getElementById('modalExito').classList.remove('active');
}
