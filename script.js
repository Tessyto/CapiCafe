document.addEventListener('DOMContentLoaded', async () => {
    const itemsContainer = document.getElementById('items-container');
    const btnAddSection = document.getElementById('btn-add-section');
    const btnSettingsTop = document.getElementById('btn-settings-top');
    const btnSaveTop = document.getElementById('btn-save-top');
    const btnExportPdfTop = document.getElementById('btn-export-pdf-top');
    const btnCompartirTop = document.getElementById('btn-compartir-top');
    const settingsDrawer = document.getElementById('settings-drawer');
    const settingsDrawerPanel = document.getElementById('settings-panel');
    const settingsBackdrop = document.getElementById('settings-backdrop');
    const btnSettingsClose = document.getElementById('btn-settings-close');
    const previewList = document.getElementById('menu-preview-list');
    const menuCanvas = document.getElementById('menu-canvas');
    const saveStatusEl = document.getElementById('save-status');
    const previewMain = document.getElementById('preview-main');
    const viewTogglePreview = document.querySelector('.view-toggle-preview');
    const viewToggleEdit = document.querySelector('.view-toggle-edit');
    const btnExportPdf = btnExportPdfTop;
    const btnSaveMenu = btnSaveTop;
    const btnSettings = btnSettingsTop;

    // Paleta de colores para secciones
    const SECTION_COLORS = [
        { bg: '#fff8f0', accent: '#b07d54', border: '#f0d9c0' },
        { bg: '#f0f7ff', accent: '#4a7fb5', border: '#c0d8f0' },
        { bg: '#f0fff4', accent: '#2d8a5e', border: '#b0e0c8' },
        { bg: '#fdf0ff', accent: '#8a4ab5', border: '#d8b0f0' },
        { bg: '#fff0f0', accent: '#b54a4a', border: '#f0b0b0' },
        { bg: '#fffff0', accent: '#8a8a2d', border: '#e0e0a0' },
    ];

    const MONEDAS = {
        USD: '$', EUR: '€', GBP: '£', MXN: '$', COP: '$',
        ARS: '$', CLP: '$', PEN: 'S/'
    };

    const ETIQUETAS = [
        { id: 'vegetariano', label: '🌱 Vegetariano', corto: 'VEGETARIANO' },
        { id: 'vegano', label: '🌿 Vegano', corto: 'VEGANO' },
        { id: 'picante', label: '🌶️ Picante', corto: 'PICANTE' },
        { id: 'mas-vendido', label: '⭐ Más vendido', corto: 'MÁS VENDIDO' },
        { id: 'nuevo', label: '✨ Nuevo', corto: 'NUEVO' },
        { id: 'sin-gluten', label: '🌾 Sin gluten', corto: 'SIN GLUTEN' },
    ];

    const FUENTES = {
        elegante:   { heading: "'Playfair Display', Georgia, serif", body: "'Poppins', Arial, sans-serif" },
        clasica:    { heading: "Georgia, 'Times New Roman', serif", body: "Arial, Helvetica, sans-serif" },
        moderna:    { heading: "'Montserrat', Arial, sans-serif", body: "'Montserrat', Arial, sans-serif" },
        libro:      { heading: "Lora, Georgia, serif", body: "Lora, Georgia, serif" },
        fina:       { heading: "'Cormorant Garamond', Georgia, serif", body: "'Cormorant Garamond', Georgia, serif" },
        manuscrita: { heading: "'Dancing Script', cursive", body: "'Poppins', Arial, sans-serif" },
    };

    const PRESETS_KEY = 'capicafe_presets';
    const IDIOMA_KEY = 'capicafe_idioma';

    function getNegocio() {
        return {
            nombre: document.getElementById('negocio-nombre').value.trim(),
            direccion: document.getElementById('negocio-direccion').value.trim(),
            telefono: document.getElementById('negocio-telefono').value.trim(),
            whatsapp: document.getElementById('negocio-whatsapp').value.trim(),
            instagram: document.getElementById('negocio-instagram').value.trim(),
            horario: document.getElementById('negocio-horario').value.trim(),
            web: document.getElementById('negocio-web').value.trim(),
            qr: document.getElementById('negocio-qr').checked
        };
    }

    function aplicarNegocio(n = {}) {
        document.getElementById('negocio-nombre').value = n.nombre || '';
        document.getElementById('negocio-direccion').value = n.direccion || '';
        document.getElementById('negocio-telefono').value = n.telefono || '';
        document.getElementById('negocio-whatsapp').value = n.whatsapp || '';
        document.getElementById('negocio-instagram').value = n.instagram || '';
        document.getElementById('negocio-horario').value = n.horario || '';
        document.getElementById('negocio-web').value = n.web || '';
        document.getElementById('negocio-qr').checked = n.qr !== false;
    }

    function urlContacto(negocio) {
        const web = (negocio.web || '').trim();
        if (web) return /^https?:\/\//i.test(web) ? web : 'https://' + web;
        const wa = (negocio.whatsapp || '').replace(/[^\d+]/g, '');
        if (wa) return 'https://wa.me/' + wa.replace(/^\+/, '');
        const tel = (negocio.telefono || '').trim();
        if (tel) return 'tel:' + tel.replace(/\s/g, '');
        const ig = (negocio.instagram || '').replace(/^@/, '');
        if (ig) return 'https://instagram.com/' + ig;
        return '';
    }

    function generarQrDataUrl(texto, tamano = 120) {
        if (!texto || typeof QRCode === 'undefined') return '';
        try {
            const temporal = document.createElement('div');
            temporal.style.cssText = 'position:fixed;left:-9999px;top:0;';
            document.body.appendChild(temporal);
            new QRCode(temporal, { text: texto, width: tamano, height: tamano, correctLevel: QRCode.CorrectLevel.M });
            const canvas = temporal.querySelector('canvas');
            const data = canvas ? canvas.toDataURL('image/png') : '';
            document.body.removeChild(temporal);
            return data;
        } catch (e) { return ''; }
    }

    function footerContactoHtml(negocio, qrDataUrl, paraPdf, colorTexto) {
        const partes = [];
        if (negocio.nombre) partes.push(`<strong>${escapeHtml(negocio.nombre)}</strong>`);
        if (negocio.direccion) partes.push(`📍 ${escapeHtml(negocio.direccion)}`);
        if (negocio.telefono) partes.push(`☎ ${escapeHtml(negocio.telefono)}`);
        if (negocio.whatsapp) partes.push(`WA ${escapeHtml(negocio.whatsapp)}`);
        if (negocio.horario) partes.push(`🕒 ${escapeHtml(negocio.horario)}`);
        if (negocio.instagram) partes.push(`◎ ${escapeHtml(negocio.instagram)}`);
        if (negocio.web) partes.push(`🌐 ${escapeHtml(negocio.web)}`);
        if (!partes.length && !qrDataUrl) return '';
        const estilo = paraPdf
            ? `margin-top:26px;border-top:1px solid ${colorTexto === '#d8c9ba' ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.15)'};padding-top:12px;font-family:Arial,sans-serif;font-size:8pt;color:${colorTexto || '#6b5a4e'};`
            : 'margin-top:26px;border-top:1px solid var(--border-color);padding-top:12px;font-size:0.78rem;color:var(--text-muted);';
        return `<table width="100%" cellpadding="0" cellspacing="0" style="${estilo}">
            <tr>
                <td style="vertical-align:middle;">${partes.join(' &nbsp;·&nbsp; ')}</td>
                ${qrDataUrl ? `<td width="90" style="text-align:right;vertical-align:middle;"><img src="${qrDataUrl}" width="${paraPdf ? 64 : 72}" alt="QR de contacto" style="display:inline-block;border-radius:4px;"></td>` : ''}
            </tr>
        </table>`;
    }

    // --- ESTILOS GUARDADOS ---
    function leerPresets() {
        try { return JSON.parse(localStorage.getItem(PRESETS_KEY)) || []; }
        catch (e) { return []; }
    }

    function guardarPresets(lista) {
        try { localStorage.setItem(PRESETS_KEY, JSON.stringify(lista)); return true; }
        catch (e) { return false; }
    }

    function renderizarPresets() {
        const select = document.getElementById('input-preset');
        const actual = select.value;
        select.innerHTML = '<option value="">Personalizado</option>';
        leerPresets().forEach(p => {
            const opt = document.createElement('option');
            opt.value = p.id;
            opt.textContent = p.nombre;
            select.appendChild(opt);
        });
        select.value = actual;
    }

    function aplicarPreset(id) {
        const preset = leerPresets().find(p => String(p.id) === String(id));
        if (!preset) return;
        const t = preset.tema;
        document.getElementById('input-fuente').value = FUENTES[t.fuente] ? t.fuente : 'elegante';
        document.getElementById('input-color-fondo').value = /^#[0-9a-f]{6}$/i.test(t.fondo || '') ? t.fondo : '#ffffff';
        document.getElementById('input-color-acento').value = /^#[0-9a-f]{6}$/i.test(t.acento || '') ? t.acento : '#b07d54';
        document.getElementById('input-logo-datos').value = t.logo || '';
        document.getElementById('input-logo-size').value = t.logoSize || 80;
        document.getElementById('input-logo-pos').value = t.logoPos || 'centro';
        document.getElementById('input-watermark').value = t.watermark || '';
        document.getElementById('input-watermark-opacity').value = Math.round((t.watermarkOpacity || 0.12) * 100);
        document.getElementById('watermark-value').textContent = Math.round((t.watermarkOpacity || 0.12) * 100) + '%';
        const prev = document.getElementById('logo-preview');
        if (t.logo) { prev.src = sanitizarUrl(t.logo); prev.hidden = false; }
        else prev.hidden = true;
        aplicarTema();
    }

    // --- TRADUCCIÓN DE LA INTERFAZ ---
    const I18N = {
        es: {},
        en: {
            'Configurador de Menú': 'Menu builder',
            'Idioma de la interfaz': 'Interface language',
            'Español': 'Spanish',
            'English': 'English',
            'Tipografía': 'Typography',
            'Colores': 'Colors',
            'Fondo': 'Background',
            'Acento': 'Accent',
            'Restablecer': 'Reset',
            'Estilos guardados': 'Saved styles',
            'Personalizado': 'Custom',
            '💾 Guardar estilo': '💾 Save style',
            '🗑 Borrar estilo': '🗑 Delete style',
            'Logo del local': 'Business logo',
            '⬆ Subir logo': '⬆ Upload logo',
            'Quitar': 'Remove',
            'Tamaño': 'Size',
            'Posición': 'Position',
            'Centro': 'Center',
            'Izquierda': 'Left',
            'Derecha': 'Right',
            'Marca de agua': 'Watermark',
            'Opacidad': 'Opacity',
            'Datos del local': 'Business details',
            'Nombre del local': 'Business name',
            'Dirección': 'Address',
            'Teléfono': 'Phone',
            'Instagram (usuario)': 'Instagram (username)',
            'Sitio web': 'Website',
            'Incluir QR de contacto': 'Include contact QR',
            'Plantilla PDF y vista previa': 'PDF template and preview',
            'Clásico': 'Classic',
            'Moderno': 'Modern',
            'Minimal': 'Minimal',
            'Mis menús': 'My menus',
            'Compartir y publicar': 'Share and publish',
            '📤 Publicar (JSON)': '📤 Publish (JSON)',
            '✓ Revisar menú': '✓ Check menu',
            '🔗 Enlace / QR': '🔗 Link / QR',
            '📱 Abrir menú digital': '📱 Open digital menu',
            'Biblioteca de menús': 'Menu library',
            '＋ Guardar como…': '＋ Save as…',
            '⬇ Exportar JSON': '⬇ Export JSON',
            '⬆ Importar JSON': '⬆ Import JSON',
            '✕ Nuevo menú': '✕ New menu',
            'Ayuda': 'Help',
            '▶ Repetir tutorial': '▶ Replay tutorial',
            '+ Sección': '+ Section',
            '⬇ PDF': '⬇ PDF',
            'Guardar': 'Save',
            'Nombre de sección (ej. Cafés)': 'Section name (e.g. Coffees)',
            '+ Agregar Producto': '+ Add item',
            'Producto': 'Item',
            '✕ Eliminar': '✕ Delete',
            'Nombre del Producto *': 'Item name *',
            'Descripción': 'Description',
            'Descripción del producto...': 'Item description...',
            'Precio': 'Price',
            'Tiempo (min)': 'Time (min)',
            'Ingredientes': 'Ingredients',
            'Alérgenos': 'Allergens',
            'Etiquetas': 'Tags',
            'Imagen': 'Image',
            'opcional': 'optional',
            '📁 Subir archivo': '📁 Upload file',
            '🔗 Usar URL': '🔗 Use URL',
            'Arrastrar sección': 'Drag section',
            'Subir sección': 'Move section up',
            'Bajar sección': 'Move section down',
            'Duplicar sección': 'Duplicate section',
            'Cambiar color de la sección': 'Change section color',
            'Eliminar sección': 'Delete section',
            'Arrastrar producto': 'Drag item',
            'Subir producto': 'Move item up',
            'Bajar producto': 'Move item down',
            'Duplicar producto': 'Duplicate item',
            'Eliminar producto': 'Delete item',
            'Ej. Espresso': 'e.g. Espresso',
            'Ej. leche, café, canela': 'e.g. milk, coffee, cinnamon',
            'Ej. gluten, lactosa': 'e.g. gluten, lactose',
            'Nuestro Menú': 'Our Menu',
            'Agrega secciones y productos para previsualizar el menú.': 'Add sections and items to preview the menu.',
            'Título del menú': 'Menu title',
            'Subtítulo / eslogan': 'Subtitle / tagline',
            'Ej. Carta de CapiCafe': 'e.g. CapiCafe menu',
            'Ej. Hecho con amor desde 2024': 'e.g. Made with love since 2024',
            'Ej. 3.50': 'e.g. 3.50',
            'https://...': 'https://...',
            '📷 Haz clic para elegir imagen (máx. 12 MB)': '📷 Click to choose an image (max. 12 MB)',
            'Alternar editor y vista previa': 'Toggle editor and preview',
            'Abrir tutorial interactivo': 'Open interactive tutorial',
            'Configuración del menú': 'Menu settings',
            'Ver menú': 'View menu',
            'Volver al editor': 'Back to editor',
            'Salir del tutorial': 'Skip tutorial',
            'Cerrar notificación': 'Close notification',
            'Revisa tu menú': 'Review your menu',
            'Volver a editar': 'Back to editing',
            'Exportar igualmente': 'Export anyway',
            'Entendido': 'Got it',
            'Compartir tu menú': 'Share your menu',
            'Tipo de enlace': 'Link type',
            'Estable — se actualiza al publicar': 'Stable — updates when published',
            'Permanente — se actualiza al editar (recomendado)': 'Permanent — updates as you edit (recommended)',
            'Estable — requiere subir menu-data.json': 'Stable — requires uploading menu-data.json',
            'Copia del menú actual': 'Snapshot of current menu',
            'Copiar': 'Copy',
            'Abrir menú digital': 'Open digital menu',
            '⬇ Descargar QR': '⬇ Download QR',
            'Cerrar': 'Close',
            'Empezar →': 'Start →',
            'Siguiente →': 'Next →',
            'Entendido →': 'Got it →',
            '¡Listo! Crear mi menú →': 'Done! Create my menu →'
        }
    };

    function aplicarIdioma(lang) {
        const dict = I18N[lang] || I18N.es;
        document.querySelectorAll('button, h1, h2, h3, p, span, option, .item-num, .empty-state, li').forEach(el => {
            if (el.children.length) return;
            if (!el.dataset.i18nOrig) el.dataset.i18nOrig = el.textContent.trim();
            const orig = el.dataset.i18nOrig;
            el.textContent = lang === 'es' ? orig : (dict[orig] || orig);
        });
        document.querySelectorAll('label').forEach(lbl => {
            [...lbl.childNodes].filter(n => n.nodeType === 3).forEach(n => {
                const texto = n.textContent.trim();
                if (!texto) return;
                if (!n.__i18nOrig) n.__i18nOrig = texto;
                const orig = n.__i18nOrig;
                if (dict[orig]) n.textContent = lang === 'es' ? orig : ' ' + dict[orig] + ' ';
            });
        });
        document.querySelectorAll('[placeholder]').forEach(el => {
            if (!el.dataset.i18nPh) el.dataset.i18nPh = el.placeholder;
            const orig = el.dataset.i18nPh;
            el.placeholder = lang === 'es' ? orig : (dict[orig] || orig);
        });
        document.querySelectorAll('[title]').forEach(el => {
            if (!el.dataset.i18nTitle) el.dataset.i18nTitle = el.title;
            const orig = el.dataset.i18nTitle;
            if (dict[orig]) el.title = lang === 'es' ? orig : dict[orig];
        });
        window.capicafeIdioma = lang;
        document.documentElement.lang = lang;
        try { localStorage.setItem(IDIOMA_KEY, lang); } catch (e) { /* sin almacenamiento */ }
    }

    let sectionIdCounter = 0;
    let itemIdCounter = 0;
    let sectionColorIndex = 0;
    let isLoading = true;
    let saveTimer = null;
    let cloudIdActual = '';   // id del menú en la nube (QR permanente)
    let nubeTimer = null;
    let nubeToken = 0;
    let toastTimer = null;
    let dbPromise = null;

    // ============================================================
    // UTILIDADES
    // ============================================================

    function escapeHtml(valor) {
        return String(valor ?? '').replace(/[&<>"']/g, car => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[car]);
    }

    // Versión segura para insertar dentro de atributos HTML (escapa comillas y < >).
    function urlAttr(url) {
        return escapeHtml(sanitizarUrl(url));
    }

    function sanitizarUrl(url) {
        const limpio = String(url || '').trim();
        if (!limpio) return '';
        if (/^(https?:\/\/|data:image\/|blob:|\/|\.\/|\.\.\/)/i.test(limpio)) return limpio;
        return '';
    }

    function obtenerSimbolo() {
        return escapeHtml(document.getElementById('input-simbolo').value.trim() || '$');
    }

    function obtenerPosicionSimbolo() {
        return document.getElementById('input-posicion-simbolo').value === 'despues' ? 'despues' : 'antes';
    }

    function formatearPrecio(valor) {
        const numero = String(valor || '').trim();
        if (!numero) return '';
        const simbolo = obtenerSimbolo();
        return obtenerPosicionSimbolo() === 'despues'
            ? `${escapeHtml(numero)} ${simbolo}`
            : `${simbolo}${escapeHtml(numero)}`;
    }

    function getTemplate() {
        const val = document.querySelector('input[name="template"]:checked')?.value;
        return ['clasico', 'moderno', 'minimalista'].includes(val) ? val : 'clasico';
    }

    function getTema() {
        const fuente = document.getElementById('input-fuente').value;
        return {
            fuente: FUENTES[fuente] ? fuente : 'elegante',
            fondo: document.getElementById('input-color-fondo').value || '#ffffff',
            acento: document.getElementById('input-color-acento').value || '#b07d54',
            logo: document.getElementById('input-logo-datos').value || '',
            logoSize: parseInt(document.getElementById('input-logo-size').value, 10) || 80,
            logoPos: document.getElementById('input-logo-pos').value || 'centro',
            watermark: document.getElementById('input-watermark').value.trim(),
            watermarkOpacity: (parseInt(document.getElementById('input-watermark-opacity').value, 10) || 12) / 100
        };
    }

    function esColorOscuro(hex) {
        const c = String(hex || '').replace('#', '');
        if (c.length !== 6) return false;
        const r = parseInt(c.slice(0, 2), 16);
        const g = parseInt(c.slice(2, 4), 16);
        const b = parseInt(c.slice(4, 6), 16);
        return (0.299 * r + 0.587 * g + 0.114 * b) < 140;
    }

    function aplicarTema() {
        const tema = getTema();
        const fuente = FUENTES[tema.fuente];
        // Solo afecta al menú: no se tocan las variables globales de la interfaz.
        menuCanvas.style.setProperty('--font-heading', fuente.heading);
        menuCanvas.style.setProperty('--font-body', fuente.body);
        menuCanvas.style.setProperty('--accent', tema.acento);
        menuCanvas.style.setProperty('--menu-bg', tema.fondo);
        menuCanvas.classList.toggle('fondo-oscuro', esColorOscuro(tema.fondo));

        const logoWrap = document.getElementById('menu-logo');
        const logoImg = document.getElementById('menu-logo-img');
        if (tema.logo) {
            logoImg.src = sanitizarUrl(tema.logo);
            logoImg.style.width = tema.logoSize + 'px';
            logoWrap.className = 'menu-logo logo-' + tema.logoPos;
            logoWrap.style.display = 'flex';
        } else {
            logoWrap.style.display = 'none';
        }

        const marca = document.getElementById('menu-watermark');
        marca.textContent = tema.watermark;
        marca.style.opacity = tema.watermarkOpacity;
        marca.style.display = tema.watermark ? 'block' : 'none';

        if (!isLoading) programarGuardado();
    }

    function etiquetasHtml(item, paraPdf) {
        const activas = ETIQUETAS.filter(e => (item.etiquetas || []).includes(e.id));
        if (!activas.length) return '';
        if (paraPdf) {
            const spans = activas.map(e =>
                `<span style="display:inline-block;margin:0 5px 3px 0;font-family:Arial,sans-serif;font-size:7pt;color:#6b5a4e;background:#f2ece5;border-radius:3px;padding:2px 5px;">${e.corto}</span>`
            ).join('');
            return `<tr><td colspan="2" style="padding-top:5px;">${spans}</td></tr>`;
        }
        const spans = activas.map(e =>
            `<span class="item-badge" data-tipo="${e.id}">${e.label}</span>`
        ).join('');
        return `<div class="item-badges">${spans}</div>`;
    }

    function metaHtml(item, paraPdf) {
        const partes = [];
        if (item.tiempo) partes.push(`⏱ ${escapeHtml(item.tiempo)} min`);
        if (item.ingredientes) partes.push(`🌿 ${escapeHtml(item.ingredientes)}`);
        if (item.alergenos) partes.push(`⚠ Alérgenos: ${escapeHtml(item.alergenos)}`);
        if (!partes.length) return '';
        if (paraPdf) {
            return `<tr><td colspan="2" style="font-family:Arial,sans-serif;font-size:7.5pt;color:#8c7b6e;padding-top:3px;">${partes.join(' · ')}</td></tr>`;
        }
        return `<div class="menu-item-meta">${partes.map(p => `<span>${p}</span>`).join('')}</div>`;
    }

    function setSaveStatus(texto, tipo) {
        saveStatusEl.textContent = texto;
        saveStatusEl.className = 'save-status' + (tipo ? ' ' + tipo : '');
    }

    function ocultarToast() {
        const toast = document.getElementById('toast');
        toast.classList.remove('visible');
        setTimeout(() => toast.classList.add('hidden'), 240);
    }

    function mostrarToast(mensaje, opciones = {}) {
        const toast = document.getElementById('toast');
        const msgEl = document.getElementById('toast-msg');
        const actionBtn = document.getElementById('toast-action');

        clearTimeout(toastTimer);
        msgEl.textContent = mensaje;

        if (opciones.actionLabel && typeof opciones.onAction === 'function') {
            actionBtn.textContent = opciones.actionLabel;
            actionBtn.classList.remove('hidden');
            actionBtn.onclick = () => { ocultarToast(); opciones.onAction(); };
        } else {
            actionBtn.classList.add('hidden');
            actionBtn.onclick = null;
        }

        toast.classList.remove('hidden');
        requestAnimationFrame(() => toast.classList.add('visible'));
        toastTimer = setTimeout(ocultarToast, opciones.duration || 6000);
    }

    function eliminarConDeshacer(elemento, mensaje) {
        const padre = elemento.parentNode;
        const siguiente = elemento.nextSibling;
        elemento.remove();
        window.actualizarPreview();
        mostrarToast(mensaje, {
            actionLabel: 'Deshacer',
            duration: 7000,
            onAction: () => {
                const referencia = siguiente && siguiente.parentNode === padre ? siguiente : null;
                padre.insertBefore(elemento, referencia);
                window.actualizarPreview();
                mostrarToast('Acción deshecha');
            }
        });
    }

    // ============================================================
    // FUNCIONES PÚBLICAS (usadas desde los atributos onclick)
    // ============================================================

    window.actualizarTitulo = function () {
        const titulo = document.getElementById('input-menu-title').value || 'Nuestro Menú';
        const subtitulo = document.getElementById('input-menu-subtitle').value;
        document.getElementById('preview-title').textContent = titulo;
        const subEl = document.getElementById('preview-subtitle');
        subEl.textContent = subtitulo;
        subEl.style.display = subtitulo ? 'block' : 'none';
        if (!isLoading) programarGuardado();
    };

    window.eliminarSeccion = function (secId) {
        const sec = document.getElementById(`section-${secId}`);
        if (sec) eliminarConDeshacer(sec, 'Sección eliminada');
    };

    window.toggleSeccion = function (secId) {
        const sec = document.getElementById(`section-${secId}`);
        if (!sec) return;
        const arrow = sec.querySelector('.section-arrow');
        const isCollapsed = sec.classList.toggle('collapsed');
        arrow.style.transform = isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)';
        sec.querySelector('.section-header').setAttribute('aria-expanded', String(!isCollapsed));
    };

    window.eliminarItem = function (itemId) {
        const form = document.getElementById(`form-${itemId}`);
        if (form) eliminarConDeshacer(form, 'Producto eliminado');
    };

    window.agregarItemASeccion = function (secId) {
        const container = document.querySelector(`#section-${secId} .section-items`);
        if (!container) return;
        const form = crearFormularioItem(null, secId);
        container.appendChild(form);
        window.actualizarPreview();
        if (window.innerWidth <= 700) form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    window.actualizarPreview = function () {
        renderizarPreview(recolectarDatos());
        if (!isLoading) programarGuardado();
    };

    window.toggleImageMode = function (itemId) {
        const form = document.getElementById(`form-${itemId}`);
        if (!form) return;
        const urlGroup = form.querySelector('.img-url-group');
        const uploadGroup = form.querySelector('.img-upload-group');
        const isUrl = urlGroup.style.display !== 'none';
        urlGroup.style.display = isUrl ? 'none' : 'block';
        uploadGroup.style.display = isUrl ? 'block' : 'none';
        form.querySelector('.btn-toggle-img').textContent = isUrl ? '🔗 Usar URL' : '📁 Subir archivo';
    };

    function comprimirImagen(file) {
        return new Promise((resolve, reject) => {
            if (!file.type.startsWith('image/')) return reject(new Error('El archivo debe ser una imagen'));
            if (file.size > 12 * 1024 * 1024) return reject(new Error('La imagen supera los 12 MB'));
            const reader = new FileReader();
            reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
            reader.onload = e => {
                const img = new Image();
                img.onload = () => {
                    const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
                    const w = Math.max(1, Math.round(img.width * scale));
                    const h = Math.max(1, Math.round(img.height * scale));
                    const canvas = document.createElement('canvas');
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, w, h);
                    ctx.drawImage(img, 0, 0, w, h);
                    resolve(canvas.toDataURL('image/jpeg', 0.78));
                };
                img.onerror = () => reject(new Error('Formato de imagen no válido'));
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    window.handleImageUpload = async function (itemId, input) {
        const file = input.files && input.files[0];
        if (!file) return;
        try {
            const dataUrl = await comprimirImagen(file);
            const form = document.getElementById(`form-${itemId}`);
            if (!form) return;
            form.querySelector('.input-imagen-b64').value = dataUrl;
            form.querySelector('.img-url-group').style.display = 'none';
            form.querySelector('.img-upload-group').style.display = 'block';
            form.querySelector('.btn-toggle-img').textContent = '🔗 Usar URL';
            const preview = form.querySelector('.img-upload-preview');
            preview.src = dataUrl;
            preview.style.display = 'block';
            window.actualizarPreview();
            mostrarToast('Imagen optimizada y agregada');
        } catch (err) {
            mostrarToast(err.message);
            input.value = '';
        }
    };

    function moverElemento(elemento, direccion, selector) {
        if (!elemento) return;
        const hermano = direccion < 0 ? elemento.previousElementSibling : elemento.nextElementSibling;
        if (!hermano || !hermano.matches(selector)) return;
        if (direccion < 0) elemento.parentNode.insertBefore(elemento, hermano);
        else elemento.parentNode.insertBefore(hermano, elemento);
        window.actualizarPreview();
    }

    window.moverSeccion = function (secId, direccion) {
        moverElemento(document.getElementById(`section-${secId}`), direccion, '.section-block');
    };

    window.moverItem = function (itemId, direccion) {
        moverElemento(document.getElementById(`form-${itemId}`), direccion, '.item-form');
    };

    window.duplicarSeccion = function (secId) {
        const sec = document.getElementById(`section-${secId}`);
        if (!sec) return;
        const datos = leerSeccion(sec);
        const copia = crearSeccion({
            ...datos,
            nombre: datos.nombre ? datos.nombre + ' (copia)' : ''
        });
        sec.parentNode.insertBefore(copia, sec.nextSibling);
        window.actualizarPreview();
        mostrarToast('Sección duplicada');
    };

    window.duplicarItem = function (itemId) {
        const form = document.getElementById(`form-${itemId}`);
        if (!form) return;
        const sec = form.closest('.section-block');
        if (!sec) return;
        const copia = crearFormularioItem({ ...leerItem(form), nombre: (leerItem(form).nombre || '') + ' (copia)' }, sec.id.replace('section-', ''));
        form.parentNode.insertBefore(copia, form.nextSibling);
        window.actualizarPreview();
        mostrarToast('Producto duplicado');
    };

    window.cambiarColorSeccion = function (secId) {
        const sec = document.getElementById(`section-${secId}`);
        if (!sec) return;
        const actual = parseInt(sec.dataset.colorIdx) || 0;
        const siguiente = (actual + 1) % SECTION_COLORS.length;
        const color = SECTION_COLORS[siguiente];
        sec.dataset.colorIdx = String(siguiente);
        sec.style.cssText = `--sec-bg:${color.bg};--sec-accent:${color.accent};--sec-border:${color.border};`;
        window.actualizarPreview();
    };

    // ============================================================
    // LÓGICA INTERNA
    // ============================================================

    function obtenerImagenItem(form) {
        const urlGroup = form.querySelector('.img-url-group');
        if (urlGroup && urlGroup.style.display !== 'none') {
            return { tipo: 'url', valor: sanitizarUrl(form.querySelector('.input-imagen-url').value) };
        }
        return { tipo: 'b64', valor: form.querySelector('.input-imagen-b64').value.trim() };
    }

    function leerItem(form) {
        const img = obtenerImagenItem(form);
        return {
            nombre: form.querySelector('.input-nombre').value.trim(),
            descripcion: form.querySelector('.input-desc').value.trim(),
            precio: form.querySelector('.input-precio').value.trim(),
            tiempo: form.querySelector('.input-tiempo').value.trim(),
            ingredientes: form.querySelector('.input-ingredientes').value.trim(),
            alergenos: form.querySelector('.input-alergenos').value.trim(),
            etiquetas: [...form.querySelectorAll('.input-etiqueta:checked')].map(c => c.value),
            imagen_url: img.tipo === 'url' ? img.valor : '',
            imagen_b64: img.tipo === 'b64' ? img.valor : '',
        };
    }

    function leerSeccion(sec) {
        return {
            nombre: sec.querySelector('.input-section-name').value.trim(),
            colorIdx: parseInt(sec.dataset.colorIdx) || 0,
            items: [...sec.querySelectorAll('.item-form')].map(leerItem)
        };
    }

    function recolectarDatos() {
        return [...itemsContainer.querySelectorAll('.section-block')].map(leerSeccion);
    }

    function construirDatos() {
        return {
            version: 1,
            guardadoEn: new Date().toISOString(),
            cloudId: cloudIdActual,
            titulo: document.getElementById('input-menu-title').value,
            subtitulo: document.getElementById('input-menu-subtitle').value,
            template: getTemplate(),
            moneda: {
                codigo: document.getElementById('input-moneda').value,
                simbolo: document.getElementById('input-simbolo').value,
                posicion: obtenerPosicionSimbolo()
            },
            tema: getTema(),
            negocio: getNegocio(),
            secciones: recolectarDatos()
        };
    }

    function crearFormularioItem(datosPrevios = null, secId = null) {
        const id = itemIdCounter++;
        const formDiv = document.createElement('div');
        formDiv.className = 'item-form';
        formDiv.id = `form-${id}`;
        formDiv.dataset.sectionId = secId;

        const imgUrl = datosPrevios?.imagen_url || '';
        const imgB64 = datosPrevios?.imagen_b64 || '';
        const startInUrl = !imgB64;
        const etiquetasPrevias = datosPrevios?.etiquetas || [];

        formDiv.innerHTML = `
            <div class="item-form-header">
                <span class="drag-handle" draggable="true" title="Arrastra para reordenar" aria-label="Arrastrar producto">☰</span>
                <span class="item-num">Producto</span>
                <div class="item-header-actions">
                    <button type="button" class="btn-mini" onclick="moverItem(${id},-1)" title="Subir producto" aria-label="Subir producto">↑</button>
                    <button type="button" class="btn-mini" onclick="moverItem(${id},1)" title="Bajar producto" aria-label="Bajar producto">↓</button>
                    <button type="button" class="btn-mini" onclick="duplicarItem(${id})" title="Duplicar producto" aria-label="Duplicar producto">⧉</button>
                    <button type="button" class="btn-remove" onclick="eliminarItem(${id})" aria-label="Eliminar producto">✕</button>
                </div>
            </div>
            <div class="form-group">
                <label>Nombre del Producto *</label>
                <input type="text" class="input-nombre" maxlength="90" value="${escapeHtml(datosPrevios?.nombre || '')}" placeholder="Ej. Espresso" oninput="actualizarPreview()">
            </div>
            <div class="form-group">
                <label>Descripción</label>
                <textarea class="input-desc" rows="2" maxlength="300" placeholder="Descripción del producto..." oninput="actualizarPreview()">${escapeHtml(datosPrevios?.descripcion || '')}</textarea>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Precio</label>
                    <input type="text" class="input-precio" maxlength="14" inputmode="decimal" value="${escapeHtml(datosPrevios?.precio || '')}" placeholder="3.50" oninput="actualizarPreview()">
                </div>
                <div class="form-group">
                    <label>Tiempo (min)</label>
                    <input type="text" class="input-tiempo" maxlength="6" inputmode="numeric" value="${escapeHtml(datosPrevios?.tiempo || '')}" placeholder="5" oninput="actualizarPreview()">
                </div>
            </div>
            <div class="form-group">
                <label>Ingredientes</label>
                <input type="text" class="input-ingredientes" maxlength="160" value="${escapeHtml(datosPrevios?.ingredientes || '')}" placeholder="Ej. leche, café, canela" oninput="actualizarPreview()">
            </div>
            <div class="form-group">
                <label>Alérgenos <span class="optional-tag">opcional</span></label>
                <input type="text" class="input-alergenos" maxlength="120" value="${escapeHtml(datosPrevios?.alergenos || '')}" placeholder="Ej. gluten, lactosa" oninput="actualizarPreview()">
            </div>
            <div class="form-group">
                <label>Etiquetas <span class="optional-tag">opcional</span></label>
                <div class="tag-chips">
                    ${ETIQUETAS.map(e => `<label class="tag-chip"><input type="checkbox" class="input-etiqueta" value="${e.id}" ${etiquetasPrevias.includes(e.id) ? 'checked' : ''} onchange="actualizarPreview()"><span>${e.label}</span></label>`).join('')}
                </div>
            </div>
            <div class="form-group imagen-group">
                <div class="img-label-row">
                    <label>Imagen <span class="optional-tag">opcional</span></label>
                    <button type="button" class="btn-toggle-img" onclick="toggleImageMode(${id})">${startInUrl ? '📁 Subir archivo' : '🔗 Usar URL'}</button>
                </div>
                <div class="img-url-group" style="display:${startInUrl ? 'block' : 'none'}">
                    <input type="text" class="input-imagen-url" maxlength="500" value="${escapeHtml(imgUrl)}" placeholder="https://..." oninput="actualizarPreview()">
                </div>
                <div class="img-upload-group" style="display:${startInUrl ? 'none' : 'block'}">
                    <input type="hidden" class="input-imagen-b64" value="${escapeHtml(imgB64)}">
                    <label class="upload-area">
                        <input type="file" accept="image/*" onchange="handleImageUpload(${id}, this)">
                        <span>📷 Haz clic para elegir imagen (máx. 12 MB)</span>
                        <img class="img-upload-preview" src="${urlAttr(imgB64)}" style="display:${imgB64 ? 'block' : 'none'}" alt="Vista previa de la imagen">
                    </label>
                </div>
            </div>
        `;
        return formDiv;
    }

    function crearSeccion(datosPrevios = null) {
        const secId = sectionIdCounter++;
        const colorIdx = (datosPrevios?.colorIdx ?? sectionColorIndex++) % SECTION_COLORS.length;
        const color = SECTION_COLORS[colorIdx];

        const secDiv = document.createElement('div');
        secDiv.className = 'section-block';
        secDiv.id = `section-${secId}`;
        secDiv.dataset.colorIdx = colorIdx;
        secDiv.style.cssText = `--sec-bg:${color.bg};--sec-accent:${color.accent};--sec-border:${color.border};`;

        secDiv.innerHTML = `
            <div class="section-header" role="button" tabindex="0" aria-expanded="true" onclick="toggleSeccion(${secId})" onkeydown="if(event.target===event.currentTarget&&(event.key==='Enter'||event.key===' ')){event.preventDefault();toggleSeccion(${secId})}">
                <span class="drag-handle section-drag" draggable="true" title="Arrastra para reordenar" aria-label="Arrastrar sección" onclick="event.stopPropagation()">☰</span>
                <span class="section-arrow">▼</span>
                <input type="text" class="input-section-name" maxlength="70" value="${escapeHtml(datosPrevios?.nombre || '')}"
                    placeholder="Nombre de sección (ej. Cafés)"
                    oninput="actualizarPreview()" onclick="event.stopPropagation()" aria-label="Nombre de la sección">
                <div class="section-header-actions">
                    <button type="button" class="btn-mini" onclick="event.stopPropagation();moverSeccion(${secId},-1)" title="Subir sección" aria-label="Subir sección">↑</button>
                    <button type="button" class="btn-mini" onclick="event.stopPropagation();moverSeccion(${secId},1)" title="Bajar sección" aria-label="Bajar sección">↓</button>
                    <button type="button" class="btn-mini" onclick="event.stopPropagation();duplicarSeccion(${secId})" title="Duplicar sección" aria-label="Duplicar sección">⧉</button>
                    <button type="button" class="btn-mini" onclick="event.stopPropagation();cambiarColorSeccion(${secId})" title="Cambiar color" aria-label="Cambiar color de la sección">🎨</button>
                    <button type="button" class="btn-remove-section" onclick="event.stopPropagation();eliminarSeccion(${secId})" title="Eliminar sección" aria-label="Eliminar sección">✕</button>
                </div>
            </div>
            <div class="section-body">
                <div class="section-items"></div>
                <button type="button" class="btn-add-item-in-section" onclick="agregarItemASeccion(${secId})">+ Agregar Producto</button>
            </div>
        `;

        const container = secDiv.querySelector('.section-items');
        if (datosPrevios?.items?.length) {
            datosPrevios.items.forEach(item => container.appendChild(crearFormularioItem(item, secId)));
        } else {
            setTimeout(() => container.appendChild(crearFormularioItem(null, secId)), 0);
        }

        itemsContainer.appendChild(secDiv);
        return secDiv;
    }

    function getItemImagen(item) {
        return item.imagen_b64 || item.imagen_url || '';
    }

    function renderizarPreview(secciones) {
        previewList.innerHTML = '';
        const validas = secciones.filter(s => s.nombre || s.items.some(i => i.nombre));
        if (!validas.length) {
            previewList.innerHTML = '<div class="empty-state">Agrega secciones y productos para previsualizar el menú.</div>';
            return;
        }

        validas.forEach(sec => {
            const color = SECTION_COLORS[sec.colorIdx % SECTION_COLORS.length];
            const secEl = document.createElement('div');
            secEl.className = 'preview-section';

            let html = '';
            if (sec.nombre) {
                html += `<div class="preview-section-title" style="--sec-accent:${color.accent}">
                    <span>${escapeHtml(sec.nombre)}</span>
                    <div class="preview-section-line" style="background:${color.border}"></div>
                </div>`;
            }

            sec.items.filter(i => i.nombre).forEach(item => {
                const img = getItemImagen(item);
                const precio = formatearPrecio(item.precio);
                html += `<div class="menu-item">
                    <div class="menu-item-content">
                        <div class="menu-item-header">
                            <h4 class="menu-item-name">${escapeHtml(item.nombre)}</h4>
                            ${precio ? `<span class="menu-item-price" style="color:${color.accent}">${precio}</span>` : ''}
                        </div>
                        ${item.descripcion ? `<p class="menu-item-desc">${escapeHtml(item.descripcion)}</p>` : ''}
                        ${etiquetasHtml(item, false)}
                        ${metaHtml(item, false)}
                    </div>
                    ${img ? `<img src="${urlAttr(img)}" class="menu-item-img" onerror="this.style.display='none'" alt="">` : ''}
                </div>`;
            });

            secEl.innerHTML = html;
            previewList.appendChild(secEl);
        });
    }

    // ============================================================
    // PERSISTENCIA (IndexedDB con respaldo en localStorage)
    // ============================================================

    function openDB() {
        if (dbPromise) return dbPromise;
        dbPromise = new Promise((resolve, reject) => {
            if (!window.indexedDB) return reject(new Error('IndexedDB no disponible'));
            const req = indexedDB.open('capicafe_db', 1);
            req.onupgradeneeded = () => {
                if (!req.result.objectStoreNames.contains('menus')) req.result.createObjectStore('menus');
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
        return dbPromise;
    }

    async function idbSet(clave, valor) {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction('menus', 'readwrite');
            tx.objectStore('menus').put(valor, clave);
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error);
        });
    }

    async function idbGet(clave) {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction('menus', 'readonly');
            const req = tx.objectStore('menus').get(clave);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async function idbKeys() {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const req = db.transaction('menus', 'readonly').objectStore('menus').getAllKeys();
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async function idbDelete(clave) {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction('menus', 'readwrite');
            tx.objectStore('menus').delete(clave);
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error);
        });
    }

    // ============================================================
    // ENLACE COMPARTIBLE / MENÚ DIGITAL
    // ============================================================

    function datosCompartibles(datos) {
        const tema = { ...(datos.tema || {}) };
        const logoLargo = (tema.logo || '').length > 3500;
        if (logoLargo) tema.logo = '';
        return {
            v: 1,
            t: datos.titulo, st: datos.subtitulo, tp: datos.template, mo: datos.moneda, th: tema, ne: datos.negocio || {},
            se: datos.secciones.map(sec => ({
                n: sec.nombre, c: sec.colorIdx,
                it: sec.items.map(i => ({
                    n: i.nombre, d: i.descripcion, p: i.precio, t: i.tiempo,
                    g: i.ingredientes, a: i.alergenos, e: i.etiquetas, u: i.imagen_url
                }))
            })),
            logoOmitido: logoLargo
        };
    }

    function generarUrlMenu(datos, tipo = 'snapshot') {
        const base = location.href.split('#')[0].replace(/index\.html$/i, '');
        if (tipo === 'estable') return base + 'menu.html';
        if (tipo === 'cloud' && cloudIdActual) return base + 'menu.html#id=' + cloudIdActual;
        const codigo = LZString.compressToEncodedURIComponent(JSON.stringify(datosCompartibles(datos)));
        return base + 'menu.html#m=' + codigo;
    }

    function decodificarMenu(codigo) {
        const obj = JSON.parse(LZString.decompressFromEncodedURIComponent(codigo));
        return {
            version: 1,
            titulo: obj.t || 'Nuestro Menú',
            subtitulo: obj.st || '',
            template: ['clasico', 'moderno', 'minimalista'].includes(obj.tp) ? obj.tp : 'clasico',
            moneda: obj.mo || { codigo: 'USD', simbolo: '$', posicion: 'antes' },
            tema: obj.th || {},
            negocio: obj.ne || {},
            secciones: (obj.se || []).map(sec => ({
                nombre: sec.n || '',
                colorIdx: sec.c || 0,
                items: (sec.it || []).map(i => ({
                    nombre: i.n || '', descripcion: i.d || '', precio: i.p || '', tiempo: i.t || '',
                    ingredientes: i.g || '', alergenos: i.a || '', etiquetas: i.e || [],
                    imagen_url: i.u || '', imagen_b64: ''
                }))
            }))
        };
    }

    // ---------- Nube (Firebase) ----------
    function esperarCloud() {
        return new Promise((resolve, reject) => {
            if (window.CapiCloud) return resolve(window.CapiCloud);
            if (window.CapiCloudError) return reject(window.CapiCloudError);
            const t = setTimeout(() => reject(new Error('timeout')), 8000);
            window.addEventListener('capicloud', () => { clearTimeout(t); resolve(window.CapiCloud); }, { once: true });
            window.addEventListener('capicloud-error', () => { clearTimeout(t); reject(window.CapiCloudError); }, { once: true });
        });
    }

    const LIMITE_NUBE = 900000;

    // Sube el menú actual. Devuelve { id, sinImagenes }.
    async function sincronizarNube() {
        const cloud = await esperarCloud();
        const datos = construirDatos();
        delete datos.cloudId;
        delete datos.guardadoEn;
        datos.actualizadoEn = new Date().toISOString();

        let payload = LZString.compressToBase64(JSON.stringify(datos));
        let sinImagenes = false;
        if (payload.length > LIMITE_NUBE) {
            datos.secciones = datos.secciones.map(sec => ({
                ...sec, items: sec.items.map(i => ({ ...i, imagen_b64: '' }))
            }));
            if (datos.tema && /^data:/i.test(datos.tema.logo || '')) datos.tema.logo = '';
            payload = LZString.compressToBase64(JSON.stringify(datos));
            sinImagenes = true;
            if (payload.length > LIMITE_NUBE) throw new Error('demasiado-grande');
        }

        let id;
        try {
            id = await cloud.publicar(payload, cloudIdActual);
        } catch (e) {
            // Si el menú era de otra sesión (otro navegador/dispositivo), se crea uno nuevo.
            if (cloudIdActual && e && e.code === 'permission-denied') {
                id = await cloud.publicar(payload, '');
            } else {
                throw e;
            }
        }
        if (id !== cloudIdActual) {
            cloudIdActual = id;
            programarGuardado();
        }
        return { id, sinImagenes };
    }

    // Tras editar un menú ya publicado, actualiza la nube sin que el usuario haga nada.
    function programarSyncNube() {
        if (!cloudIdActual || isLoading) return;
        clearTimeout(nubeTimer);
        nubeTimer = setTimeout(async () => {
            if (!navigator.onLine) return;
            try {
                await sincronizarNube();
                setSaveStatus('✓ Guardado y QR actualizado', 'ok');
            } catch (e) {
                setSaveStatus('⚠ Guardado aquí; no se pudo actualizar el QR en línea', 'warn');
            }
        }, 4000);
    }

    function mensajeErrorNube(e) {
        if (e && e.message === 'demasiado-grande') return 'El menú es demasiado grande para publicarlo. Usa imágenes por URL en lugar de subirlas.';
        if (e && e.code === 'permission-denied') return 'Firebase rechazó la publicación (revisa las reglas de Firestore y que el acceso Anónimo esté activo).';
        if (!navigator.onLine) return 'Sin conexión: conéctate a internet para generar el QR permanente.';
        return 'No se pudo conectar con Firebase. Revisa tu conexión e inténtalo de nuevo.';
    }

    async function actualizarContenidoCompartir() {
        const tipo = document.getElementById('share-tipo').value;
        const token = ++nubeToken;
        const urlInput = document.getElementById('share-url');
        const qr = document.getElementById('share-qr');
        const nota = document.getElementById('share-note');
        const datos = construirDatos();
        const notas = [];

        if (tipo === 'cloud') {
            urlInput.value = '';
            qr.innerHTML = '';
            nota.textContent = 'Publicando tu menú…';
            try {
                clearTimeout(nubeTimer);
                const r = await sincronizarNube();
                if (token !== nubeToken) return;
                if (r.sinImagenes) notas.push('Las imágenes subidas desde archivo no caben; usa imágenes por URL.');
                notas.push('Este QR es permanente: se actualiza solo cuando editas tu menú (con internet).');
            } catch (e) {
                if (token === nubeToken) nota.textContent = mensajeErrorNube(e);
                return;
            }
        }

        const url = generarUrlMenu(datos, tipo);
        urlInput.value = url;
        qr.innerHTML = '';
        try {
            new QRCode(qr, {
                text: url, width: 180, height: 180,
                colorDark: '#2c1e16', colorLight: '#ffffff',
                correctLevel: QRCode.CorrectLevel.M
            });
        } catch (e) { /* QR opcional */ }

        if (tipo === 'estable') {
            notas.push('Este QR siempre apunta a menu.html. Publica el JSON y súbelo al repo para actualizar lo que muestra.');
        } else if (tipo === 'snapshot') {
            const compacto = datosCompartibles(datos);
            if (compacto.logoOmitido) notas.push('El logo subido no se incluye en el enlace (usa una URL de imagen).');
            if (url.length > 7000) notas.push('El enlace es muy largo: puede fallar en algunos navegadores. Usa el tipo Permanente.');
            if (!notas.length) notas.push('Copia fija: si editas el menú, este QR no cambia. Para un QR que se actualice solo, usa Permanente.');
        }
        nota.textContent = notas.join(' ');
    }

    function abrirModalCompartir() {
        actualizarContenidoCompartir();
        document.getElementById('share-modal').classList.remove('hidden');
    }

    function publicarMenu() {
        const datos = construirDatos();
        datos.actualizadoEn = new Date().toISOString();
        const blob = new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = 'menu-data.json';
        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();
        URL.revokeObjectURL(url);
        mostrarToast('Sube menu-data.json al repo para actualizar tu QR estable', { duration: 10000 });
    }

    function programarGuardado() {
        clearTimeout(saveTimer);
        setSaveStatus('● Guardando…', 'saving');
        saveTimer = setTimeout(() => guardarEnStorage(), 600);
    }

    async function guardarEnStorage() {
        clearTimeout(saveTimer);
        const datos = construirDatos();
        try {
            await idbSet('draft', datos);
            setSaveStatus('✓ Guardado automáticamente', 'ok');
        } catch (e) {
            setSaveStatus('⚠ Guardado solo en este navegador', 'warn');
        }

        // Espejo en localStorage: útil si IndexedDB no está disponible o cambia de origen.
        try {
            localStorage.setItem('capicafe_draft', JSON.stringify(datos));
        } catch (e) {
            try {
                localStorage.setItem('capicafe_draft', JSON.stringify({
                    ...datos,
                    __sinImagenes: true,
                    secciones: datos.secciones.map(sec => ({
                        ...sec,
                        items: sec.items.map(i => ({ ...i, imagen_b64: '' }))
                    }))
                }));
            } catch (e2) { /* sin espacio */ }
        }
        programarSyncNube();
        return true;
    }

    function aplicarTemplateUI(val) {
        document.querySelectorAll('.template-opt').forEach(opt => {
            opt.classList.toggle('active', opt.dataset.template === val);
        });
        menuCanvas.className = 'menu-canvas template-' + val;
    }

    function aplicarDatos(datos) {
        cloudIdActual = /^[A-Za-z0-9_-]{6,40}$/.test(datos.cloudId || '') ? datos.cloudId : '';
        document.getElementById('input-menu-title').value = datos.titulo ?? 'Nuestro Menú';
        document.getElementById('input-menu-subtitle').value = datos.subtitulo ?? '';

        if (datos.moneda) {
            const selector = document.getElementById('input-moneda');
            selector.value = Object.prototype.hasOwnProperty.call(MONEDAS, datos.moneda.codigo) ? datos.moneda.codigo : 'custom';
            document.getElementById('input-simbolo').value = datos.moneda.simbolo ?? '$';
            document.getElementById('input-posicion-simbolo').value = datos.moneda.posicion === 'despues' ? 'despues' : 'antes';
        }

        if (datos.tema) {
            const t = datos.tema;
            document.getElementById('input-fuente').value = FUENTES[t.fuente] ? t.fuente : 'elegante';
            document.getElementById('input-color-fondo').value = /^#[0-9a-f]{6}$/i.test(t.fondo || '') ? t.fondo : '#ffffff';
            document.getElementById('input-color-acento').value = /^#[0-9a-f]{6}$/i.test(t.acento || '') ? t.acento : '#b07d54';
            document.getElementById('input-logo-datos').value = t.logo || '';
            document.getElementById('input-logo-size').value = t.logoSize || 80;
            document.getElementById('input-logo-pos').value = ['centro', 'izquierda', 'derecha'].includes(t.logoPos) ? t.logoPos : 'centro';
            document.getElementById('input-watermark').value = t.watermark || '';
            document.getElementById('input-watermark-opacity').value = Math.round((t.watermarkOpacity || 0.12) * 100);
            document.getElementById('watermark-value').textContent = Math.round((t.watermarkOpacity || 0.12) * 100) + '%';
            const logoPrev = document.getElementById('logo-preview');
            if (t.logo) { logoPrev.src = sanitizarUrl(t.logo); logoPrev.hidden = false; }
            else { logoPrev.hidden = true; }
        }
        aplicarTema();
        aplicarNegocio(datos.negocio || {});

        const template = ['clasico', 'moderno', 'minimalista'].includes(datos.template) ? datos.template : 'clasico';
        const radio = document.querySelector(`input[name="template"][value="${template}"]`);
        if (radio) radio.checked = true;
        aplicarTemplateUI(template);

        window.actualizarTitulo();
        itemsContainer.innerHTML = '';

        if (datos.secciones?.length) datos.secciones.forEach(sec => crearSeccion(sec));
        else crearSeccion();

        if (datos.__sinImagenes) {
            setTimeout(() => mostrarToast('Este borrador se guardó sin imágenes por falta de espacio', { duration: 8000 }), 500);
        }
    }

    async function cargarDatosGuardados() {
        isLoading = true;

        if (location.hash.indexOf('#m=') === 0) {
            try {
                const compartido = decodificarMenu(location.hash.slice(3));
                aplicarDatos(compartido);
                isLoading = false;
                renderizarPreview(recolectarDatos());
                setSaveStatus('✓ Menú compartido cargado', 'ok');
                mostrarToast('Menú compartido cargado. Ya puedes editarlo.');
                await renderizarBiblioteca();
                return;
            } catch (e) { /* enlace inválido: se ignora */ }
        }

        let datos = null;
        try {
            datos = await idbGet('draft');
        } catch (e) { /* sin IndexedDB */ }

        if (!datos) {
            try {
                const raw = localStorage.getItem('capicafe_draft');
                if (raw) datos = JSON.parse(raw);
            } catch (e) { /* borrador corrupto */ }
        }

        if (datos) {
            aplicarDatos(datos);
            setSaveStatus('✓ Borrador recuperado', 'ok');
        } else {
            crearSeccion();
            aplicarTema();
            setSaveStatus('● Listo para editar');
        }

        isLoading = false;
        renderizarPreview(recolectarDatos());
        await renderizarBiblioteca();
    }

    // ============================================================
    // BIBLIOTECA DE MENÚS
    // ============================================================

    async function renderizarBiblioteca() {
        const contenedor = document.getElementById('lista-menus');
        try {
            const claves = (await idbKeys()).filter(k => k.indexOf('menu_') === 0);
            const guardados = [];
            for (const clave of claves) {
                const valor = await idbGet(clave);
                if (valor) guardados.push({ id: clave, ...valor });
            }
            guardados.sort((a, b) => new Date(b.guardadoEn) - new Date(a.guardadoEn));
            contenedor.innerHTML = '';
            if (!guardados.length) {
                contenedor.innerHTML = '<div class="lista-vacia">Aún no hay menús guardados aquí.</div>';
                return;
            }
            guardados.forEach(menu => {
                const fila = document.createElement('div');
                fila.className = 'menu-guardado';
                const fecha = new Date(menu.guardadoEn).toLocaleDateString();
                fila.innerHTML = `<span class="menu-guardado-nombre">${escapeHtml(menu.nombre)}</span>
                    <span class="menu-guardado-fecha">${escapeHtml(fecha)}</span>
                    <button type="button" class="btn-mini" data-cargar="${escapeHtml(menu.id)}" title="Cargar menú" aria-label="Cargar menú">↺</button>
                    <button type="button" class="btn-mini" data-borrar="${escapeHtml(menu.id)}" title="Eliminar menú" aria-label="Eliminar menú">✕</button>`;
                contenedor.appendChild(fila);
            });
        } catch (e) {
            contenedor.innerHTML = '<div class="lista-vacia">Biblioteca no disponible en este navegador.</div>';
        }
    }

    // ============================================================
    // GENERACIÓN PDF
    // ============================================================

    function generarHTMLParaPDF(secciones) {
        const titulo = document.getElementById('input-menu-title').value || 'Nuestro Menú';
        const subtitulo = document.getElementById('input-menu-subtitle').value || '';
        const validas = secciones.filter(s => s.nombre || s.items.some(i => i.nombre));
        const template = getTemplate();

        if (template === 'moderno') return pdfModerno(titulo, subtitulo, validas);
        if (template === 'minimalista') return pdfMinimalista(titulo, subtitulo, validas);
        return pdfClasico(titulo, subtitulo, validas);
    }

    function logoPdfHtml(tema, template) {
        if (!tema.logo) return '';
        const alineacion = tema.logoPos === 'izquierda' ? 'left' : tema.logoPos === 'derecha' ? 'right' : 'center';
        const ancho = Math.min(Math.max(tema.logoSize, 40), 180);
        const radio = template === 'minimalista' ? '0' : template === 'moderno' ? '6px' : '8px';
        return `<tr><td style="text-align:${alineacion};padding-bottom:16px;">
            <img src="${urlAttr(tema.logo)}" width="${ancho}" style="max-width:${ancho}px;height:auto;border-radius:${radio};display:inline-block;" crossorigin="anonymous">
        </td></tr>`;
    }

    function estilosPdf(tema) {
        const oscuro = esColorOscuro(tema.fondo);
        const texto = oscuro ? '#ffffff' : '#2c1e16';
        const mutado = oscuro ? '#d8c9ba' : '#6b5a4e';
        const borde = oscuro ? 'rgba(255,255,255,0.28)' : '#dddddd';
        return `<style>
            [style*="background:white"], [style*="background:#1a1a2e"] { background: transparent !important; }
            [style*="font-family:Georgia"] { font-family: ${FUENTES[tema.fuente].heading} !important; }
            [style*="font-family:Arial"] { font-family: ${FUENTES[tema.fuente].body} !important; }
            .pdf-titulo { color: ${texto} !important; }
            .pdf-subtitulo { color: ${tema.acento} !important; }
            [style*="color:#2c1e16"], [style*="color:#111"] { color: ${texto} !important; }
            [style*="color:#6b5a4e"], [style*="color:#8c7b6e"], [style*="color:#999"], [style*="color:#888"] { color: ${mutado} !important; }
            [style*="border-bottom:1px dotted"], [style*="border-top:1px solid #ccc"] { border-color: ${borde} !important; }
        </style>`;
    }

    function pdfClasico(titulo, subtitulo, secciones) {
        let body = '';
        secciones.forEach(sec => {
            const color = SECTION_COLORS[sec.colorIdx % SECTION_COLORS.length];
            if (sec.nombre) {
                body += `<table width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0 12px;">
                    <tr><td style="text-align:center;padding-bottom:6px;">
                        <span style="font-family:Georgia,serif;font-size:13pt;color:${color.accent};text-transform:uppercase;letter-spacing:3px;font-weight:bold;">${escapeHtml(sec.nombre)}</span>
                    </td></tr>
                    <tr><td>
                        <table width="100%" cellpadding="0" cellspacing="0"><tr>
                            <td width="38%" style="border-top:1px solid ${color.border};font-size:1px;">&nbsp;</td>
                            <td width="24%"></td>
                            <td width="38%" style="border-top:1px solid ${color.border};font-size:1px;">&nbsp;</td>
                        </tr></table>
                    </td></tr>
                </table>`;
            }
            sec.items.filter(i => i.nombre).forEach(item => {
                const img = getItemImagen(item);
                const precio = formatearPrecio(item.precio);
                const imgCell = img ? `<td width="90" style="vertical-align:top;padding-left:14px;">
                    <img src="${urlAttr(img)}" width="78" height="78" style="border-radius:8px;object-fit:cover;display:block;" crossorigin="anonymous">
                </td>` : '';
                body += `<table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:16px;page-break-inside:avoid;">
                    <tr>
                        <td style="vertical-align:top;">
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="font-family:Georgia,serif;font-size:12pt;font-weight:bold;color:#2c1e16;padding-bottom:4px;border-bottom:1px dotted #ddd;">${escapeHtml(item.nombre)}</td>
                                    ${precio ? `<td style="text-align:right;font-family:Arial,sans-serif;font-weight:bold;color:${color.accent};font-size:11pt;padding-bottom:4px;border-bottom:1px dotted #ddd;white-space:nowrap;">${precio}</td>` : '<td style="border-bottom:1px dotted #ddd;"></td>'}
                                </tr>
                                ${item.descripcion ? `<tr><td colspan="2" style="font-family:Arial,sans-serif;font-size:9pt;color:#6b5a4e;padding-top:4px;padding-bottom:3px;line-height:1.5;">${escapeHtml(item.descripcion)}</td></tr>` : ''}
                                ${etiquetasHtml(item, true)}
                                ${metaHtml(item, true)}
                            </table>
                        </td>
                        ${imgCell}
                    </tr>
                </table>`;
            });
        });

        const tema = getTema();
        return `<table width="794" cellpadding="0" cellspacing="0" style="background:transparent;font-family:Arial,sans-serif;color:#2c1e16;width:794px;">
            <tr><td style="padding:55px 65px 70px;">
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:32px;">
                    ${logoPdfHtml(tema, 'clasico')}
                    <tr><td style="text-align:center;padding-bottom:${subtitulo ? '6px' : '12px'};">
                        <span class="pdf-titulo" style="font-family:Georgia,serif;font-size:26pt;color:#2c1e16;letter-spacing:4px;text-transform:uppercase;font-weight:bold;">${escapeHtml(titulo)}</span>
                    </td></tr>
                    ${subtitulo ? `<tr><td style="text-align:center;padding-bottom:12px;">
                        <span class="pdf-subtitulo" style="font-family:Arial,sans-serif;font-size:9pt;color:${tema.acento};letter-spacing:2px;">${escapeHtml(subtitulo)}</span>
                    </td></tr>` : ''}
                    <tr><td style="text-align:center;"><table cellpadding="0" cellspacing="0" style="margin:0 auto;"><tr><td width="60" style="border-top:2px solid ${tema.acento};font-size:1px;">&nbsp;</td></tr></table></td></tr>
                </table>
                ${body}
            </td></tr>
        </table>`;
    }

    function pdfModerno(titulo, subtitulo, secciones) {
        let body = '';
        secciones.forEach(sec => {
            const color = SECTION_COLORS[sec.colorIdx % SECTION_COLORS.length];
            if (sec.nombre) {
                body += `<table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0 10px;">
                    <tr><td style="background:${color.accent};padding:6px 14px;border-radius:4px;">
                        <span style="font-family:Arial,sans-serif;font-size:10pt;color:white;text-transform:uppercase;letter-spacing:2px;font-weight:bold;">${escapeHtml(sec.nombre)}</span>
                    </td><td></td></tr>
                </table>`;
            }
            sec.items.filter(i => i.nombre).forEach(item => {
                const img = getItemImagen(item);
                const precio = formatearPrecio(item.precio);
                const imgCell = img ? `<td width="80" style="vertical-align:top;padding-left:12px;">
                    <img src="${urlAttr(img)}" width="72" height="72" style="border-radius:4px;object-fit:cover;display:block;" crossorigin="anonymous">
                </td>` : '';
                body += `<table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:10px;background:#fafafa;border-left:3px solid ${color.accent};page-break-inside:avoid;">
                    <tr>
                        <td style="vertical-align:top;padding:10px 12px;">
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="font-family:Arial,sans-serif;font-size:11pt;font-weight:bold;color:#1a1a2e;">${escapeHtml(item.nombre)}</td>
                                    ${precio ? `<td style="text-align:right;font-family:Arial,sans-serif;font-weight:bold;color:${color.accent};font-size:11pt;white-space:nowrap;">${precio}</td>` : ''}
                                </tr>
                                ${item.descripcion ? `<tr><td colspan="2" style="font-family:Arial,sans-serif;font-size:8.5pt;color:#555;padding-top:3px;line-height:1.4;">${escapeHtml(item.descripcion)}</td></tr>` : ''}
                                ${etiquetasHtml(item, true)}
                                ${metaHtml(item, true)}
                            </table>
                        </td>
                        ${imgCell}
                    </tr>
                </table>`;
            });
        });

        const tema = getTema();
        const alineacionLogo = tema.logoPos === 'izquierda' ? 'left' : tema.logoPos === 'derecha' ? 'right' : 'center';
        return `<table width="794" cellpadding="0" cellspacing="0" style="background:transparent;font-family:Arial,sans-serif;color:white;width:794px;">
            <tr><td style="padding:40px 60px 70px;">
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
                    ${tema.logo ? `<tr><td style="text-align:${alineacionLogo};padding-bottom:16px;"><img src="${urlAttr(tema.logo)}" width="${Math.min(tema.logoSize, 180)}" style="max-width:${Math.min(tema.logoSize, 180)}px;height:auto;border-radius:6px;display:inline-block;" crossorigin="anonymous"></td></tr>` : ''}
                    <tr><td style="text-align:${alineacionLogo};">
                        <span class="pdf-titulo" style="font-family:Arial,sans-serif;font-size:28pt;color:white;font-weight:900;letter-spacing:2px;text-transform:uppercase;">${escapeHtml(titulo)}</span>
                        ${subtitulo ? `<br><span class="pdf-subtitulo" style="font-family:Arial,sans-serif;font-size:9pt;color:${tema.acento};letter-spacing:3px;">${escapeHtml(subtitulo)}</span>` : ''}
                    </td></tr>
                    <tr><td style="padding-top:12px;text-align:${alineacionLogo};"><table cellpadding="0" cellspacing="0" style="margin:${alineacionLogo === 'center' ? '0 auto' : '0'};"><tr><td width="80" style="border-top:3px solid ${tema.acento};font-size:1px;">&nbsp;</td></tr></table></td></tr>
                </table>
                ${body}
            </td></tr>
        </table>`;
    }

    function pdfMinimalista(titulo, subtitulo, secciones) {
        let body = '';
        secciones.forEach(sec => {
            if (sec.nombre) {
                body += `<table width="100%" cellpadding="0" cellspacing="0" style="margin:28px 0 10px;">
                    <tr>
                        <td width="20" style="border-top:1px solid #ccc;font-size:1px;">&nbsp;</td>
                        <td style="padding:0 12px;white-space:nowrap;">
                            <span style="font-family:Arial,sans-serif;font-size:8pt;color:#999;text-transform:uppercase;letter-spacing:4px;">${escapeHtml(sec.nombre)}</span>
                        </td>
                        <td style="border-top:1px solid #ccc;font-size:1px;">&nbsp;</td>
                    </tr>
                </table>`;
            }
            sec.items.filter(i => i.nombre).forEach(item => {
                const img = getItemImagen(item);
                const precio = formatearPrecio(item.precio);
                const imgCell = img ? `<td width="65" style="vertical-align:top;padding-left:16px;">
                    <img src="${urlAttr(img)}" width="56" height="56" style="border-radius:50%;object-fit:cover;display:block;" crossorigin="anonymous">
                </td>` : '';
                body += `<table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:14px;page-break-inside:avoid;">
                    <tr>
                        <td style="vertical-align:top;">
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="font-family:Georgia,serif;font-size:11.5pt;color:#111;">${escapeHtml(item.nombre)}</td>
                                    ${precio ? `<td style="text-align:right;font-family:Georgia,serif;font-size:11pt;color:#111;white-space:nowrap;">${precio}</td>` : ''}
                                </tr>
                                ${item.descripcion ? `<tr><td colspan="2" style="font-family:Arial,sans-serif;font-size:8.5pt;color:#888;padding-top:2px;">${escapeHtml(item.descripcion)}</td></tr>` : ''}
                                ${etiquetasHtml(item, true)}
                                ${metaHtml(item, true)}
                            </table>
                        </td>
                        ${imgCell}
                    </tr>
                </table>`;
            });
        });

        const tema = getTema();
        const alineacionLogo = tema.logoPos === 'izquierda' ? 'left' : tema.logoPos === 'derecha' ? 'right' : 'center';
        return `<table width="794" cellpadding="0" cellspacing="0" style="background:transparent;font-family:Arial,sans-serif;color:#111;width:794px;">
            <tr><td style="padding:70px 80px 70px;">
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:40px;border-bottom:1px solid ${tema.acento};">
                    ${logoPdfHtml(tema, 'minimalista')}
                    <tr><td style="padding-bottom:16px;text-align:${alineacionLogo};">
                        <span class="pdf-titulo" style="font-family:Georgia,serif;font-size:22pt;color:#111;letter-spacing:6px;text-transform:uppercase;">${escapeHtml(titulo)}</span>
                        ${subtitulo ? `<br><span class="pdf-subtitulo" style="font-family:Arial,sans-serif;font-size:8pt;color:${tema.acento};letter-spacing:3px;">${escapeHtml(subtitulo)}</span>` : ''}
                    </td></tr>
                </table>
                ${body}
            </td></tr>
        </table>`;
    }

    // ============================================================
    // VALIDACIÓN
    // ============================================================

    function validarMenu() {
        const problemas = [];
        const secciones = [...itemsContainer.querySelectorAll('.section-block')];
        if (!secciones.length) {
            problemas.push({ nivel: 'error', texto: 'El menú no tiene secciones.', elemento: null });
        }

        secciones.forEach((sec, i) => {
            const inputSec = sec.querySelector('.input-section-name');
            const nombreSec = inputSec.value.trim();
            sec.classList.remove('campo-invalido');
            inputSec.classList.remove('campo-invalido');
            if (!nombreSec) {
                problemas.push({ nivel: 'aviso', texto: `La sección ${i + 1} no tiene nombre.`, elemento: inputSec });
            }

            const forms = [...sec.querySelectorAll('.item-form')];
            if (!forms.some(f => f.querySelector('.input-nombre').value.trim())) {
                problemas.push({ nivel: 'aviso', texto: `La sección "${nombreSec || i + 1}" no tiene productos.`, elemento: sec });
            }

            forms.forEach(form => {
                const nombre = form.querySelector('.input-nombre').value.trim();
                form.querySelectorAll('.campo-invalido').forEach(el => el.classList.remove('campo-invalido'));
                if (!nombre) return;

                const precioInput = form.querySelector('.input-precio');
                const precio = precioInput.value.trim();
                if (precio && !/^\d+([.,]\d{1,2})?$/.test(precio)) {
                    problemas.push({ nivel: 'error', texto: `Precio no válido en «${nombre}»: ${precio}`, elemento: precioInput });
                }

                const tiempoInput = form.querySelector('.input-tiempo');
                const tiempo = tiempoInput.value.trim();
                if (tiempo && !/^\d{1,3}$/.test(tiempo)) {
                    problemas.push({ nivel: 'aviso', texto: `Tiempo no numérico en «${nombre}».`, elemento: tiempoInput });
                }
            });
        });

        return problemas;
    }

    function mostrarValidacion(problemas, alContinuar) {
        const lista = document.getElementById('validation-list');
        lista.innerHTML = '';
        problemas.forEach(p => {
            const li = document.createElement('li');
            li.className = 'validacion-' + p.nivel;
            li.textContent = (p.nivel === 'error' ? '✕ ' : '⚠ ') + p.texto;
            if (p.elemento) p.elemento.classList.add('campo-invalido');
            lista.appendChild(li);
        });
        const modal = document.getElementById('validation-modal');
        modal.classList.remove('hidden');
        const cerrar = () => modal.classList.add('hidden');
        document.getElementById('validation-close').onclick = cerrar;
        document.getElementById('validation-cancel').onclick = cerrar;
        document.getElementById('validation-continue').onclick = () => { cerrar(); alContinuar(); };
        modal.onclick = e => { if (e.target === modal) cerrar(); };
    }

    function revisarMenu() {
        const problemas = validarMenu();
        if (!problemas.length) {
            mostrarToast('El menú no tiene problemas');
        } else {
            mostrarValidacion(problemas, () => {});
            document.getElementById('validation-continue').textContent = 'Entendido';
        }
    }

    function exportarPdf() {
        const problemas = validarMenu();
        if (problemas.length) {
            mostrarValidacion(problemas, () => {
                document.getElementById('validation-continue').textContent = 'Exportar igualmente';
                generarPdf();
            });
            document.getElementById('validation-continue').textContent = 'Exportar igualmente';
            return;
        }
        generarPdf();
    }

    function generarPdf() {
        if (typeof window.html2pdf === 'undefined') {
            mostrarToast('Sin conexión: el generador de PDF no está disponible. Puedes imprimir el menú desde el navegador.', {
                actionLabel: 'Imprimir',
                onAction: () => window.print(),
                duration: 10000
            });
            return;
        }

        const tema = getTema();
        const htmlString = generarHTMLParaPDF(recolectarDatos());
        const container = document.createElement('div');
        container.style.cssText = `position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;background:${tema.fondo};z-index:-1;`;
        container.innerHTML = estilosPdf(tema) + htmlString;
        document.body.appendChild(container);

        const target = container;
        const acento = tema.acento.replace('#', '');
        const rgb = [parseInt(acento.slice(0, 2), 16), parseInt(acento.slice(2, 4), 16), parseInt(acento.slice(4, 6), 16)];
        const opt = {
            margin: 0,
            filename: 'Menu-CapiCafe.pdf',
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true, logging: false, backgroundColor: tema.fondo, width: 794, windowWidth: 794, x: 0, y: 0, scrollX: 0, scrollY: 0 },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        const textoOriginal = btnExportPdf.textContent;
        btnExportPdf.textContent = '⏳ Generando...';
        btnExportPdf.disabled = true;

        const limpiar = () => {
            if (container.parentNode) document.body.removeChild(container);
            btnExportPdf.textContent = textoOriginal;
            btnExportPdf.disabled = false;
        };

        setTimeout(() => {
            html2pdf().set(opt).from(target).toPdf().get('pdf').then(pdf => {
                const total = pdf.internal.getNumberOfPages();
                const ancho = pdf.internal.pageSize.getWidth();
                const alto = pdf.internal.pageSize.getHeight();
                if (tema.watermark) {
                    try {
                        pdf.saveGraphicsState();
                        pdf.setGState(new pdf.GState({ opacity: tema.watermarkOpacity }));
                        pdf.setFont('helvetica', 'bold');
                        let tamano = 46;
                        pdf.setFontSize(tamano);
                        while (pdf.getTextWidth(tema.watermark) > ancho * 0.78 && tamano > 16) {
                            tamano -= 2;
                            pdf.setFontSize(tamano);
                        }
                        const claro = esColorOscuro(tema.fondo);
                        if (claro) pdf.setTextColor(255, 255, 255);
                        else pdf.setTextColor(120, 120, 120);
                        for (let i = 1; i <= total; i++) {
                            pdf.setPage(i);
                            pdf.text(tema.watermark, ancho / 2, alto / 2, { angle: 45, align: 'center' });
                        }
                        pdf.restoreGraphicsState();
                    } catch (err) { /* marca de agua opcional */ }
                }
                // Pie de contacto fijo en TODAS las páginas del PDF
                const negocio = getNegocio();
                const lineas = [];
                if (negocio.nombre) lineas.push(negocio.nombre);
                const detalles = [];
                if (negocio.direccion) detalles.push(negocio.direccion);
                if (negocio.telefono) detalles.push('Tel ' + negocio.telefono);
                if (negocio.whatsapp) detalles.push('WA ' + negocio.whatsapp);
                if (negocio.horario) detalles.push(negocio.horario);
                if (negocio.instagram) detalles.push('@' + negocio.instagram.replace(/^@/, ''));
                if (negocio.web) detalles.push(negocio.web.replace(/^https?:\/\//, ''));
                if (detalles.length) lineas.push(detalles.join('  ·  '));

                const qrPie = negocio.qr ? generarQrDataUrl(urlContacto(negocio), 64) : '';
                const oscuroPie = esColorOscuro(tema.fondo);
                const colorPie = oscuroPie ? [216, 201, 186] : [107, 90, 78];

                if (lineas.length || qrPie) {
                    for (let i = 1; i <= total; i++) {
                        pdf.setPage(i);
                        pdf.setDrawColor(...(oscuroPie ? [120, 120, 120] : [210, 202, 192]));
                        pdf.setLineWidth(0.2);
                        pdf.line(15, alto - 22, ancho - 15, alto - 22);

                        pdf.setFont('helvetica', 'normal');
                        pdf.setFontSize(7.5);
                        pdf.setTextColor(colorPie[0], colorPie[1], colorPie[2]);
                        let y = alto - 17;
                        lineas.forEach(linea => {
                            pdf.text(String(linea).substring(0, 150), 15, y);
                            y += 4;
                        });

                        if (qrPie) {
                            try { pdf.addImage(qrPie, 'PNG', ancho - 27, alto - 20, 12, 12); }
                            catch (e) { /* QR opcional */ }
                        }
                    }
                }

                pdf.setFont('helvetica');
                pdf.setFontSize(8);
                pdf.setTextColor(rgb[0], rgb[1], rgb[2]);
                for (let i = 1; i <= total; i++) {
                    pdf.setPage(i);
                    pdf.text(`CapiCafe — Página ${i} de ${total}`, ancho / 2, alto - 5, { align: 'center' });
                }
            }).save().then(() => {
                limpiar();
                mostrarToast('PDF descargado correctamente');
            }).catch(err => {
                limpiar();
                mostrarToast('No se pudo generar el PDF: ' + (err?.message || 'error desconocido'));
            });
        }, 150);
    }

    // ============================================================
    // IMPORTAR / EXPORTAR / NUEVO MENÚ
    // ============================================================

    function exportarJson() {
        const datos = construirDatos();
        const blob = new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = `menu-capicafe-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();
        URL.revokeObjectURL(url);
        mostrarToast('Menú exportado como JSON');
    }

    async function importarJson(file) {
        try {
            const datos = JSON.parse(await file.text());
            if (!datos || !Array.isArray(datos.secciones)) throw new Error('archivo no válido');
            if (!confirm('¿Reemplazar el menú actual con el archivo importado?')) return;
            isLoading = true;
            aplicarDatos(datos);
            isLoading = false;
            window.actualizarPreview();
            await guardarEnStorage();
            mostrarToast('Menú importado correctamente');
        } catch (err) {
            mostrarToast('No se pudo importar el menú: ' + err.message);
        }
    }

    // ============================================================
    // REORDENAR ARRASTRANDO
    // ============================================================

    let elementoArrastrando = null;

    itemsContainer.addEventListener('dragstart', e => {
        const handle = e.target.closest('.drag-handle');
        if (!handle) return;
        elementoArrastrando = handle.closest('.section-block, .item-form');
        if (!elementoArrastrando) return;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', elementoArrastrando.id);
        elementoArrastrando.classList.add('dragging');
    });

    itemsContainer.addEventListener('dragover', e => {
        if (!elementoArrastrando) return;
        const esSeccion = elementoArrastrando.classList.contains('section-block');
        const contenedor = esSeccion
            ? itemsContainer
            : (e.target.closest('.section-items') || elementoArrastrando.closest('.section-items'));
        if (!contenedor) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';

        const selector = esSeccion ? '.section-block' : '.item-form';
        const hermanos = [...contenedor.children].filter(h => h !== elementoArrastrando && h.matches(selector));
        const siguiente = hermanos.find(h => {
            const rect = h.getBoundingClientRect();
            return e.clientY < rect.top + rect.height / 2;
        });
        if (siguiente) contenedor.insertBefore(elementoArrastrando, siguiente);
        else contenedor.appendChild(elementoArrastrando);
    });

    itemsContainer.addEventListener('drop', e => {
        if (elementoArrastrando) e.preventDefault();
    });

    itemsContainer.addEventListener('dragend', () => {
        if (!elementoArrastrando) return;
        elementoArrastrando.classList.remove('dragging');
        elementoArrastrando = null;
        window.actualizarPreview();
    });

    // ============================================================
    // EVENTOS
    // ============================================================

    function abrirSettings() {
        settingsDrawerPanel.classList.add('open');
        settingsBackdrop.classList.add('active');
        settingsDrawer.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function cerrarSettings() {
        settingsDrawerPanel.classList.remove('open');
        settingsBackdrop.classList.remove('active');
        settingsDrawer.classList.remove('active');
        document.body.style.overflow = '';
    }

    btnSettings.addEventListener('click', abrirSettings);
    btnSettingsClose.addEventListener('click', cerrarSettings);
    settingsBackdrop.addEventListener('click', cerrarSettings);

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && settingsDrawerPanel.classList.contains('open')) cerrarSettings();
    });

    viewToggleEdit.addEventListener('click', () => {
        previewMain.classList.remove('preview-only');
        viewTogglePreview.classList.remove('active');
        viewToggleEdit.classList.add('active');
    });

    viewTogglePreview.addEventListener('click', () => {
        previewMain.classList.add('preview-only');
        viewToggleEdit.classList.remove('active');
        viewTogglePreview.classList.add('active');
    });

    const editorSidebar = document.getElementById('editor-sidebar');
    const btnCollapseSidebar = document.getElementById('btn-collapse-sidebar');
    if (btnCollapseSidebar) {
        btnCollapseSidebar.addEventListener('click', () => {
            const col = !editorSidebar.classList.contains('collapsed-sidebar');
            editorSidebar.classList.toggle('collapsed-sidebar', col);
            btnCollapseSidebar.textContent = col ? '›' : '‹';
            if (!col) previewMain.classList.remove('preview-only');
        });
    }

    document.querySelectorAll('input[name="template"]').forEach(radio => {
        radio.addEventListener('change', () => {
            aplicarTemplateUI(radio.value);
            programarGuardado();
            window.actualizarPreview();
        });
    });

    const inputMoneda = document.getElementById('input-moneda');
    inputMoneda.addEventListener('change', () => {
        const codigo = inputMoneda.value;
        if (MONEDAS[codigo]) document.getElementById('input-simbolo').value = MONEDAS[codigo];
        window.actualizarPreview();
    });
    document.getElementById('input-simbolo').addEventListener('input', () => window.actualizarPreview());
    document.getElementById('input-posicion-simbolo').addEventListener('change', () => window.actualizarPreview());

    ['input-fuente', 'input-color-fondo', 'input-color-acento', 'input-logo-size', 'input-logo-pos', 'input-watermark'].forEach(id => {
        document.getElementById(id).addEventListener('input', aplicarTema);
        document.getElementById(id).addEventListener('change', aplicarTema);
    });

    document.getElementById('input-watermark-opacity').addEventListener('input', e => {
        document.getElementById('watermark-value').textContent = e.target.value + '%';
        aplicarTema();
    });

    document.getElementById('btn-colores-default').addEventListener('click', () => {
        document.getElementById('input-color-fondo').value = '#ffffff';
        document.getElementById('input-color-acento').value = '#b07d54';
        aplicarTema();
    });

    document.querySelectorAll('.color-preset').forEach(btn => {
        btn.addEventListener('click', () => {
            document.getElementById('input-color-fondo').value = btn.dataset.fondo;
            document.getElementById('input-color-acento').value = btn.dataset.acento;
            aplicarTema();
        });
    });

    document.getElementById('btn-subir-logo').addEventListener('click', () => document.getElementById('input-logo').click());
    document.getElementById('btn-quitar-logo').addEventListener('click', () => {
        document.getElementById('input-logo-datos').value = '';
        document.getElementById('logo-preview').hidden = true;
        aplicarTema();
        mostrarToast('Logo eliminado');
    });
    document.getElementById('input-logo').addEventListener('change', async e => {
        const file = e.target.files[0];
        if (!file) return;
        try {
            const dataUrl = await comprimirImagen(file);
            document.getElementById('input-logo-datos').value = dataUrl;
            const prev = document.getElementById('logo-preview');
            prev.src = dataUrl;
            prev.hidden = false;
            aplicarTema();
            mostrarToast('Logo agregado al menú');
        } catch (err) {
            mostrarToast(err.message);
        }
        e.target.value = '';
    });

    btnAddSection.addEventListener('click', () => {
        crearSeccion();
        window.actualizarPreview();
    });

    document.getElementById('btn-tutorial-top').addEventListener('click', () => {
        if (typeof window.startTutorial === 'function') window.startTutorial();
    });

    btnExportPdfTop.addEventListener('click', exportarPdf);
    btnCompartirTop.addEventListener('click', () => {
        const drawerAbierto = settingsDrawerPanel.classList.contains('open');
        if (drawerAbierto) cerrarSettings();
        setTimeout(() => {
            abrirModalCompartir();
        }, 150);
    });

    btnSaveTop.addEventListener('click', async () => {
        const ok = await guardarEnStorage();
        mostrarToast(ok ? 'Menú guardado en este dispositivo' : 'Guardado parcial: revisa el estado inferior');
    });

    document.getElementById('btn-export-json').addEventListener('click', exportarJson);
    document.getElementById('btn-import-json').addEventListener('click', () => document.getElementById('input-import-json').click());
    document.getElementById('input-import-json').addEventListener('change', async e => {
        const file = e.target.files[0];
        if (file) await importarJson(file);
        e.target.value = '';
    });

    document.getElementById('btn-nuevo-menu').addEventListener('click', () => {
        if (!confirm('¿Crear un menú nuevo? Se borrarán todas las secciones actuales.')) return;
        cloudIdActual = '';
        clearTimeout(nubeTimer);
        isLoading = true;
        itemsContainer.innerHTML = '';
        document.getElementById('input-menu-title').value = 'Nuestro Menú';
        document.getElementById('input-menu-subtitle').value = '';
        crearSeccion();
        window.actualizarTitulo();
        isLoading = false;
        window.actualizarPreview();
        mostrarToast('Menú nuevo creado');
    });

    // Compartir / QR
    document.getElementById('btn-compartir').addEventListener('click', abrirModalCompartir);
    document.getElementById('btn-menu-digital').addEventListener('click', () => {
        window.open(generarUrlMenu(construirDatos()), '_blank', 'noopener');
    });
    document.getElementById('share-close').addEventListener('click', () => document.getElementById('share-modal').classList.add('hidden'));
    document.getElementById('share-modal').addEventListener('click', e => {
        if (e.target.id === 'share-modal') e.currentTarget.classList.add('hidden');
    });
    document.getElementById('share-copy').addEventListener('click', async () => {
        const url = document.getElementById('share-url').value;
        try {
            await navigator.clipboard.writeText(url);
            mostrarToast('Enlace copiado al portapapeles');
        } catch (e) {
            const input = document.getElementById('share-url');
            input.select();
            document.execCommand('copy');
            mostrarToast('Enlace copiado');
        }
    });
    document.getElementById('share-open').addEventListener('click', () => {
        window.open(document.getElementById('share-url').value, '_blank', 'noopener');
    });
    document.getElementById('share-descargar-qr').addEventListener('click', () => {
        const canvas = document.querySelector('#share-qr canvas');
        if (!canvas) { mostrarToast('No se pudo generar el QR'); return; }
        const enlace = document.createElement('a');
        enlace.href = canvas.toDataURL('image/png');
        enlace.download = 'menu-capicafe-qr.png';
        enlace.click();
    });

    // Biblioteca
    document.getElementById('btn-guardar-biblioteca').addEventListener('click', async () => {
        const nombre = prompt('Nombre para guardar este menú:', document.getElementById('input-menu-title').value || 'Mi menú');
        if (!nombre || !nombre.trim()) return;
        try {
            await idbSet('menu_' + Date.now(), {
                nombre: nombre.trim(),
                guardadoEn: new Date().toISOString(),
                datos: construirDatos()
            });
            await renderizarBiblioteca();
            mostrarToast('Menú guardado en la biblioteca');
        } catch (e) {
            mostrarToast('No se pudo guardar en la biblioteca');
        }
    });

    document.getElementById('lista-menus').addEventListener('click', async e => {
        const boton = e.target.closest('button');
        if (!boton) return;
        const id = boton.dataset.cargar || boton.dataset.borrar;
        if (!id) return;
        if (boton.dataset.cargar) {
            if (!confirm('¿Reemplazar el menú actual con el guardado?')) return;
            const guardado = await idbGet(id);
            if (!guardado) return;
            isLoading = true;
            aplicarDatos(guardado.datos);
            isLoading = false;
            window.actualizarPreview();
            await guardarEnStorage();
            mostrarToast('Menú cargado');
        } else {
            if (!confirm('¿Eliminar este menú de la biblioteca?')) return;
            await idbDelete(id);
            await renderizarBiblioteca();
            mostrarToast('Menú eliminado');
        }
    });

    document.getElementById('btn-publicar').addEventListener('click', publicarMenu);
    document.getElementById('btn-revisar').addEventListener('click', revisarMenu);
    document.getElementById('share-tipo').addEventListener('change', actualizarContenidoCompartir);

    document.getElementById('btn-guardar-preset').addEventListener('click', () => {
        const nombre = prompt('Nombre para este estilo:', 'Mi estilo');
        if (!nombre || !nombre.trim()) return;
        const lista = leerPresets();
        const preset = { id: Date.now(), nombre: nombre.trim(), tema: getTema() };
        lista.push(preset);
        if (!guardarPresets(lista)) { mostrarToast('No se pudo guardar el estilo'); return; }
        renderizarPresets();
        document.getElementById('input-preset').value = preset.id;
        mostrarToast('Estilo guardado');
    });

    document.getElementById('btn-borrar-preset').addEventListener('click', () => {
        const id = document.getElementById('input-preset').value;
        if (!id) { mostrarToast('Elige un estilo guardado'); return; }
        const lista = leerPresets().filter(p => String(p.id) !== String(id));
        guardarPresets(lista);
        renderizarPresets();
        mostrarToast('Estilo eliminado');
    });

    document.getElementById('input-preset').addEventListener('change', e => aplicarPreset(e.target.value));

    document.getElementById('input-idioma').addEventListener('change', e => {
        aplicarIdioma(e.target.value);
        mostrarToast(e.target.value === 'en' ? 'Interface language: English' : 'Idioma: Español');
    });

    itemsContainer.addEventListener('input', e => {
        if (e.target.matches('input, textarea')) e.target.classList.remove('campo-invalido');
    });

    document.getElementById('btn-repetir-tutorial').addEventListener('click', () => {
        if (typeof window.reiniciarTutorial === 'function') window.reiniciarTutorial();
        else if (typeof window.startTutorial === 'function') window.startTutorial();
    });

    document.getElementById('toast-close').addEventListener('click', ocultarToast);

    document.addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
            e.preventDefault();
            guardarEnStorage().then(() => mostrarToast('Menú guardado en este dispositivo'));
        }
    });

    try {
        const guardado = localStorage.getItem(IDIOMA_KEY);
        // Sin preferencia guardada: español si el navegador está en español; si no, inglés.
        const navLang = (navigator.languages && navigator.languages[0]) || navigator.language || 'es';
        const lang = (guardado === 'es' || guardado === 'en') ? guardado : (/^es/i.test(navLang) ? 'es' : 'en');
        document.getElementById('input-idioma').value = lang;
        aplicarIdioma(lang);
    } catch (e) { /* sin almacenamiento */ }
    renderizarPresets();

    await cargarDatosGuardados();
});
