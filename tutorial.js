(function() {
    // ============================================================
    // TUTORIAL ENGINE — CapiCafe
    // ============================================================

    const STEPS = [
        {
            emoji: '☕',
            title: 'Bienvenido a CapiCafe',
            desc: 'Tu editor de menús artesanales. En unos pasos rápidos aprenderás todo lo que necesitas para crear un menú profesional.',
            target: null,
            cardPos: 'center',
            btnText: 'Empezar →',
        },
        {
            emoji: '📂',
            title: 'Crea una sección',
            desc: 'Todo menú se organiza en secciones: <strong>Cafés</strong>, <strong>Panes</strong>, <strong>Postres</strong>... Haz clic en <em>"+ Sección"</em> para agregar la primera.',
            target: '#btn-add-section',
            cardPos: 'right',
            btnText: 'Siguiente →',
        },
        {
            emoji: '✏️',
            title: 'Nómbrala como quieras',
            desc: 'Haz clic en el nombre de la sección para editarlo. Cada sección tiene su propio color; cambia el matiz con el botón <strong>🎨</strong>.',
            target: '.section-header',
            cardPos: 'right',
            btnText: 'Entendido →',
            fallbackTarget: '#btn-add-section',
        },
        {
            emoji: '🍰',
            title: 'Agrega productos',
            desc: 'Dentro de cada sección puedes agregar productos con nombre, descripción, precio, tiempo, ingredientes, alérgenos y etiquetas.',
            target: '.btn-add-item-in-section',
            cardPos: 'right',
            btnText: 'Siguiente →',
            fallbackTarget: '#btn-add-section',
        },
        {
            emoji: '🖼️',
            title: 'Imágenes opcionales',
            desc: 'Cada producto puede tener una imagen. <strong>Sube un archivo</strong> (se optimiza automáticamente) o <strong>pega un link URL</strong>. ¡Son completamente opcionales!',
            target: '.imagen-group',
            cardPos: 'right',
            btnText: 'Siguiente →',
            fallbackTarget: '.item-form',
        },
        {
            emoji: '☰',
            title: 'Ordena y duplica',
            desc: 'Arrastra el tirador <strong>☰</strong> para reordenar secciones y productos, o usa las flechas <strong>↑ ↓</strong>. El botón <strong>⧉</strong> duplica cualquier elemento.',
            target: '.drag-handle',
            cardPos: 'right',
            btnText: 'Siguiente →',
            fallbackTarget: '.item-form-header',
        },
        {
            emoji: '🌱',
            title: 'Etiquetas y moneda',
            desc: 'Marca productos como <strong>Vegetariano</strong>, <strong>Picante</strong> o <strong>Más vendido</strong>. En <strong>⚙ → Moneda</strong> eliges el símbolo y si va antes o después del precio.',
            target: '.tag-chips',
            cardPos: 'right',
            btnText: 'Siguiente →',
            fallbackTarget: '.item-form',
        },
        {
            emoji: '⚙️',
            title: 'Personaliza tu menú',
            desc: 'Con el botón <strong>⚙</strong> cambias el título, el eslogan y la plantilla. La vista previa cambia igual que el PDF. También puedes exportar/importar tu menú en JSON.',
            target: '#btn-settings-top',
            cardPos: 'bottom-right',
            btnText: 'Siguiente →',
        },
        {
            emoji: '📄',
            title: 'Exporta tu menú en PDF',
            desc: 'Cuando termines, haz clic en <em>"⬇ PDF"</em> y tu menú se descargará listo para imprimir, con numeración de páginas.',
            target: '#btn-export-pdf-top',
            cardPos: 'top-right',
            btnText: 'Siguiente →',
        },
        {
            emoji: '🔗',
            title: 'Comparte tu carta',
            desc: 'En <strong>⚙ → Enlace / QR</strong> obtienes un enlace público y un QR para imprimir en la mesa. También puedes guardar varios menús en la biblioteca.',
            target: '#btn-compartir-top',
            cardPos: 'bottom-right',
            btnText: '¡Listo! Crear mi menú →',
            fallbackTarget: '#btn-settings-top',
        },
    ];

    const STEP_I18N_EN = {
        'Bienvenido a CapiCafe': {
            title: 'Welcome to CapiCafe',
            desc: 'Your artisan menu editor. In a few quick steps you will learn everything you need to create a professional menu.',
            btn: 'Start →'
        },
        'Crea una sección': {
            title: 'Create a section',
            desc: 'Every menu is organized into sections: <strong>Coffees</strong>, <strong>Pastries</strong>, <strong>Desserts</strong>... Click <em>"+ Section"</em> to add the first one.',
            btn: 'Next →'
        },
        'Nómbrala como quieras': {
            title: 'Name it however you like',
            desc: 'Click the section name to edit it. Each section has its own color; change the shade with the <strong>🎨</strong> button.',
            btn: 'Got it →'
        },
        'Agrega productos': {
            title: 'Add products',
            desc: 'Inside each section you can add products with name, description, price, time, ingredients, allergens and tags.',
            btn: 'Next →'
        },
        'Imágenes opcionales': {
            title: 'Optional images',
            desc: 'Every product can have an image. <strong>Upload a file</strong> (optimized automatically) or <strong>paste a URL</strong>. They are completely optional!',
            btn: 'Next →'
        },
        'Ordena y duplica': {
            title: 'Reorder and duplicate',
            desc: 'Drag the <strong>☰</strong> handle to reorder sections and products, or use the <strong>↑ ↓</strong> arrows. <strong>⧉</strong> duplicates any element.',
            btn: 'Next →'
        },
        'Etiquetas y moneda': {
            title: 'Tags and currency',
            desc: 'Mark products as <strong>Vegetarian</strong>, <strong>Spicy</strong> or <strong>Bestseller</strong>. In <strong>⚙ → Currency</strong> choose the symbol and its position.',
            btn: 'Next →'
        },
        'Personaliza tu menú': {
            title: 'Customize your menu',
            desc: 'Use <strong>⚙</strong> to change the title, tagline and template. The preview changes just like the PDF. You can also export/import JSON.',
            btn: 'Next →'
        },
        'Exporta tu menú en PDF': {
            title: 'Export your menu to PDF',
            desc: 'When you are done, click <em>"⬇ PDF"</em> and your menu will download ready to print, with page numbers.',
            btn: 'Next →'
        },
        'Comparte tu carta': {
            title: 'Share your menu',
            desc: 'In <strong>⚙ → Link / QR</strong> you get a public link and a QR code to print on the table. You can also save several menus in the library.',
            btn: 'Done! Create my menu →'
        }
    };

    const TUTORIAL_VERSION = '2'; // subir al cambiar los pasos del tutorial

    let currentStep = 0;
    let isRunning = false;
    let elementoAnterior = null;

    const overlay   = document.getElementById('tutorial-overlay');
    const canvas    = document.getElementById('tutorial-canvas');
    const ctx       = canvas.getContext('2d');
    const spotlight = document.getElementById('tutorial-spotlight');
    const card      = document.getElementById('tutorial-card');
    const arrow     = document.getElementById('tutorial-arrow');
    const badge     = document.getElementById('tutorial-badge');
    const emojiEl   = document.getElementById('tutorial-emoji');
    const titleEl   = document.getElementById('tutorial-title');
    const descEl    = document.getElementById('tutorial-desc');
    const progressBar = document.getElementById('tutorial-progress-bar');
    const btnNext   = document.getElementById('tutorial-next');
    const btnSkip   = document.getElementById('tutorial-skip');
    const btnTutorial = document.getElementById('btn-tutorial-top') || document.getElementById('btn-tutorial');

    // ---- CANVAS OVERLAY ----
    let canvasHole = null; // { x, y, w, h, r }
    let animFrame = null;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        drawCanvas();
    }

    function drawCanvas() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Sin objetivo (paso de bienvenida): no oscurecer nada, solo mostrar la tarjeta.
        if (!canvasHole) return;

        ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
        const { x, y, w, h, r } = canvasHole;
        ctx.beginPath();
        ctx.rect(0, 0, canvas.width, canvas.height);
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.arcTo(x + w, y, x + w, y + r, r);
        ctx.lineTo(x + w, y + h - r);
        ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
        ctx.lineTo(x + r, y + h);
        ctx.arcTo(x, y + h, x, y + h - r, r);
        ctx.lineTo(x, y + r);
        ctx.arcTo(x, y, x + r, y, r);
        ctx.closePath();
        ctx.fill('evenodd');
    }

    // Smooth animated hole transition
    let holeTarget = null;
    let holeCurrent = null;

    function animateHole() {
        if (!holeTarget) { drawCanvas(); return; }

        if (!holeCurrent) {
            holeCurrent = { ...holeTarget };
        } else {
            const ease = 0.12;
            holeCurrent.x += (holeTarget.x - holeCurrent.x) * ease;
            holeCurrent.y += (holeTarget.y - holeCurrent.y) * ease;
            holeCurrent.w += (holeTarget.w - holeCurrent.w) * ease;
            holeCurrent.h += (holeTarget.h - holeCurrent.h) * ease;
        }

        canvasHole = holeCurrent;
        drawCanvas();
        animFrame = requestAnimationFrame(animateHole);
    }

    function setHole(rect, pad, r) {
        holeTarget = {
            x: rect.left - pad,
            y: rect.top - pad,
            w: rect.width + pad * 2,
            h: rect.height + pad * 2,
            r: r || 12
        };
        if (!holeCurrent) holeCurrent = { ...holeTarget };
        if (animFrame) cancelAnimationFrame(animFrame);
        animFrame = requestAnimationFrame(animateHole);
    }

    function clearHole() {
        holeTarget = null;
        holeCurrent = null;
        canvasHole = null;
        if (animFrame) cancelAnimationFrame(animFrame);
        drawCanvas();
    }

    window.addEventListener('resize', () => {
        resizeCanvas();
        if (isRunning) positionForStep(STEPS[currentStep]);
    });

    window.addEventListener('scroll', () => {
        if (isRunning) positionForStep(STEPS[currentStep]);
    }, true);

    // ---- PUBLIC ----
    window.startTutorial = startTutorial;

    if (btnTutorial) btnTutorial.addEventListener('click', startTutorial);
    if (btnNext) btnNext.addEventListener('click', nextStep);
    if (btnSkip) btnSkip.addEventListener('click', endTutorial);

    if (overlay) overlay.addEventListener('click', function(e) {
        if (!e.target.closest('.tutorial-card') && !e.target.closest('.tutorial-btn-next') && !e.target.closest('.tutorial-btn-skip')) {
            nextStep();
        }
    });

    document.addEventListener('keydown', function(e) {
        if (!isRunning) return;

        if (e.key === 'Escape') { endTutorial(); return; }

        const editable = e.target.closest('input, textarea, select, button, [contenteditable="true"]');
        if (e.key === 'ArrowRight' && !editable) { nextStep(); return; }
        if (e.key === 'Enter' && !editable) { nextStep(); return; }

        if (e.key === 'Tab') {
            const focusables = [...card.querySelectorAll('button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')];
            if (!focusables.length) return;
            const primero = focusables[0];
            const ultimo = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === primero) {
                e.preventDefault();
                ultimo.focus();
            } else if (!e.shiftKey && document.activeElement === ultimo) {
                e.preventDefault();
                primero.focus();
            }
        }
    });

    function startTutorial() {
        currentStep = 0;
        isRunning = true;
        elementoAnterior = document.activeElement;

        // En móvil, el tutorial siempre trabaja sobre el editor.
        if (document.body.classList.contains('show-preview')) {
            document.body.classList.remove('show-preview');
            const toggle = document.getElementById('btn-toggle-view');
            if (toggle) {
                toggle.textContent = '👁';
                toggle.setAttribute('aria-label', 'Ver menú');
            }
        }
        resizeCanvas();
        overlay.classList.remove('hidden');
        overlay.classList.add('active');
        renderStep(currentStep, 'forward');
        if (btnNext) btnNext.focus();
    }

    function nextStep() {
        if (currentStep >= STEPS.length - 1) {
            endTutorial();
            return;
        }
        currentStep++;
        renderStep(currentStep, 'forward');
    }

    function endTutorial() {
        isRunning = false;
        clearHole();
        overlay.classList.add('hidden');
        overlay.classList.remove('active');
        card.style.opacity = '0';
        card.style.transform = 'scale(0.9)';
        setTimeout(() => {
            card.style.opacity = '';
            card.style.transform = '';
        }, 300);
        if (elementoAnterior && typeof elementoAnterior.focus === 'function') elementoAnterior.focus();
    }

    function renderStep(index, direction) {
        const step = STEPS[index];
        const total = STEPS.length;

        progressBar.style.width = (index / (total - 1) * 100) + '%';
        badge.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');

        card.style.transition = 'opacity 0.18s ease, transform 0.18s ease';
        card.style.opacity = '0';
        card.style.transform = direction === 'forward' ? 'translateX(10px)' : 'translateX(-10px)';

        setTimeout(() => {
            if (!isRunning) return;
            emojiEl.textContent = step.emoji;
            const traduccion = window.capicafeIdioma === 'en' ? STEP_I18N_EN[step.title] : null;
            titleEl.textContent = traduccion ? traduccion.title : step.title;
            descEl.innerHTML = traduccion ? traduccion.desc : step.desc;
            btnNext.textContent = traduccion ? traduccion.btn : (step.btnText || 'Siguiente →');
            btnSkip.textContent = window.capicafeIdioma === 'en' ? 'Skip tutorial' : 'Saltar tutorial';
            btnSkip.style.display = index === total - 1 ? 'none' : 'inline';

            positionForStep(step);
            card.style.opacity = '1';
            card.style.transform = 'translateX(0)';
        }, 180);
    }

    function estaVisible(el) {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.width > 1 && r.height > 1 &&
               r.top >= -2 && r.left >= -2 &&
               r.bottom <= window.innerHeight + 2 && r.right <= window.innerWidth + 2;
    }

    function centrarYResolver(selector) {
        const el = selector ? document.querySelector(selector) : null;
        if (!el) return null;
        try {
            el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
        } catch (e) { /* navegador sin scrollIntoView */ }
        return estaVisible(el) ? el : null;
    }

    function resolverObjetivo(step) {
        let objetivo = centrarYResolver(step.target);
        if (objetivo) return objetivo;

        objetivo = centrarYResolver(step.fallbackTarget);
        if (objetivo) return objetivo;

        // Si el elemento existe pero está cortado o colapsado, usar un ancestro visible.
        let nodo = (step.target && document.querySelector(step.target)) ||
                   (step.fallbackTarget && document.querySelector(step.fallbackTarget));
        while (nodo && nodo !== document.body) {
            if (estaVisible(nodo)) return nodo;
            nodo = nodo.parentElement;
        }
        return null;
    }

    function positionForStep(step) {
        const targetEl = resolverObjetivo(step);

        if (targetEl) {
            const rect = targetEl.getBoundingClientRect();
            const pad = 10;
            setHole(rect, pad, 10);
            spotlight.style.display = 'block';
            spotlight.style.left = (rect.left - pad) + 'px';
            spotlight.style.top = (rect.top - pad) + 'px';
            spotlight.style.width = (rect.width + pad * 2) + 'px';
            spotlight.style.height = (rect.height + pad * 2) + 'px';
            spotlight.classList.remove('hidden-spot');
        } else {
            clearHole();
            spotlight.classList.add('hidden-spot');
            spotlight.style.display = 'none';
        }

        placeCard(step.cardPos, targetEl);
    }

    function placeCard(position, targetEl) {
        const cardW = Math.min(320, window.innerWidth - 24);
        const cardH = 280; // approx
        const margin = 18;
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        arrow.className = 'tutorial-arrow';
        arrow.style.display = 'none';

        let left, top;

        if (!targetEl || position === 'center') {
            left = (vw - cardW) / 2;
            top = (vh - cardH) / 2;
            card.style.left = left + 'px';
            card.style.top = top + 'px';
            card.style.right = 'auto';
            card.style.bottom = 'auto';
            return;
        }

        const rect = targetEl.getBoundingClientRect();

        if (position === 'right') {
            left = rect.right + margin + 14;
            top = Math.max(20, rect.top - 20);
            if (top + cardH > vh - 20) top = vh - cardH - 20;
            if (left + cardW > vw - 10) left = rect.left - cardW - margin;
            arrow.style.display = 'block';
            arrow.classList.add(left < rect.left ? 'arrow-right' : 'arrow-left');
            arrow.style.left = (left < rect.left ? left + cardW : left - 12) + 'px';
            arrow.style.top = (Math.min(rect.top + rect.height / 2, top + 60) - 10) + 'px';
            arrow.style.right = 'auto';
            arrow.style.bottom = 'auto';
        } else if (position === 'bottom-right') {
            left = rect.right + margin;
            top = rect.bottom + margin;
            if (left + cardW > vw - 10) left = vw - cardW - 10;
            arrow.style.display = 'block';
            arrow.classList.add('arrow-up');
            arrow.style.left = (rect.left + rect.width / 2 - 10) + 'px';
            arrow.style.top = (rect.bottom + 2) + 'px';
            arrow.style.right = 'auto';
            arrow.style.bottom = 'auto';
        } else if (position === 'top-right') {
            left = rect.right + margin;
            top = rect.top - cardH - margin;
            if (top < 10) top = rect.bottom + margin;
            if (left + cardW > vw - 10) left = vw - cardW - 10;
            arrow.style.display = 'block';
            arrow.classList.add('arrow-down');
            arrow.style.left = (rect.left + rect.width / 2 - 10) + 'px';
            arrow.style.top = (top + cardH) + 'px';
            arrow.style.right = 'auto';
            arrow.style.bottom = 'auto';
        } else {
            left = (vw - cardW) / 2;
            top = (vh - cardH) / 2;
        }

        left = Math.max(10, Math.min(left, vw - cardW - 10));
        top = Math.max(10, Math.min(top, vh - cardH - 10));

        card.style.left = left + 'px';
        card.style.top = top + 'px';
        card.style.right = 'auto';
        card.style.bottom = 'auto';
    }

    // Permite volver a verlo manualmente desde ⚙ → Repetir tutorial.
    window.reiniciarTutorial = function () {
        try {
            localStorage.removeItem('capicafe_tutorial_seen');
            localStorage.setItem('capicafe_tutorial_version', TUTORIAL_VERSION);
        } catch (e) { /* almacenamiento no disponible */ }
        startTutorial();
    };

    // Primera visita (o primera carga tras una actualización): mostrar una sola vez.
    try {
        if (localStorage.getItem('capicafe_tutorial_version') !== TUTORIAL_VERSION) {
            localStorage.removeItem('capicafe_tutorial_seen');
            localStorage.setItem('capicafe_tutorial_version', TUTORIAL_VERSION);
        }
        if (!localStorage.getItem('capicafe_tutorial_seen')) {
            localStorage.setItem('capicafe_tutorial_seen', '1');
            setTimeout(() => { if (!isRunning) startTutorial(); }, 900);
        }
    } catch (e) { /* almacenamiento no disponible */ }
})();
