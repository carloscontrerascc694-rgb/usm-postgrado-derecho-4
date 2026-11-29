// ============================================================
// email.js - Módulo de envío de correos electrónicos y requisitos
// Sistema de Preinscripción - Postgrado en Derecho USM
// ============================================================

const nodemailer = require('nodemailer');

function escapeHtml(text) {
    if (text === null || text === undefined) return '';
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

/**
 * Genera el contenido HTML completo del correo con los requisitos del postgrado
 */
function generarHtmlCorreo(preinscripcion, customBaseUrl) {
    const baseUrl = customBaseUrl || process.env.BASE_URL || 'http://localhost:3000';
    const linkConsulta = `${baseUrl}/consulta.html?codigo=${encodeURIComponent(preinscripcion.codigo_solicitud || '')}`;

    const nombres = escapeHtml(preinscripcion.nombres || '');
    const apellidos = escapeHtml(preinscripcion.apellidos || '');
    const codigo = escapeHtml(preinscripcion.codigo_solicitud || '');
    const progNombre = escapeHtml(preinscripcion.programa_nombre || '');
    const progTipo = escapeHtml(preinscripcion.programa_tipo || '');
    const progDuracion = escapeHtml(preinscripcion.programa_duracion || '2 semestres');
    const progModalidad = escapeHtml(preinscripcion.programa_modalidad || 'Presencial');
    const cedula = escapeHtml(preinscripcion.cedula || '');
    const email = escapeHtml(preinscripcion.email || '');
    const telefono = escapeHtml(preinscripcion.telefono || '');
    const uEgreso = escapeHtml(preinscripcion.universidad_egreso || 'No indicada');
    const titulo = escapeHtml(preinscripcion.titulo_obtenido || 'Abogado');

    return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f4f6f9; }
            .container { max-width: 650px; margin: 20px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.08); }
            .header { background: linear-gradient(135deg, #0d233a 0%, #1a237e 60%, #283593 100%); color: white; padding: 35px 25px; text-align: center; }
            .header h1 { margin: 10px 0 0; font-size: 22px; font-weight: 700; letter-spacing: 0.5px; }
            .header p { margin: 5px 0 0; opacity: 0.9; font-size: 14px; }
            .logo-badge { display: inline-block; background: #c9a84c; color: #0d233a; font-weight: 800; font-size: 20px; padding: 8px 18px; border-radius: 30px; letter-spacing: 2px; }
            .content { padding: 30px 25px; color: #333333; line-height: 1.6; }
            .content h2 { color: #1a237e; font-size: 19px; border-bottom: 2px solid #e8eaf6; padding-bottom: 8px; margin-top: 25px; }
            
            .solicitud-box { background: #eef2f7; border-left: 5px solid #1a237e; padding: 18px 20px; border-radius: 0 8px 8px 0; margin: 20px 0; }
            .solicitud-box p { margin: 6px 0; font-size: 14px; }
            .solicitud-box strong { color: #0d233a; min-width: 170px; display: inline-block; }
            
            .codigo-destacado { background: #fff8e1; border: 2px dashed #f57f17; padding: 16px; text-align: center; border-radius: 10px; margin: 20px 0; }
            .codigo-destacado .num { font-size: 24px; font-weight: 800; color: #e65100; letter-spacing: 2px; }
            
            .programa-box { background: linear-gradient(135deg, #1a237e, #283593); color: white; padding: 20px; border-radius: 10px; text-align: center; margin: 20px 0; }
            .programa-box h3 { margin: 5px 0; font-size: 18px; color: #ffd54f; }
            .programa-box p { margin: 0; font-size: 13px; opacity: 0.9; }

            .requisitos-card { background: #ffffff; border: 1px solid #dcdfe6; border-radius: 10px; padding: 20px; margin: 20px 0; }
            .requisito-item { display: flex; align-items: flex-start; margin-bottom: 12px; font-size: 14px; }
            .requisito-item .check { color: #2e7d32; font-weight: bold; font-size: 16px; margin-right: 10px; flex-shrink: 0; }
            .requisito-item strong { color: #1a237e; }
            
            .pasos-box { background: #f9fbfd; border: 1px solid #e1e8ed; border-radius: 10px; padding: 20px; margin: 20px 0; }
            .paso { margin-bottom: 12px; font-size: 13px; }
            .paso-num { display: inline-block; background: #c9a84c; color: #0d233a; width: 22px; height: 22px; border-radius: 50%; text-align: center; line-height: 22px; font-weight: bold; margin-right: 8px; font-size: 12px; }
            
            .btn { display: inline-block; background: linear-gradient(135deg, #1a237e, #0d47a1); color: #ffffff !important; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 15px; margin: 20px 0; text-align: center; }
            .btn:hover { opacity: 0.95; }
            
            .footer { background: #1a237e; color: #cfd8dc; padding: 25px 20px; text-align: center; font-size: 12px; }
            .footer p { margin: 4px 0; }
            .footer a { color: #ffd54f; text-decoration: none; }
        </style>
    </head>
    <body>
        <div class="container">
            <!-- Header USM -->
            <div class="header">
                <div class="logo-badge">USM</div>
                <h1>UNIVERSIDAD SANTA MARÍA</h1>
                <p>Dirección General de Postgrado e Investigación • Facultad de Derecho</p>
            </div>

            <!-- Contenido -->
            <div class="content">
                <p style="font-size: 16px;">
                    Estimado/a abogado/a <strong>${nombres} ${apellidos}</strong>,
                </p>
                <p>
                    Hemos recibido satisfactoriamente su solicitud de preinscripción. A continuación le suministramos la información del programa académico seleccionado y los <strong>requisitos obligatorios</strong> que debe consignar para formalizar su admisión.
                </p>

                <!-- Código -->
                <div class="codigo-destacado">
                    <p style="margin: 0 0 5px; color: #666; font-size: 13px;">Su Código Oficial de Preinscripción es:</p>
                    <div class="num">${codigo}</div>
                    <p style="margin: 5px 0 0; font-size: 12px; color: #888;">Conserve este código para consultas y entrega de recaudos</p>
                </div>

                <!-- Programa Elegido -->
                <div class="programa-box">
                    <p style="text-transform: uppercase; letter-spacing: 1px; color: #bbdefb; font-size: 11px;">${progTipo}</p>
                    <h3>${progNombre}</h3>
                    <p>Duración: ${progDuracion} • Modalidad: ${progModalidad}</p>
                </div>

                <!-- Datos Registrados -->
                <h2>📋 Resumen de Datos Registrados</h2>
                <div class="solicitud-box">
                    <p><strong>Cédula de Identidad:</strong> ${cedula}</p>
                    <p><strong>Nombre y Apellido:</strong> ${nombres} ${apellidos}</p>
                    <p><strong>Correo Electrónico:</strong> ${email}</p>
                    <p><strong>Teléfono de Contacto:</strong> ${telefono}</p>
                    <p><strong>Universidad de Egreso:</strong> ${uEgreso}</p>
                    <p><strong>Título Registrado:</strong> ${titulo}</p>
                    <p><strong>Estado de Solicitud:</strong> <span style="color: #e65100; font-weight: bold;">⏳ Preinscripción Registrada</span></p>
                </div>

                <!-- REQUISITOS OBLIGATORIOS -->
                <h2>📄 Requisitos Obligatorios para Postgrado en Derecho</h2>
                <p style="font-size: 13px; color: #555;">
                    Para formalizar su ingreso al postgrado, debe consignar los siguientes recaudos (en original y copia para su vista y devolución):
                </p>

                <div class="requisitos-card">
                    <div class="requisito-item">
                        <span class="check">✔</span>
                        <div><strong>Fondo Negro del Título de Abogado:</strong> Debidamente autenticado o certificado por la Secretaría de la universidad de egreso.</div>
                    </div>
                    <div class="requisito-item">
                        <span class="check">✔</span>
                        <div><strong>Certificación de Calificaciones:</strong> Notas certificadas originales de los estudios de pregrado en Derecho.</div>
                    </div>
                    <div class="requisito-item">
                        <span class="check">✔</span>
                        <div><strong>Documento de Identidad:</strong> Fotocopia ampliada y legible de la Cédula de Identidad vigente (a color).</div>
                    </div>
                    <div class="requisito-item">
                        <span class="check">✔</span>
                        <div><strong>Partida de Nacimiento:</strong> Copia certificada y legible de la partida de nacimiento.</div>
                    </div>
                    <div class="requisito-item">
                        <span class="check">✔</span>
                        <div><strong>Curriculum Vitae:</strong> Resumen curricular actualizado con copias de los soportes académicos y profesionales más relevantes.</div>
                    </div>
                    <div class="requisito-item">
                        <span class="check">✔</span>
                        <div><strong>Fotografías:</strong> Dos (2) fotografías tipo carnet recientes en fondo blanco.</div>
                    </div>
                    <div class="requisito-item">
                        <span class="check">✔</span>
                        <div><strong>Carta de Exposición de Motivos:</strong> Carta dirigida a la Dirección de Postgrado explicando su interés en el área jurídica seleccionada.</div>
                    </div>
                    <div class="requisito-item">
                        <span class="check">✔</span>
                        <div><strong>Arancel de Preinscripción:</strong> Comprobante original del depósito o transferencia bancaria correspondiente al derecho de trámite.</div>
                    </div>
                    <div class="requisito-item">
                        <span class="check">✔</span>
                        <div><strong>Para Doctorado en Derecho (si aplica):</strong> Fondo negro del Título de Maestría o Especialización debidamente registrado.</div>
                    </div>
                </div>

                <!-- Pasos de Formalización -->
                <h2>📌 Pasos para Formalizar la Inscripción</h2>
                <div class="pasos-box">
                    <div class="paso">
                        <span class="paso-num">1</span>
                        <strong>Organizar recaudos:</strong> Prepare los documentos solicitados en una carpeta marrón tamaño oficio con gancho debidamente identificada.
                    </div>
                    <div class="paso">
                        <span class="paso-num">2</span>
                        <strong>Consignación:</strong> Presentar la carpeta en la Dirección General de Postgrado (Facultad de Derecho, Campus USM).
                    </div>
                    <div class="paso">
                        <span class="paso-num">3</span>
                        <strong>Entrevista Académica:</strong> Se le convocará para una breve entrevista con la coordinación del postgrado.
                    </div>
                    <div class="paso">
                        <span class="paso-num">4</span>
                        <strong>Formalización de Matrícula:</strong> Una vez validada la documentación, se procederá con la inscripción académica y asignación de materias.
                    </div>
                </div>

                <!-- Botón de consulta y enlace oficial USM -->
                <div style="text-align: center; margin: 30px 0; background: #fdfefe; border: 2px solid #e2e8f0; border-radius: 12px; padding: 25px 20px;">
                    <p style="font-size: 15px; font-weight: 700; color: #1a237e; margin-bottom: 15px;">
                        🔗 ENLACES OFICIALES DE LA UNIVERSIDAD SANTA MARÍA
                    </p>
                    
                    <a href="https://usm.edu.ve" target="_blank" class="btn" style="background: linear-gradient(135deg, #c9a84c, #b38d38); color: #0d233a !important; font-size: 16px; padding: 15px 32px; display: inline-block; margin-bottom: 12px; font-weight: 800; border-radius: 8px; text-decoration: none;">
                        🏛️ Ir a la Página Oficial USM (usm.edu.ve)
                    </a>
                    
                    <div style="margin-top: 15px;">
                        <a href="https://usm.edu.ve/postgrado" target="_blank" style="color: #1a237e; font-weight: 700; text-decoration: underline; font-size: 14px; margin-right: 15px;">
                            🎓 Portal de Postgrados USM
                        </a>
                        <span style="color: #ccc;">•</span>
                        <a href="${linkConsulta}" style="color: #1a237e; font-weight: 700; text-decoration: underline; font-size: 14px; margin-left: 15px;">
                            📋 Consultar Estado de Solicitud en Línea
                        </a>
                    </div>

                    <p style="font-size: 12px; color: #777; margin-top: 12px;">
                        Dirección web oficial: <a href="https://usm.edu.ve" style="color: #1a237e; font-weight: bold;">https://usm.edu.ve</a>
                    </p>
                </div>
            </div>

            <!-- Footer -->
            <div class="footer">
                <p><strong>UNIVERSIDAD SANTA MARÍA</strong></p>
                <p>Dirección General de Postgrado e Investigación - Facultad de Derecho</p>
                <p>Caracas, Venezuela • Campus La Florencia</p>
                <p>Correo de atención: <a href="mailto:usmpostgradoderecho@gmail.com">usmpostgradoderecho@gmail.com</a></p>
                <p style="margin-top: 15px; font-size: 11px; opacity: 0.7;">
                    Este es un comprobante oficial de preinscripción emitido automáticamente por el Sistema Web USM.
                </p>
            </div>
        </div>
    </body>
    </html>
    `;
}

/**
 * Envío por HTTPS usando Resend API (compatible 100% con Render Free Tier).
 */
async function enviarViaResend({ to, subject, html, replyTo, fromName }) {
    const apiKey = (process.env.RESEND_API_KEY || '').trim();
    if (!apiKey) return null;

    const fromAddress = (process.env.RESEND_FROM || `${fromName || 'USM Postgrado Derecho'} <onboarding@resend.dev>`).trim();
    const replyEmail = (replyTo || process.env.ADMIN_EMAIL || 'usmpostgradoderecho@gmail.com').trim();

    const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            from: fromAddress,
            to: [to],
            reply_to: replyEmail,
            subject,
            html
        }),
        signal: AbortSignal.timeout(12000)
    });

    const text = await res.text();
    let parsed = {};
    try { parsed = JSON.parse(text); } catch (e) {}

    if (!res.ok) {
        throw new Error(parsed.message || `Resend HTTP ${res.status}`);
    }
    return { success: true, messageId: parsed.id || 'RESEND-API', realDelivery: true };
}

/**
 * Envío por HTTPS usando Brevo API (300 correos/día gratis, sin puertos SMTP bloqueados en Render).
 */
async function enviarViaBrevo({ to, subject, html, replyTo, fromName }) {
    const apiKey = (process.env.BREVO_API_KEY || '').trim();
    if (!apiKey) return null;

    const senderEmail = (process.env.SMTP_USER || process.env.ADMIN_EMAIL || 'usmpostgradoderecho@gmail.com').trim();
    const replyEmail = (replyTo || process.env.ADMIN_EMAIL || senderEmail).trim();

    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'accept': 'application/json',
            'api-key': apiKey,
            'content-type': 'application/json'
        },
        body: JSON.stringify({
            sender: {
                name: fromName || 'Universidad Santa María - Postgrado en Derecho',
                email: senderEmail
            },
            to: [{ email: to }],
            replyTo: { email: replyEmail },
            subject,
            htmlContent: html
        }),
        signal: AbortSignal.timeout(12000)
    });

    const text = await res.text();
    let parsed = {};
    try { parsed = JSON.parse(text); } catch (e) {}

    if (!res.ok) {
        throw new Error(parsed.message || `Brevo HTTP ${res.status}`);
    }
    return { success: true, messageId: parsed.messageId || 'BREVO-API', realDelivery: true };
}

/**
 * Envío por HTTPS (Google Apps Script) para servidores como Render Free que bloquean puertos SMTP.
 */
async function enviarViaWebhook({ to, subject, html, replyTo, fromName }) {
    const webhookUrl = (process.env.EMAIL_WEBHOOK_URL || '').trim();
    if (!webhookUrl) return null;

    const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            to,
            subject,
            html,
            replyTo: replyTo || process.env.ADMIN_EMAIL || process.env.SMTP_USER || 'usmpostgradoderecho@gmail.com',
            fromName: fromName || 'Universidad Santa María - Postgrado en Derecho'
        }),
        signal: AbortSignal.timeout(12000)
    });

    const text = await res.text();
    let parsed = {};
    try { parsed = JSON.parse(text); } catch (e) { }

    if (!res.ok || parsed.ok === false || parsed.success === false) {
        throw new Error(parsed.error || `Webhook HTTP ${res.status}`);
    }
    return { success: true, messageId: parsed.messageId || 'HTTPS-WEBHOOK', realDelivery: true };
}

/**
 * Enviar correo de confirmación con los requisitos
 * Funciona automáticamente:
 * 1. Si hay EMAIL_WEBHOOK_URL (Google Apps Script HTTPS), envía directo sin puertos SMTP bloqueados.
 * 2. Si hay SMTP configurado en .env, lo utiliza.
 * 3. Si no hay configuración o falla en pruebas, genera vista previa Ethereal.
 */
async function enviarCorreoConfirmacion(preinscripcion, customBaseUrl) {
    if (!preinscripcion || !preinscripcion.email) {
        return { success: false, error: 'Datos de preinscripción o correo inválidos' };
    }

    const htmlContent = generarHtmlCorreo(preinscripcion, customBaseUrl);
    const subject = `🎓 Preinscripción y Requisitos: ${preinscripcion.programa_nombre} | USM Postgrado Derecho`;

    // 0A. Prioridad máxima: Envío por Webhook HTTPS (Google Apps Script - envía desde tu Gmail a TODOS los aspirantes)
    if (process.env.EMAIL_WEBHOOK_URL && process.env.EMAIL_WEBHOOK_URL.trim().startsWith('http')) {
        try {
            const resHook = await enviarViaWebhook({
                to: preinscripcion.email,
                subject,
                html: htmlContent,
                replyTo: process.env.ADMIN_EMAIL || process.env.SMTP_USER,
                fromName: 'Universidad Santa María - Postgrado en Derecho'
            });
            console.log(`✅ ¡CORREO ENTREGADO VÍA GOOGLE SCRIPT A GMAIL!: ${preinscripcion.email}`);
            return resHook;
        } catch (hookErr) {
            console.error(`❌ Error enviando por Google Apps Script (${hookErr.message}).`);
            return { success: false, error: hookErr.message, realDelivery: false };
        }
    }

    // 0B. Resend HTTP API (requiere dominio verificado para destinatarios externos)
    if (process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim().length > 10) {
        try {
            const resResend = await enviarViaResend({
                to: preinscripcion.email,
                subject,
                html: htmlContent,
                replyTo: process.env.ADMIN_EMAIL || process.env.SMTP_USER,
                fromName: 'USM Postgrado Derecho'
            });
            console.log(`✅ ¡CORREO ENTREGADO VÍA RESEND API!: ${preinscripcion.email} (ID: ${resResend.messageId})`);
            return resResend;
        } catch (resendErr) {
            console.error(`❌ Error enviando por Resend API (${resendErr.message}).`);
            return { success: false, error: resendErr.message, realDelivery: false };
        }
    }

    // 0C. Brevo HTTP API (compatible 100% con Render Free)
    if (process.env.BREVO_API_KEY && process.env.BREVO_API_KEY.trim().length > 10) {
        try {
            const resBrevo = await enviarViaBrevo({
                to: preinscripcion.email,
                subject,
                html: htmlContent,
                replyTo: process.env.ADMIN_EMAIL || process.env.SMTP_USER,
                fromName: 'Universidad Santa María - Postgrado en Derecho'
            });
            console.log(`✅ ¡CORREO ENTREGADO VÍA BREVO API!: ${preinscripcion.email} (ID: ${resBrevo.messageId})`);
            return resBrevo;
        } catch (brevoErr) {
            console.error(`❌ Error enviando por Brevo API (${brevoErr.message}).`);
            return { success: false, error: brevoErr.message, realDelivery: false };
        }
    }

    // 1. Intentar con transporter SMTP reutilizable (pool) si está configurado en .env
    const transporter = crearTransporterSmtp();

    if (transporter) {
        try {
            const info = await transporter.sendMail({
                from: `"Universidad Santa María - Postgrado en Derecho" <${process.env.SMTP_USER}>`,
                replyTo: process.env.ADMIN_EMAIL || process.env.SMTP_USER,
                to: preinscripcion.email,
                subject: subject,
                html: htmlContent
            });

            console.log(`✅ ¡CORREO ENTREGADO EN EL GMAIL DEL USUARIO!: ${preinscripcion.email} (ID: ${info.messageId})`);
            return { success: true, messageId: info.messageId, realDelivery: true };
        } catch (smtpError) {
            console.error(`❌ Error entregando al Gmail real (${smtpError.message}).`);
            return { success: false, error: smtpError.message, realDelivery: false };
        }
    } else {
        console.warn(`⚠️ AVISO: Configure SMTP_USER y SMTP_PASS en el archivo .env para que Google envíe físicamente al buzón de Gmail del usuario.`);
    }

    // 2. Modo Cero Configuración: genera envío de prueba automático sin contraseñas
    try {
        const testAccount = await nodemailer.createTestAccount();
        const testTransporter = nodemailer.createTransport({
            host: testAccount.smtp.host,
            port: testAccount.smtp.port,
            secure: testAccount.smtp.secure,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass
            }
        });

        const info = await testTransporter.sendMail({
            from: `"Postgrado Derecho USM" <usmpostgradoderecho@gmail.com>`,
            to: preinscripcion.email,
            subject: subject,
            html: htmlContent
        });

        const previewUrl = nodemailer.getTestMessageUrl(info);
        console.log(`📧 Correo con Requisitos preparado para ${preinscripcion.email}`);
        if (previewUrl) {
            console.log(`🔗 Ver correo en línea (Ethereal Mail): ${previewUrl}`);
        }

        return {
            success: true,
            messageId: info.messageId,
            previewUrl: previewUrl || null
        };
    } catch (testError) {
        console.error('Error en entrega de correo:', testError.message);
        // Aun si no hay internet para Ethereal, el correo se genera en la vista web
        return { success: true, messageId: 'LOCAL-VIEW', previewUrl: null };
    }
}

let pooledTransporter = null;
let pooledTransporterKey = '';

function resetTransporterSmtp() {
    if (pooledTransporter && typeof pooledTransporter.close === 'function') {
        try { pooledTransporter.close(); } catch (e) { }
    }
    pooledTransporter = null;
    pooledTransporterKey = '';
}

/**
 * Crea o reutiliza un transporter SMTP con pool de conexiones activas.
 */
function crearTransporterSmtp() {
    const user = (process.env.SMTP_USER || '').trim();
    const pass = (process.env.SMTP_PASS || '').trim();
    const host = (process.env.SMTP_HOST || '').trim();
    const port = process.env.SMTP_PORT || '587';

    const hasSmtpConfig = user &&
        user !== 'tu_correo@gmail.com' &&
        pass &&
        pass !== 'tu_contraseña_de_aplicacion';

    if (!hasSmtpConfig) return null;

    const currentKey = `${user}|${pass}|${host}|${port}`;
    if (pooledTransporter && pooledTransporterKey === currentKey) {
        return pooledTransporter;
    }

    resetTransporterSmtp();

    const transportOptions = (host && host !== 'smtp.gmail.com')
        ? {
            pool: true,
            maxConnections: 3,
            maxMessages: 100,
            host,
            port: parseInt(port, 10),
            secure: process.env.SMTP_SECURE === 'true',
            auth: { user, pass },
            connectionTimeout: 10000,
            greetingTimeout: 10000,
            socketTimeout: 15000
        }
        : {
            pool: true,
            maxConnections: 3,
            maxMessages: 100,
            service: 'gmail',
            auth: { user, pass },
            connectionTimeout: 10000,
            greetingTimeout: 10000,
            socketTimeout: 15000
        };

    pooledTransporter = nodemailer.createTransport(transportOptions);
    pooledTransporterKey = currentKey;
    return pooledTransporter;
}

/**
 * Notificación interna para el coordinador/administrador por correo real
 */
async function enviarNotificacionAdmin(preinscripcion) {
    const adminEmail = (process.env.ADMIN_EMAIL || 'usmpostgradoderecho@gmail.com').trim();
    const codigo = escapeHtml(preinscripcion.codigo_solicitud || '');
    const nombres = escapeHtml(preinscripcion.nombres || '');
    const apellidos = escapeHtml(preinscripcion.apellidos || '');
    const cedula = escapeHtml(preinscripcion.cedula || '');
    const email = escapeHtml(preinscripcion.email || '');
    const telefono = escapeHtml(preinscripcion.telefono || '');
    const progNombre = escapeHtml(preinscripcion.programa_nombre || '');
    const uEgreso = escapeHtml(preinscripcion.universidad_egreso || 'No indicada');
    const titulo = escapeHtml(preinscripcion.titulo_obtenido || 'No indicado');
    const baseUrl = (process.env.BASE_URL || 'https://usm-postgrado-derecho-lhht.onrender.com').replace(/\/+$/, '');

    console.log(`🔔 Notificación de preinscripción registrada para ${adminEmail}: ${codigo} (${nombres} ${apellidos})`);

    const htmlAdmin = `
    <!DOCTYPE html>
    <html lang="es">
    <head><meta charset="UTF-8"></head>
    <body style="font-family: 'Segoe UI', Arial, sans-serif; background-color: #f4f6f9; margin: 0; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08);">
            <div style="background: #091726; color: #ffffff; padding: 22px; text-align: center; border-bottom: 4px solid #c9a84c;">
                <h2 style="margin: 0; font-size: 18px; color: #ffffff;">Nueva Preinscripción Registrada</h2>
                <p style="margin: 6px 0 0; font-size: 13px; color: #c9a84c;">USM • Facultad de Derecho • Postgrado</p>
            </div>
            <div style="padding: 24px; color: #1e293b; line-height: 1.6;">
                <p style="margin-top: 0;">Se ha registrado una nueva solicitud de preinscripción en el sistema:</p>
                <div style="background: #fff8e1; border-left: 4px solid #c9a84c; padding: 12px 16px; margin: 16px 0;">
                    <strong>Código de Solicitud:</strong> <span style="color: #b45309; font-weight: bold;">${codigo}</span><br>
                    <strong>Programa:</strong> ${progNombre}
                </div>
                <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                    <tr><td style="padding: 6px 0; font-weight: bold; width: 170px;">Aspirante:</td><td>${nombres} ${apellidos}</td></tr>
                    <tr><td style="padding: 6px 0; font-weight: bold;">Cédula:</td><td>${cedula}</td></tr>
                    <tr><td style="padding: 6px 0; font-weight: bold;">Correo:</td><td>${email}</td></tr>
                    <tr><td style="padding: 6px 0; font-weight: bold;">Teléfono:</td><td>${telefono}</td></tr>
                    <tr><td style="padding: 6px 0; font-weight: bold;">Título:</td><td>${titulo}</td></tr>
                    <tr><td style="padding: 6px 0; font-weight: bold;">Universidad:</td><td>${uEgreso}</td></tr>
                </table>
                <div style="text-align: center; margin-top: 24px;">
                    <a href="${baseUrl}/admin.html" style="display: inline-block; background: #091726; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold;">
                        Revisar en el Panel Administrativo
                    </a>
                </div>
            </div>
        </div>
    </body>
    </html>`;

    const subjectAdmin = `🔔 Nueva Preinscripción ${codigo} - ${nombres} ${apellidos}`;

    if (process.env.EMAIL_WEBHOOK_URL && process.env.EMAIL_WEBHOOK_URL.trim().startsWith('http')) {
        try {
            const resHook = await enviarViaWebhook({
                to: adminEmail,
                subject: subjectAdmin,
                html: htmlAdmin,
                replyTo: preinscripcion.email || adminEmail,
                fromName: 'Sistema Postgrado USM'
            });
            console.log(`✅ Notificación enviada al administrador vía Google Script (${adminEmail})`);
            return resHook;
        } catch (hookErr) {
            console.error(`❌ Error enviando notificación al admin vía Google Script (${hookErr.message})`);
            return { success: false, error: hookErr.message };
        }
    }

    if (process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim().length > 10) {
        try {
            const resResend = await enviarViaResend({
                to: adminEmail,
                subject: subjectAdmin,
                html: htmlAdmin,
                replyTo: preinscripcion.email || adminEmail,
                fromName: 'Sistema Postgrado USM'
            });
            console.log(`✅ Notificación enviada al administrador vía Resend API (${adminEmail}) (ID: ${resResend.messageId})`);
            return resResend;
        } catch (resendErr) {
            console.error(`❌ Error enviando notificación al admin vía Resend (${resendErr.message})`);
            return { success: false, error: resendErr.message };
        }
    }

    if (process.env.BREVO_API_KEY && process.env.BREVO_API_KEY.trim().length > 10) {
        try {
            const resBrevo = await enviarViaBrevo({
                to: adminEmail,
                subject: subjectAdmin,
                html: htmlAdmin,
                replyTo: preinscripcion.email || adminEmail,
                fromName: 'Sistema Postgrado USM'
            });
            console.log(`✅ Notificación enviada al administrador vía Brevo API (${adminEmail})`);
            return resBrevo;
        } catch (brevoErr) {
            console.error(`❌ Error enviando notificación al admin vía Brevo (${brevoErr.message})`);
            return { success: false, error: brevoErr.message };
        }
    }

    const transporter = crearTransporterSmtp();
    if (!transporter) {
        console.warn('⚠️ No hay credenciales SMTP configuradas para enviar notificación al administrador.');
        return { success: false, error: 'SMTP no configurado' };
    }

    try {
        const info = await transporter.sendMail({
            from: `"Sistema Postgrado USM" <${process.env.SMTP_USER}>`,
            replyTo: preinscripcion.email || adminEmail,
            to: adminEmail,
            subject: subjectAdmin,
            html: htmlAdmin
        });
        console.log(`✅ Notificación enviada al administrador (${adminEmail}) (ID: ${info.messageId})`);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error(`❌ Error enviando notificación al administrador (${adminEmail}): ${error.message}`);
        return { success: false, error: error.message };
    }
}

async function verificarCredencialesGmail(user, pass) {
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user, pass },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000
    });
    await transporter.verify();
    return true;
}

module.exports = {
    generarHtmlCorreo,
    enviarCorreoConfirmacion,
    enviarNotificacionAdmin,
    verificarCredencialesGmail,
    resetTransporterSmtp
};
