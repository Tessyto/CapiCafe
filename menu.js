(function () {
    // ============================================================
    // MENÚ DIGITAL PÚBLICO — CapiCafe
    // Lee los datos comprimidos del hash (#m=...)
    // ============================================================

    // Idioma: preferencia guardada; si no hay, el del navegador (español o inglés).
    const en = (function () {
        let guardado = '';
        try { guardado = localStorage.getItem('capicafe_idioma') || ''; } catch (e) { /* sin almacenamiento */ }
        if (guardado === 'es' || guardado === 'en') return guardado === 'en';
        const nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'es';
        return !/^es/i.test(nav);
    })();
    document.documentElement.lang = en ? 'en' : 'es';

    const FUENTES = {
        elegante:   { heading: "'Playfair Display', Georgia, serif", body: "'Poppins', Arial, sans-serif" },
        clasica:    { heading: "Georgia, 'Times New Roman', serif", body: "Arial, Helvetica, sans-serif" },
        moderna:    { heading: "'Montserrat', Arial, sans-serif", body: "'Montserrat', Arial, sans-serif" },
        libro:      { heading: "Lora, Georgia, serif", body: "Lora, Georgia, serif" },
        fina:       { heading: "'Cormorant Garamond', Georgia, serif", body: "'Cormorant Garamond', Georgia, serif" },
        manuscrita: { heading: "'Dancing Script', cursive", body: "'Poppins', Arial, sans-serif" },
    };

    const SECTION_COLORS = [
        { accent: '#b07d54', border: '#f0d9c0' },
        { accent: '#4a7fb5', border: '#c0d8f0' },
        { accent: '#2d8a5e', border: '#b0e0c8' },
        { accent: '#8a4ab5', border: '#d8b0f0' },
        { accent: '#b54a4a', border: '#f0b0b0' },
        { accent: '#8a8a2d', border: '#e0e0a0' },
    ];

    const ETIQUETAS = [
        { id: 'vegetariano', label: '🌱 Vegetariano', labelEn: '🌱 Vegetarian' },
        { id: 'vegano', label: '🌿 Vegano', labelEn: '🌿 Vegan' },
        { id: 'picante', label: '🌶️ Picante', labelEn: '🌶️ Spicy' },
        { id: 'mas-vendido', label: '⭐ Más vendido', labelEn: '⭐ Best seller' },
        { id: 'nuevo', label: '✨ Nuevo', labelEn: '✨ New' },
        { id: 'sin-gluten', label: '🌾 Sin gluten', labelEn: '🌾 Gluten-free' },
    ];

    const canvas = document.getElementById('menu-canvas');
    const lista = document.getElementById('menu-preview-list');
    const tituloEl = document.getElementById('preview-title');
    const subtituloEl = document.getElementById('preview-subtitle');
    const logoWrap = document.getElementById('menu-logo');
    const logoImg = document.getElementById('menu-logo-img');
    const marcaEl = document.getElementById('menu-watermark');

    const cargando = lista.querySelector('.empty-state');
    if (cargando && en) cargando.textContent = 'Loading menu…';

    function escapeHtml(valor) {
        return String(valor ?? '').replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[c]);
    }

    function sanitizarUrl(url) {
        const limpio = String(url || '').trim();
        if (!limpio) return '';
        if (/^(https?:\/\/|data:image\/|blob:|\/|\.\/|\.\.\/)/i.test(limpio)) return limpio;
        return '';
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

    function renderContacto(negocio) {
        const contenedor = document.getElementById('public-contact');
        contenedor.innerHTML = '';
        const partes = [];
        if (negocio.nombre) partes.push(`<strong>${escapeHtml(negocio.nombre)}</strong>`);
        if (negocio.direccion) partes.push(`📍 ${escapeHtml(negocio.direccion)}`);
        if (negocio.telefono) partes.push(`☎ ${escapeHtml(negocio.telefono)}`);
        if (negocio.whatsapp) partes.push(`WA ${escapeHtml(negocio.whatsapp)}`);
        if (negocio.horario) partes.push(`🕒 ${escapeHtml(negocio.horario)}`);
        if (negocio.instagram) partes.push(`◎ ${escapeHtml(negocio.instagram)}`);
        if (negocio.web) partes.push(`🌐 ${escapeHtml(negocio.web)}`);
        if (!partes.length) return;

        const tabla = document.createElement('table');
        tabla.className = 'public-contact-table';
        const url = negocio.qr !== false ? urlContacto(negocio) : '';
        let qrHtml = '';
        if (url && typeof QRCode !== 'undefined') {
            try {
                const temporal = document.createElement('div');
                new QRCode(temporal, { text: url, width: 72, height: 72, correctLevel: QRCode.CorrectLevel.M });
                const canvas = temporal.querySelector('canvas');
                if (canvas) qrHtml = `<img src="${canvas.toDataURL('image/png')}" width="72" alt="QR de contacto">`;
            } catch (e) { /* QR opcional */ }
        }
        tabla.innerHTML = `<tr><td>${partes.join(' &nbsp;·&nbsp; ')}</td>${qrHtml ? `<td class="public-contact-qr">${qrHtml}</td>` : ''}</tr>`;
        contenedor.appendChild(tabla);
    }

    function esColorOscuro(hex) {
        const c = String(hex || '').replace('#', '');
        if (c.length !== 6) return false;
        const r = parseInt(c.slice(0, 2), 16), g = parseInt(c.slice(2, 4), 16), b = parseInt(c.slice(4, 6), 16);
        return (0.299 * r + 0.587 * g + 0.114 * b) < 140;
    }

    function formatearPrecio(valor, moneda) {
        const numero = String(valor || '').trim();
        if (!numero) return '';
        const simbolo = escapeHtml(moneda?.simbolo || '$');
        const num = escapeHtml(numero);
        return moneda?.posicion === 'despues' ? `${num} ${simbolo}` : `${simbolo}${num}`;
    }

    function decodificar(codigo) {
        const obj = JSON.parse(LZString.decompressFromEncodedURIComponent(codigo));
        return {
            titulo: obj.t || 'Nuestro Menú',
            subtitulo: obj.st || '',
            template: ['clasico', 'moderno', 'minimalista'].includes(obj.tp) ? obj.tp : 'clasico',
            moneda: obj.mo || { simbolo: '$', posicion: 'antes' },
            tema: obj.th || {},
            negocio: obj.ne || {},
            actualizadoEn: obj.actualizadoEn || '',
            secciones: (obj.se || []).map(s => ({
                nombre: s.n || '', colorIdx: s.c || 0,
                items: (s.it || []).map(i => ({
                    nombre: i.n || '', descripcion: i.d || '', precio: i.p || '', tiempo: i.t || '',
                    ingredientes: i.g || '', alergenos: i.a || '', etiquetas: i.e || [],
                    imagen_url: i.u || ''
                }))
            }))
        };
    }

    function aplicarTema(tema, datos) {
        const fuente = FUENTES[tema.fuente] || FUENTES.elegante;
        const fondo = /^#[0-9a-f]{6}$/i.test(tema.fondo || '') ? tema.fondo : '#ffffff';
        const acento = /^#[0-9a-f]{6}$/i.test(tema.acento || '') ? tema.acento : '#b07d54';

        canvas.style.setProperty('--font-heading', fuente.heading);
        canvas.style.setProperty('--font-body', fuente.body);
        canvas.style.setProperty('--accent', acento);
        canvas.style.setProperty('--menu-bg', fondo);
        canvas.classList.toggle('fondo-oscuro', esColorOscuro(fondo));

        if (tema.logo) {
            logoImg.src = sanitizarUrl(tema.logo);
            logoImg.style.width = Math.min(Math.max(tema.logoSize || 80, 40), 180) + 'px';
            logoWrap.className = 'menu-logo logo-' + (tema.logoPos || 'centro');
            logoWrap.style.display = 'flex';
        } else {
            logoWrap.style.display = 'none';
        }

        if (tema.watermark) {
            marcaEl.textContent = tema.watermark;
            marcaEl.style.opacity = Math.min(Math.max(tema.watermarkOpacity || 0.12, 0.03), 0.4);
            marcaEl.style.display = 'block';
        } else {
            marcaEl.style.display = 'none';
        }

        tituloEl.textContent = datos.titulo;
        subtituloEl.textContent = datos.subtitulo;
        subtituloEl.style.display = datos.subtitulo ? 'block' : 'none';
    }

    function renderizar(datos) {
        canvas.className = 'menu-canvas template-' + datos.template;
        aplicarTema(datos.tema, datos);
        renderContacto(datos.negocio || {});
        const nombreLocal = ((datos.negocio || {}).nombre || '').trim();
        document.getElementById('public-brand').textContent = nombreLocal;
        document.title = (datos.titulo || nombreLocal || 'Menú') + (nombreLocal && datos.titulo ? ' — ' + nombreLocal : '');
        const fecha = datos.actualizadoEn ? new Date(datos.actualizadoEn).toLocaleDateString() : '';
        const inEn = en;
        document.getElementById('public-updated').textContent = fecha ? (inEn ? 'Updated: ' : 'Actualizado: ') + fecha : '';
        lista.innerHTML = '';

        const validas = datos.secciones.filter(s => s.nombre || s.items.some(i => i.nombre));
        if (!validas.length) {
            lista.innerHTML = '<div class="empty-state">' + (en ? 'This menu has no items yet.' : 'Este menú todavía no tiene productos.') + '</div>';
            return;
        }

        validas.forEach(sec => {
            const color = SECTION_COLORS[sec.colorIdx % SECTION_COLORS.length];
            const secEl = document.createElement('div');
            secEl.className = 'preview-section';
            secEl.style.setProperty('--sec-accent', color.accent);

            let html = '';
            if (sec.nombre) {
                html += `<div class="preview-section-title" style="--sec-accent:${color.accent}">
                    <span>${escapeHtml(sec.nombre)}</span>
                    <div class="preview-section-line" style="background:${color.border}"></div>
                </div>`;
            }

            sec.items.filter(i => i.nombre).forEach(item => {
                const img = escapeHtml(sanitizarUrl(item.imagen_b64 || item.imagen_url));
                const precio = formatearPrecio(item.precio, datos.moneda);
                const badges = ETIQUETAS.filter(e => (item.etiquetas || []).includes(e.id));
                const meta = [];
                if (item.tiempo) meta.push(`⏱ ${escapeHtml(item.tiempo)} min`);
                if (item.ingredientes) meta.push(`🌿 ${escapeHtml(item.ingredientes)}`);
                if (item.alergenos) meta.push(`⚠ ${en ? 'Allergens' : 'Alérgenos'}: ${escapeHtml(item.alergenos)}`);

                html += `<div class="menu-item">
                    <div class="menu-item-content">
                        <div class="menu-item-header">
                            <h4 class="menu-item-name">${escapeHtml(item.nombre)}</h4>
                            ${precio ? `<span class="menu-item-price" style="color:${color.accent}">${precio}</span>` : ''}
                        </div>
                        ${item.descripcion ? `<p class="menu-item-desc">${escapeHtml(item.descripcion)}</p>` : ''}
                        ${badges.length ? `<div class="item-badges">${badges.map(e => `<span class="item-badge">${en ? e.labelEn : e.label}</span>`).join('')}</div>` : ''}
                        ${meta.length ? `<div class="menu-item-meta">${meta.map(m => `<span>${m}</span>`).join('')}</div>` : ''}
                    </div>
                    ${img ? `<img src="${img}" class="menu-item-img" onerror="this.style.display='none'" alt="">` : ''}
                </div>`;
            });

            secEl.innerHTML = html;
            lista.appendChild(secEl);
        });
    }

    document.getElementById('public-print').addEventListener('click', () => window.print());

    if (en) {
        document.getElementById('public-print').textContent = '🖨 Print';
    }

    function esperarCloud() {
        return new Promise((resolve, reject) => {
            if (window.CapiCloud) return resolve(window.CapiCloud);
            if (window.CapiCloudError) return reject(window.CapiCloudError);
            const t = setTimeout(() => reject(new Error('timeout')), 8000);
            window.addEventListener('capicloud', () => { clearTimeout(t); resolve(window.CapiCloud); }, { once: true });
            window.addEventListener('capicloud-error', () => { clearTimeout(t); reject(window.CapiCloudError); }, { once: true });
        });
    }

    async function cargarNube(id) {
        const cacheKey = 'capicafe_nube_' + id;
        try {
            const cloud = await esperarCloud();
            const datos = await cloud.leer(id);
            if (!datos) {
                lista.innerHTML = '<div class="empty-state">' + (en ? 'This menu does not exist or was removed.' : 'Este menú no existe o fue eliminado.') + '</div>';
                return;
            }
            try { localStorage.setItem(cacheKey, JSON.stringify(datos)); } catch (e) { /* sin espacio */ }
            renderizar(datos);
        } catch (e) {
            // Sin conexión: muestra la última versión vista en este dispositivo.
            try {
                const guardado = localStorage.getItem(cacheKey);
                if (guardado) { renderizar(JSON.parse(guardado)); return; }
            } catch (e2) { /* ignorar */ }
            lista.innerHTML = '<div class="empty-state">' + (en ? 'Could not load the menu. Check your connection.' : 'No se pudo cargar el menú. Revisa tu conexión.') + '</div>';
        }
    }

    const idNube = location.hash.match(/^#id=([A-Za-z0-9_-]{6,40})$/);
    if (idNube) {
        cargarNube(idNube[1]);
    } else if (location.hash.indexOf('#m=') === 0) {
        try {
            renderizar(decodificar(location.hash.slice(3)));
        } catch (e) {
            lista.innerHTML = '<div class="empty-state">' + (en ? 'This link does not contain a valid menu.' : 'Este enlace no contiene un menú válido.') + '</div>';
        }
    } else {
        fetch('./menu-data.json', { cache: 'no-store' })
            .then(res => {
                if (!res.ok) throw new Error('sin datos');
                return res.json();
            })
            .then(datos => renderizar(datos))
            .catch(() => {
                lista.innerHTML = '<div class="empty-state">' + (en ? 'No published menu yet. Publish it from the editor.' : 'Todavía no hay menú publicado. Publícalo desde el editor.') + '</div>';
            });
    }
})();
