document.addEventListener('DOMContentLoaded', () => {
    // Header shadow on scroll
    const header = document.getElementById('main-header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Mobile Menu Toggle
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileBtn) {
        mobileBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            // Basic styles for active mobile menu would be needed in CSS if expanded
        });
    }

    // Reveal Animations using Intersection Observer
    const observerOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
    revealElements.forEach(el => revealObserver.observe(el));

    // Carrusel de servicios
    // Las flechas avanzan una "pantalla" de tarjetas y los puntos indican por dónde vas.
    const track = document.getElementById('services-track');
    if (track) {
        const prevBtn = document.querySelector('.carousel-prev');
        const nextBtn = document.querySelector('.carousel-next');
        const dots = document.getElementById('services-dots');

        const maxScroll = () => track.scrollWidth - track.clientWidth;

        // Cuánto avanza cada pulsación: el número entero de tarjetas que caben a la
        // vista, para que nunca quede una tarjeta cortada por la mitad.
        const salto = () => {
            const tarjeta = track.querySelector('.service-card');
            if (!tarjeta) return track.clientWidth;
            const hueco = parseFloat(getComputedStyle(track).columnGap) || 0;
            const paso = tarjeta.getBoundingClientRect().width + hueco;
            return Math.max(1, Math.floor(track.clientWidth / paso)) * paso;
        };

        // Animamos el scroll a mano en lugar de delegar en behavior:'smooth'. Así
        // controlamos la duración y el destino exacto (un número entero de tarjetas)
        // en todos los navegadores por igual. Durante el movimiento desactivamos el
        // snap para que no tire de la animación, y lo devolvemos al terminar: es
        // quien alinea las tarjetas al deslizar con el dedo en el móvil.
        let animacion = null;
        const irHasta = (destino) => {
            const desde = track.scrollLeft;
            const recorrido = Math.max(0, Math.min(destino, maxScroll())) - desde;
            if (Math.abs(recorrido) < 1) return;

            // Si ya había una animación en marcha la cortamos. El snap no se guarda
            // y se restaura: siempre se limpia el override al acabar, para que dos
            // pulsaciones seguidas no puedan dejarlo desactivado de forma permanente.
            if (animacion) cancelAnimationFrame(animacion);
            track.style.scrollSnapType = 'none';

            const duracion = 420;
            const t0 = performance.now();

            const paso = (ahora) => {
                const avance = Math.min(1, (ahora - t0) / duracion);
                const suave = avance < 0.5
                    ? 2 * avance * avance
                    : 1 - Math.pow(-2 * avance + 2, 2) / 2;
                track.scrollLeft = desde + recorrido * suave;

                if (avance < 1) {
                    animacion = requestAnimationFrame(paso);
                } else {
                    animacion = null;
                    track.style.scrollSnapType = '';
                    refresh();
                }
            };

            animacion = requestAnimationFrame(paso);
        };

        const refresh = () => {
            const max = maxScroll();
            const pos = track.scrollLeft;

            // Margen de 8px: los navegadores dejan restos decimales al hacer scroll
            // suave y con snap, y sin tolerancia las flechas se quedaban activas
            // estando ya al principio o al final del carrusel.
            const margen = 8;
            if (prevBtn) prevBtn.disabled = pos <= margen;
            if (nextBtn) nextBtn.disabled = pos >= max - margen;

            if (dots) {
                const pages = Math.max(1, Math.ceil(track.scrollWidth / track.clientWidth));
                if (dots.children.length !== pages) {
                    dots.innerHTML = '';
                    for (let i = 0; i < pages; i++) {
                        dots.appendChild(document.createElement('span'));
                    }
                }
                const current = max > 0 ? Math.round((pos / max) * (pages - 1)) : 0;
                Array.from(dots.children).forEach((dot, i) => {
                    dot.classList.toggle('is-active', i === current);
                });
            }
        };

        if (prevBtn) {
            prevBtn.addEventListener('click', () => irHasta(track.scrollLeft - salto()));
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => irHasta(track.scrollLeft + salto()));
        }

        track.addEventListener('scroll', () => window.requestAnimationFrame(refresh), { passive: true });
        window.addEventListener('resize', refresh);
        refresh();
    }

    // Álbum fotográfico: al entrar solo se ven Comuniones y Empresas; el botón
    // despliega el resto de categorías en la misma página.
    const albumToggle = document.getElementById('album-toggle');
    const albumExtra = document.getElementById('album-extra');

    if (albumToggle && albumExtra) {
        albumToggle.addEventListener('click', () => {
            const willOpen = albumExtra.hasAttribute('hidden');

            if (willOpen) {
                albumExtra.removeAttribute('hidden');
                albumToggle.textContent = 'VER MENOS IMÁGENES';
                albumToggle.setAttribute('aria-expanded', 'true');
            } else {
                albumExtra.setAttribute('hidden', '');
                albumToggle.textContent = 'VER TODAS LAS IMÁGENES';
                albumToggle.setAttribute('aria-expanded', 'false');
                albumToggle.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        });
    }

    // Formulario de contacto: lo envía FormSubmit. Aquí solo rellenamos la página
    // de "gracias" con el dominio actual, para que funcione igual en local,
    // en preview y en producción sin tocar el HTML.
    const formNext = document.getElementById('form-next');
    if (formNext) {
        formNext.value = window.location.origin + '/gracias.html';
    }
});
