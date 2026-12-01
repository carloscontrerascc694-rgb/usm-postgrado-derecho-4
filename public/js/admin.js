// ============================================================
// admin.js - Lógica del panel de administración privado
// Sistema de Preinscripción - Postgrado en Derecho USM
// ============================================================

/**
 * Muestra notificación tipo Toast moderna sin bloquear la pantalla
 */
function mostrarToast(tipo, mensaje) {
    const container = document.getElementById('toastContainer');
    if (!container) {
        alert(mensaje);
        return;
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${tipo}`;
    toast.textContent = mensaje;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(20px)';
        toast.style.transition = 'all 0.25s ease';
        setTimeout(() => toast.remove(), 260);
    }, 4000);
}

/**
 * Cliente HTTP para peticiones administrativas autenticadas
 */
async function adminFetch(url, options = {}) {
    const response = await fetch(url, options);
    if (response.status === 401) {
        alert('Su sesión de administrador ha expirado o no es válida. Inicie sesión nuevamente.');
        window.location.href = '/login.html';
        throw new Error('No autorizado');
    }
    return response;
}

/**
 * Verificar sesión al cargar
 */
async function verificarAutenticacion() {
    try {
        const response = await fetch('/api/admin/verificar-sesion');
        if (response.status === 401) {
            window.location.href = '/login.html';
            return false;
        }
        const data = await response.json();
        if (!data.autenticado) {
            window.location.href = '/login.html';
            return false;
        }
        const label = document.getElementById('adminUserLabel');
        if (label && data.usuario) {
            label.textContent = data.usuario;
        }
        return true;
    } catch (e) {
        window.location.href = '/login.html';
        return false;
    }
}

/**
 * Cerrar sesión del administrador
 */
async function cerrarSesion() {
    if (!confirm('¿Desea cerrar su sesión de administrador?')) {
        return;
    }
    try {
        await fetch('/api/admin/logout', { method: 'POST' });
    } catch (e) {}
    window.location.href = '/login.html';
}

// ============================================================
// Inicialización
// ============================================================
document.addEventListener('DOMContentLoaded', async () => {
    const ok = await verificarAutenticacion();
    if (!ok) return;

    cargarEstadisticas();
    cargarProgramasFiltro();
    cargarPreinscripciones();
    verificarEstadoGmail();
    cargarInfoRed();

    let debounce;
    const filtBusqueda = document.getElementById('filtBusqueda');
    if (filtBusqueda) {
        filtBusqueda.addEventListener('input', () => {
            clearTimeout(debounce);
            debounce = setTimeout(cargarPreinscripciones, 400);
        });
    }

    const filtEstado = document.getElementById('filtEstado');
    if (filtEstado) filtEstado.addEventListener('change', cargarPreinscripciones);

    const filtPrograma = document.getElementById('filtPrograma');
    if (filtPrograma) filtPrograma.addEventListener('change', cargarPreinscripciones);

    const modalDetalle = document.getElementById('modalDetalleAspirante');
    if (modalDetalle) {
        modalDetalle.addEventListener('click', (e) => {
            if (e.target === modalDetalle) cerrarModalDetalle();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') cerrarModalDetalle();
    });
});

// ============================================================
// Cargar estadísticas y gráfica por programa
// ============================================================
async function cargarEstadisticas() {
    try {
        const response = await adminFetch('/api/admin/estadisticas');
        const data = await response.json();

        if (data.success) {
            const stats = data.data;
            document.getElementById('statTotal').textContent = stats.total;

            const porEstado = {};
            stats.porEstado.forEach(e => porEstado[e.estado_solicitud] = e.total);

            document.getElementById('statPendientes').textContent = (porEstado.pendiente || 0) + (porEstado.revisada || 0);
            document.getElementById('statAceptadas').textContent = porEstado.aceptada || 0;
            document.getElementById('statRechazadas').textContent = porEstado.rechazada || 0;

            renderizarDemandaProgramas(stats.porPrograma || [], stats.total || 0);
        }
    } catch (error) {
        console.error('Error cargando estadísticas:', error);
    }
}

function renderizarDemandaProgramas(porPrograma, totalGeneral) {
    const container = document.getElementById('demandaProgramasContainer');
    if (!container) return;

    if (!Array.isArray(porPrograma) || porPrograma.length === 0) {
        container.innerHTML = `<p class="text-muted text-center" style="padding: 14px 0; margin: 0;">Aún no hay preinscripciones registradas para graficar.</p>`;
        return;
    }

    const maxVal = Math.max(...porPrograma.map(item => item.total), 1);

    container.innerHTML = `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 14px 24px;">
            ${porPrograma.map(item => {
                const pctWidth = Math.max(8, Math.round((item.total / maxVal) * 100));
                const pctTotal = totalGeneral > 0 ? Math.round((item.total / totalGeneral) * 100) : 0;
                const tipoLower = (item.tipo || '').toLowerCase();
                const barColor = tipoLower.includes('doctor')
                    ? '#c9a84c'
                    : (tipoLower.includes('maestr') ? '#6d28d9' : '#1e328a');

                return `
                    <div>
                        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 5px;">
                            <span style="font-size: 13px; font-weight: 600; color: var(--text-primary);">
                                ${escapeHtml(item.nombre)}
                            </span>
                            <span style="font-size: 12.5px; font-weight: 700; color: var(--usm-navy); white-space: nowrap;">
                                ${item.total} <span style="color: var(--text-muted); font-weight: 500;">(${pctTotal}%)</span>
                            </span>
                        </div>
                        <div style="height: 10px; background: var(--bg-hover); border-radius: 999px; overflow: hidden; border: 1px solid var(--border-color);">
                            <div style="height: 100%; width: ${pctWidth}%; background: ${barColor}; border-radius: 999px; transition: width 0.4s ease;"></div>
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

// ============================================================
// Cargar programas en el filtro
// ============================================================
async function cargarProgramasFiltro() {
    try {
        const response = await fetch('/api/programas');
        const data = await response.json();

        if (data.success) {
            const select = document.getElementById('filtPrograma');
            if (select) {
                select.innerHTML = '<option value="">Todos los programas</option>';
                data.data.forEach(p => {
                    const option = document.createElement('option');
                    option.value = p.id;
                    option.textContent = p.nombre;
                    select.appendChild(option);
                });
            }
        }
    } catch (error) {
        console.error('Error cargando programas:', error);
    }
}

// ============================================================
// Cargar preinscripciones
// ============================================================
async function cargarPreinscripciones() {
    const params = new URLSearchParams();
    const filtBusqueda = document.getElementById('filtBusqueda');
    const filtEstado = document.getElementById('filtEstado');
    const filtPrograma = document.getElementById('filtPrograma');

    const busqueda = filtBusqueda ? filtBusqueda.value.trim() : '';
    const estado = filtEstado ? filtEstado.value : '';
    const programa = filtPrograma ? filtPrograma.value : '';

    if (busqueda) params.set('busqueda', busqueda);
    if (estado) params.set('estado', estado);
    if (programa) params.set('programa_id', programa);

    try {
        const response = await adminFetch(`/api/admin/preinscripciones?${params.toString()}`);
        const data = await response.json();

        if (data.success) {
            renderizarTabla(data.data);
        }
    } catch (error) {
        console.error('Error cargando preinscripciones:', error);
    }
}

// ============================================================
// Helpers seguros
// ============================================================
function escapeHtml(text) {
    if (text === null || text === undefined) return '';
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function formatearFecha(fechaStr) {
    if (!fechaStr) return 'N/A';
    try {
        const d = new Date(String(fechaStr).replace(' ', 'T'));
        if (isNaN(d.getTime())) return String(fechaStr);
        return d.toLocaleDateString('es-VE', {
            day: '2-digit', month: '2-digit', year: 'numeric'
        });
    } catch (e) {
        return String(fechaStr);
    }
}

let listaPreinscripciones = [];

// ============================================================
// Renderizar tabla con Aprobación Rápida
// ============================================================
function renderizarTabla(preinscripciones) {
    listaPreinscripciones = Array.isArray(preinscripciones) ? preinscripciones : [];
    const tbody = document.getElementById('tablaBody');

    if (!Array.isArray(preinscripciones) || preinscripciones.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-muted" style="padding: 36px;">
                    No se encontraron preinscripciones registradas con los filtros actuales.
                </td>
            </tr>
        `;
        return;
    }

    const estadoTextos = {
        pendiente: 'Pendiente',
        revisada: 'Revisada',
        aceptada: 'Aceptada',
        rechazada: 'Rechazada'
    };

    tbody.innerHTML = preinscripciones.map(p => {
        const estadoKey = escapeHtml(p.estado_solicitud || 'pendiente');
        const estadoLabel = estadoTextos[p.estado_solicitud] || 'Pendiente';
        const fecha = formatearFecha(p.fecha_registro);
        const nombreCompleto = `${escapeHtml(p.nombres)} ${escapeHtml(p.apellidos)}`;
        const esAceptada = p.estado_solicitud === 'aceptada';
        const esRechazada = p.estado_solicitud === 'rechazada';
        const cod = escapeHtml(p.codigo_solicitud);

        return `
            <tr>
                <td><code style="font-size: 12px; color: var(--usm-azul); background: var(--usm-info-bg); padding: 3px 7px; border-radius: 5px; font-weight: 700;">${cod}</code></td>
                <td><strong style="color: var(--text-primary);">${nombreCompleto}</strong></td>
                <td style="font-variant-numeric: tabular-nums;">${escapeHtml(p.cedula)}</td>
                <td><a href="mailto:${encodeURIComponent(p.email)}" style="color: var(--usm-info); text-decoration: none; font-weight: 500;">${escapeHtml(p.email)}</a></td>
                <td style="font-size: 12.5px; color: var(--text-secondary); max-width: 220px;">${escapeHtml(p.programa_nombre)}</td>
                <td style="white-space: nowrap; color: var(--text-muted); font-size: 12.5px;">${fecha}</td>
                <td>
                    <span class="status-badge ${estadoKey}" style="font-size: 11px; padding: 4px 10px;">
                        ${estadoLabel}
                    </span>
                </td>
                <td style="white-space: nowrap;">
                    <div class="table-actions-group">
                        ${!esAceptada ? `
                            <button type="button" onclick="accionAceptar('${cod}')"
                                    class="btn btn-xs btn-success"
                                    title="Aceptar y aprobar esta solicitud">
                                Aceptar
                            </button>
                        ` : ''}

                        ${!esRechazada ? `
                            <button type="button" onclick="accionRechazar('${cod}')"
                                    class="btn btn-xs btn-danger"
                                    title="Rechazar esta solicitud">
                                Rechazar
                            </button>
                        ` : ''}

                        <select onchange="cambiarEstado('${cod}', this.value, this)"
                                style="padding: 4px 7px; font-size: 11.5px; border: 1.5px solid var(--border-strong); border-radius: 6px; background: #fff; color: var(--text-primary);">
                            <option value="">Estado...</option>
                            <option value="pendiente" ${p.estado_solicitud === 'pendiente' ? 'disabled' : ''}>Pendiente</option>
                            <option value="revisada" ${p.estado_solicitud === 'revisada' ? 'disabled' : ''}>Revisada</option>
                            <option value="aceptada" ${p.estado_solicitud === 'aceptada' ? 'disabled' : ''}>Aceptar</option>
                            <option value="rechazada" ${p.estado_solicitud === 'rechazada' ? 'disabled' : ''}>Rechazar</option>
                        </select>

                        <button type="button" onclick="accionDetalle('${cod}')"
                                class="btn btn-xs btn-outline" title="Ver ficha completa del aspirante">
                            Ficha
                        </button>

                        <button type="button" onclick="accionReenviar('${cod}', this)"
                                class="btn btn-xs btn-primary"
                                title="Reenviar requisitos directamente al Gmail del aspirante">
                            Reenviar
                        </button>

                        <a href="/api/preinscripcion/${encodeURIComponent(p.codigo_solicitud)}/correo" target="_blank"
                           class="btn btn-xs btn-outline" title="Ver correo y requisitos">
                            Ver
                        </a>

                        <button type="button" onclick="accionEliminar('${cod}')"
                                class="btn btn-xs btn-outline"
                                style="color: var(--usm-rojo); border-color: var(--usm-rojo-border);"
                                title="Eliminar esta preinscripción (ej. prueba)">
                            Eliminar
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function accionAceptar(codigo) {
    const p = listaPreinscripciones.find(item => item.codigo_solicitud === codigo);
    const nombre = p ? `${p.nombres} ${p.apellidos}` : codigo;
    aceptarSolicitud(codigo, nombre);
}

function accionRechazar(codigo) {
    const p = listaPreinscripciones.find(item => item.codigo_solicitud === codigo);
    const nombre = p ? `${p.nombres} ${p.apellidos}` : codigo;
    rechazarSolicitud(codigo, nombre);
}

function accionReenviar(codigo, btn) {
    const p = listaPreinscripciones.find(item => item.codigo_solicitud === codigo);
    const email = p ? p.email : '';
    reenviarCorreoAspirante(codigo, email, btn);
}

function accionDetalle(codigo) {
    const p = listaPreinscripciones.find(item => item.codigo_solicitud === codigo);
    if (!p) return;

    document.getElementById('detalleModalNombre').textContent = `${p.nombres || ''} ${p.apellidos || ''}`.trim();
    document.getElementById('detalleModalMeta').textContent = `${p.codigo_solicitud} • ${p.programa_nombre || ''}`;
    document.getElementById('detalleModalVerCorreo').href = `/api/preinscripcion/${encodeURIComponent(p.codigo_solicitud)}/correo`;

    const campos = [
        ['Código Oficial', p.codigo_solicitud],
        ['Estado', (p.estado_solicitud || 'pendiente').toUpperCase()],
        ['Programa', p.programa_nombre || 'No especificado'],
        ['Cédula de Identidad', p.cedula || 'N/A'],
        ['Fecha de Nacimiento', p.fecha_nacimiento || 'No indicada'],
        ['Género', p.genero || 'No indicado'],
        ['Correo Electrónico', p.email || 'N/A'],
        ['Teléfono', p.telefono || 'N/A'],
        ['Dirección', p.direccion || 'No indicada'],
        ['Ciudad / Estado', [p.ciudad, p.estado].filter(Boolean).join(', ') || 'No indicado'],
        ['Universidad de Egreso', p.universidad_egreso || 'No indicada'],
        ['Título Obtenido', p.titulo_obtenido || 'No indicado'],
        ['Año de Egreso', p.anio_egreso || 'No indicado'],
        ['Fecha de Registro', formatearFecha(p.fecha_registro)],
        ['Motivación', p.motivacion || 'Sin observaciones']
    ];

    document.getElementById('detalleModalBody').innerHTML = `
        <div class="info-list" style="margin: 0;">
            ${campos.map(([label, val]) => `
                <div class="info-item">
                    <span class="label">${escapeHtml(label)}</span>
                    <span class="value" style="max-width: 62%; word-break: break-word;">${escapeHtml(val)}</span>
                </div>
            `).join('')}
        </div>
    `;

    document.getElementById('modalDetalleAspirante').classList.add('active');
}

function cerrarModalDetalle() {
    const modal = document.getElementById('modalDetalleAspirante');
    if (modal) modal.classList.remove('active');
}

async function accionEliminar(codigo) {
    const p = listaPreinscripciones.find(item => item.codigo_solicitud === codigo);
    const nombre = p ? `${p.nombres} ${p.apellidos}` : codigo;
    if (!confirm(`¿Está seguro de ELIMINAR permanentemente la preinscripción de ${nombre}?\n\nCódigo: ${codigo}\n\nEsta acción no se puede deshacer.`)) {
        return;
    }

    try {
        const response = await adminFetch(`/api/admin/preinscripcion/${encodeURIComponent(codigo)}`, {
            method: 'DELETE'
        });
        const data = await response.json();
        if (data.success) {
            mostrarToast('success', `Preinscripción ${codigo} eliminada.`);
            cargarPreinscripciones();
            cargarEstadisticas();
        } else {
            mostrarToast('error', data.message || 'No se pudo eliminar.');
        }
    } catch (error) {
        console.error('Error eliminando preinscripción:', error);
        mostrarToast('error', 'Error de comunicación al eliminar.');
    }
}

function exportarCsv() {
    if (!Array.isArray(listaPreinscripciones) || listaPreinscripciones.length === 0) {
        mostrarToast('error', 'No hay registros en pantalla para exportar.');
        return;
    }

    const headers = [
        'Codigo', 'Estado', 'Cedula', 'Nombres', 'Apellidos', 'Fecha Nacimiento',
        'Genero', 'Correo', 'Telefono', 'Direccion', 'Ciudad', 'Estado Residencia',
        'Universidad Egreso', 'Titulo Obtenido', 'Anio Egreso', 'Programa', 'Motivacion', 'Fecha Registro'
    ];

    const csvEscape = (val) => {
        const str = val === null || val === undefined ? '' : String(val);
        return `"${str.replace(/"/g, '""')}"`;
    };

    const rows = listaPreinscripciones.map(p => [
        p.codigo_solicitud,
        p.estado_solicitud,
        p.cedula,
        p.nombres,
        p.apellidos,
        p.fecha_nacimiento,
        p.genero,
        p.email,
        p.telefono,
        p.direccion,
        p.ciudad,
        p.estado,
        p.universidad_egreso,
        p.titulo_obtenido,
        p.anio_egreso,
        p.programa_nombre,
        p.motivacion,
        p.fecha_registro
    ].map(csvEscape).join(';'));

    const csvContent = '\uFEFF' + [headers.map(csvEscape).join(';'), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const hoy = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `preinscripciones_usm_${hoy}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    mostrarToast('success', `Exportados ${listaPreinscripciones.length} registros a Excel (.csv).`);
}

// ============================================================
// Aceptar / Rechazar Solicitudes
// ============================================================
async function aceptarSolicitud(codigo, nombre) {
    if (!confirm(`¿Confirma que desea ACEPTAR y aprobar la solicitud de preinscripción de ${nombre}?\n\nCódigo: ${codigo}`)) {
        return;
    }

    try {
        const response = await adminFetch(`/api/admin/preinscripcion/${encodeURIComponent(codigo)}/estado`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estado: 'aceptada' })
        });

        const data = await response.json();

        if (data.success) {
            mostrarToast('success', `Solicitud de ${nombre} aceptada exitosamente.`);
            cargarPreinscripciones();
            cargarEstadisticas();
        } else {
            mostrarToast('error', 'Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error al aceptar solicitud:', error);
    }
}

async function rechazarSolicitud(codigo, nombre) {
    if (!confirm(`¿Confirma que desea RECHAZAR la preinscripción de ${nombre}?\n\nCódigo: ${codigo}`)) {
        return;
    }

    try {
        const response = await adminFetch(`/api/admin/preinscripcion/${encodeURIComponent(codigo)}/estado`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estado: 'rechazada' })
        });

        const data = await response.json();

        if (data.success) {
            mostrarToast('success', `Solicitud de ${nombre} marcada como rechazada.`);
            cargarPreinscripciones();
            cargarEstadisticas();
        } else {
            mostrarToast('error', 'Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error al rechazar solicitud:', error);
    }
}

// ============================================================
// Cambiar estado manual
// ============================================================
async function cambiarEstado(codigo, nuevoEstado, selectEl) {
    if (!nuevoEstado) return;

    const confirmMsg = nuevoEstado === 'aceptada'
        ? '¿Confirma que desea ACEPTAR esta preinscripción?'
        : nuevoEstado === 'rechazada'
            ? '¿Confirma que desea RECHAZAR esta preinscripción?'
            : `¿Cambiar el estado a "${nuevoEstado}"?`;

    if (!confirm(confirmMsg)) {
        if (selectEl) selectEl.value = '';
        return;
    }

    try {
        const response = await adminFetch(`/api/admin/preinscripcion/${encodeURIComponent(codigo)}/estado`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estado: nuevoEstado })
        });

        const data = await response.json();

        if (data.success) {
            mostrarToast('success', `Estado actualizado a "${nuevoEstado}".`);
            cargarPreinscripciones();
            cargarEstadisticas();
        } else {
            mostrarToast('error', 'Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error al cambiar estado:', error);
    }
}

// ============================================================
// Activación y Estado de Gmail Real
// ============================================================
async function verificarEstadoGmail() {
    try {
        const response = await adminFetch('/api/admin/estado-correo');
        const data = await response.json();

        if (data.success) {
            const badge = document.getElementById('badgeEstadoGmail');
            const userInput = document.getElementById('inputGmailUser');
            if (userInput && data.data.email) {
                userInput.value = data.data.email;
            }

            if (badge) {
                if (data.data.conectado) {
                    badge.textContent = 'Envío Real Activo';
                    badge.className = 'status-badge aceptada';
                } else {
                    badge.textContent = 'Pendiente Clave';
                    badge.className = 'status-badge pendiente';
                }
            }
        }
    } catch (e) {
        console.error('Error consultando estado de correo:', e);
    }
}

async function activarGmailReal(e) {
    e.preventDefault();

    const btn = document.getElementById('btnActivarGmail');
    const alerta = document.getElementById('alertaGmail');
    const email = document.getElementById('inputGmailUser').value.trim();
    const pass = document.getElementById('inputGmailPass').value.trim();

    btn.disabled = true;
    btn.textContent = 'Verificando...';
    alerta.innerHTML = '';

    try {
        const response = await adminFetch('/api/admin/activar-gmail', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, pass })
        });

        const data = await response.json();

        if (data.success) {
            alerta.innerHTML = `
                <div class="alert alert-success" style="margin-bottom: 14px; font-size: 13px;">
                    <div>
                        <strong>¡Conexión Exitosa con Gmail!</strong>
                        <p style="margin: 3px 0 0;">${data.message}</p>
                    </div>
                </div>
            `;
            document.getElementById('inputGmailPass').value = '';
            verificarEstadoGmail();
        } else {
            alerta.innerHTML = `
                <div class="alert alert-error" style="margin-bottom: 14px; font-size: 13px;">
                    <div>
                        <strong>No se pudo conectar:</strong>
                        <p style="margin: 3px 0 0;">${data.message}</p>
                    </div>
                </div>
            `;
        }
    } catch (err) {
        alerta.innerHTML = `
            <div class="alert alert-error" style="margin-bottom: 14px; font-size: 13px;">
                <div>
                    <strong>Error de conexión:</strong>
                    <p style="margin: 3px 0 0;">No se pudo comunicar con el servidor.</p>
                </div>
            </div>
        `;
    } finally {
        btn.disabled = false;
        btn.textContent = 'Conectar / Actualizar Gmail';
    }
}

// ============================================================
// Reenviar correo al aspirante
// ============================================================
async function reenviarCorreoAspirante(codigo, email, btn) {
    if (!confirm(`¿Desea reenviar el correo oficial con los requisitos y enlaces USM directamente al Gmail de ${email}?`)) {
        return;
    }

    const textoOriginal = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Enviando...';

    try {
        const response = await adminFetch(`/api/admin/preinscripcion/${encodeURIComponent(codigo)}/reenviar-correo`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        const data = await response.json();

        if (data.success) {
            mostrarToast('success', data.message);
            cargarPreinscripciones();
        } else {
            mostrarToast('error', `Error al enviar: ${data.message}`);
        }
    } catch (err) {
        mostrarToast('error', 'Error de comunicación con el servidor.');
    } finally {
        btn.disabled = false;
        btn.textContent = textoOriginal;
    }
}

// ============================================================
// Enviar correo de prueba
// ============================================================
async function probarEnvioGmail(e) {
    e.preventDefault();

    const input = document.getElementById('inputDestinoPrueba');
    const btn = document.getElementById('btnProbarEnvio');
    const alerta = document.getElementById('alertaPrueba');
    const destino = input.value.trim();

    if (!destino) return;

    btn.disabled = true;
    btn.textContent = 'Enviando...';
    alerta.innerHTML = '';

    try {
        const response = await adminFetch('/api/admin/probar-correo', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ destino })
        });

        const data = await response.json();

        if (data.success) {
            alerta.innerHTML = `
                <div class="alert alert-success" style="margin-top: 10px; font-size: 13px;">
                    <div>
                        <strong>${data.message}</strong>
                        <p style="margin: 3px 0 0; font-size: 12px;">Revisa tu buzón de entrada o Spam en ${escapeHtml(destino)}.</p>
                    </div>
                </div>
            `;
        } else {
            alerta.innerHTML = `
                <div class="alert alert-error" style="margin-top: 10px; font-size: 13px;">
                    <div>
                        <strong>Error al enviar:</strong>
                        <p style="margin: 3px 0 0;">${data.message}</p>
                    </div>
                </div>
            `;
        }
    } catch (err) {
        alerta.innerHTML = `
            <div class="alert alert-error" style="margin-top: 10px; font-size: 13px;">
                <div><strong>Error:</strong> No se pudo conectar con el servidor.</div>
            </div>
        `;
    } finally {
        btn.disabled = false;
        btn.textContent = 'Probar Envío';
    }
}

// ============================================================
// Cargar información de red local y QR
// ============================================================
async function cargarInfoRed() {
    try {
        const response = await fetch('/api/info-red');
        const data = await response.json();

        if (data.success && data.data) {
            const input = document.getElementById('inputUrlRed');
            const btnAbrir = document.getElementById('btnAbrirUrlRed');
            const imgQr = document.getElementById('imgQrRed');

            const publicUrl = data.data.urlCloudflare || data.data.urlFacil || data.data.urlRed || data.data.urlLocal;

            if (input) input.value = publicUrl;
            if (btnAbrir) btnAbrir.href = publicUrl;
            if (imgQr) {
                const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=10&data=${encodeURIComponent(publicUrl)}`;
                imgQr.src = qrUrl;
            }
        }
    } catch (e) {
        console.warn('No se pudo cargar info de red dinámica:', e);
    }
}

function copiarUrlRed() {
    const input = document.getElementById('inputUrlRed');
    if (!input) return;

    input.select();
    input.setSelectionRange(0, 99999);

    navigator.clipboard.writeText(input.value)
        .then(() => mostrarToast('success', 'Enlace copiado al portapapeles.'))
        .catch(() => mostrarToast('success', 'Enlace: ' + input.value));
}
