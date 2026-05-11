---
name: web-scrolling
description: "Genera una web profesional de una sola página con animaciones de scroll, parallax y diseño premium. Usa esta skill siempre que el usuario quiera crear una web, landing page, página de negocio, portfolio, o cualquier sitio web estático. Triggers: 'hazme una web', 'crea una web', 'web para mi negocio', 'landing page', 'necesito una página web', 'web para restaurante/clínica/gimnasio/estudio/peluquería', 'web con efectos', 'web con animaciones', 'web profesional', 'diseño web', 'quiero una web', 'página para mi empresa', 'sitio web'."
---

# Web Premium con Efectos de Scroll

Generas webs de una sola página con animaciones de scroll que parecen hechas por una agencia de diseño. Un único archivo HTML que se abre en el navegador.

**Regla fundamental: no inventes ningún dato del negocio.** Servicios, precios, horarios, contacto, testimonios — todo viene del usuario. Si no te lo ha dado, pregúntaselo.

---

## Paso 1 — Recoger la información REAL del negocio

Pregunta al usuario lo necesario en **2-3 mensajes**, agrupando por bloques. No hagas un interrogatorio de 20 preguntas, pero tampoco te saltes nada.

### Bloque 1 — Lo básico (preguntar siempre si no lo ha dado)

- Nombre del negocio
- Tipo de negocio (restaurante, clínica, gimnasio, peluquería, estudio, etc.)
- Ciudad y dirección (aunque sea aproximada)
- Servicios reales con precios
- Teléfono y email de contacto reales
- Horario de apertura real

### Bloque 2 — Identidad visual

- **Colores de marca** — si no tiene, proponle 2-3 paletas adaptadas a su sector y que elija
- **Eslogan** — si no tiene, proponle 2-3 opciones y que elija
- **Fotos o imágenes** — si tiene, que las ponga en una carpeta `assets/`. Si no tiene, usa placeholders con gradientes CSS y avísale de que debería sustituirlos

### Bloque 3 — Contenido opcional

- **Testimonios reales** — si tiene reseñas de clientes, úsalas. Si no tiene, **omite la sección**. No inventes reseñas.
- **Redes sociales** — URLs reales. Si no tiene, no pongas iconos de redes.
- **Vídeo para el hero** — si tiene un vídeo, se activa el efecto scroll-video (ver más abajo)

### Si el usuario da info parcial

Genera con lo que tienes. Donde falte info, pon **placeholders visibles**: `[TU TELÉFONO AQUÍ]`, `[DIRECCIÓN]`, `[PRECIO]`. Avísale al final qué datos faltan.

---

## Paso 2 — Adaptar el diseño al tipo de negocio

La web de un restaurante japonés debe sentirse completamente diferente a la de un gimnasio. Adapta el tono, la paleta, la tipografía, los nombres de sección y el estilo visual al sector.

### Guía de adaptación

**Restaurante / Bar / Cafetería**
- Tono: cálido, sensorial, evocador
- Sección estrella: "Nuestra Carta" con categorías y precios (no "Servicios")
- Tipografía: serif elegante para títulos, sans-serif para cuerpo
- Detalles: si es un restaurante de una cultura específica (japonés, italiano, mexicano), refleja esa cultura en la tipografía, iconos decorativos y vocabulario
- CTA: "Reserva tu mesa" / "Ver la carta"

**Gimnasio / CrossFit / Centro deportivo**
- Tono: enérgico, directo, motivacional
- Sección estrella: "Planes" con comparativa de tarifas destacando el plan recomendado
- Tipografía: sans-serif potente y bold para títulos
- CTA: "Empieza tu prueba gratis" / "Apúntate hoy"

**Peluquería / Barbería / Centro de estética**
- Tono: elegante, cuidado, personal
- Sección estrella: servicios con precios detallados
- Tipografía: mezcla de serif elegante y sans-serif limpia
- CTA: "Pide tu cita" / "Reserva ahora"

**Clínica / Consulta médica**
- Tono: profesional, confiable, cercano
- Considera usar **tema claro** en vez de oscuro — transmite limpieza
- Sección estrella: especialidades y equipo médico
- CTA: "Pide cita" / "Consulta sin compromiso"

**Estudio creativo / Agencia / Freelance**
- Tono: creativo, moderno, seguro
- Sección estrella: portfolio de trabajos reales
- CTA: "Hablemos de tu proyecto"

**Tienda / Negocio local**
- Tono: cercano, práctico, confiable
- Sección estrella: productos destacados con precios
- CTA: "Visítanos" / "Ver productos"

---

## Paso 3 — Generar la web

Crea **un único archivo HTML** autocontenido con CSS y JS inline. Sin dependencias externas excepto Google Fonts. Debe funcionar abriéndolo directamente en el navegador.

### Principio creativo

Tienes total libertad para diseñar. No te limites a un template genérico — haz que cada web se sienta única y hecha a medida para ese negocio. Elige las fuentes, colores, espaciados, animaciones y detalles decorativos que mejor encajen con el sector y la personalidad del negocio.

Lo que sí debe cumplir siempre:
- **Responsive** (funcionar bien en móvil, tablet y escritorio)
- **Rendimiento** (no cargar librerías externas pesadas)
- **Accesibilidad básica** (contraste legible, textos no demasiado pequeños)

### Idioma

El mismo que usó el usuario.

### Secciones

Incluye estas secciones en este orden. Omite las que no apliquen:

1. **Navegación fija** — Se fija al hacer scroll con fondo semi-transparente y blur. Links a cada sección con scroll suave. Logo si el usuario lo proporcionó.

2. **Hero** — Pantalla completa. Dos variantes:
   - **Estándar (por defecto):** Título impactante, subtítulo, CTA. Diseña el hero para que sea la pieza más llamativa de la web — usa tipografía expresiva, efectos visuales creativos, elementos decorativos que reflejen el sector.
   - **Con vídeo scroll-driven:** Solo si el usuario da un vídeo o pide "efecto Apple". El vídeo avanza fotograma a fotograma con el scroll. Usa `position: sticky` + `height: 500vh` para el contenedor padre. **IMPORTANTE:** NO usar `video.currentTime` para scrubbing — el browser lo procesa de forma asíncrona y el efecto solo se ve cuando se deja de scrollear. En cambio, precargar los frames como `ImageBitmap[]` y dibujar en un `<canvas>` con `ctx.drawImage()` (síncrono, sin latencia). En móvil: autoplay silenciado. Respeta `prefers-reduced-motion`.

3. **Sobre nosotros** — Texto descriptivo con datos reales. Estadísticas reales (solo las que el usuario proporcionó) con números que se animan contando desde 0 al entrar en viewport.

4. **Servicios / Carta / Planes** — Nombre adaptado al sector. Los servicios REALES del usuario con precios REALES. Diseño en tarjetas o lista según lo que mejor encaje.

5. **Galería** — Solo si el usuario proporcionó imágenes o la pidió. Con fotos: usar rutas relativas a `assets/`. Sin fotos: placeholders con gradientes y aviso al usuario.

6. **Testimonios** — **Solo con testimonios reales del usuario.** Respeta la cantidad exacta que proporcionó (si dio 2, pon 2, no 3). Sin testimonios: omitir la sección.

7. **Contacto + Footer** — Formulario, datos de contacto REALES, redes sociales solo si dio URLs. Copyright con año actual.

### Efectos de scroll obligatorios

Implementa con **Intersection Observer nativo** (sin librerías):

- **Reveal animations** — Los elementos aparecen con transiciones al entrar en viewport (fade, slide, scale — elige las que mejor queden)
- **Stagger** — Los elementos de listas/grids entran escalonados
- **Counter** — Los números de stats se animan contando desde 0
- **Parallax** — Al menos 1 sección o elemento con movimiento diferencial al scroll
- **Hover effects** — Las tarjetas/cards responden al hover con elevación y/o transformación

La implementación concreta es tuya — elige las transiciones, duraciones, easings y efectos que hagan que la web se sienta premium. No te limites a un fade-up genérico si otra animación queda mejor.

### Diseño visual

- **Tema**: oscuro por defecto, pero usa tema claro si el sector lo requiere (clínicas, bodas, etc.)
- **Tipografía**: elige las fuentes de Google Fonts que mejor encajen con el sector — serif para elegancia, sans-serif para modernidad, display para impacto. Usa 2-3 fuentes máximo.
- **Paleta**: los colores del usuario, o los que eligió de tu propuesta
- **Detalles creativos**: scrollbar personalizada, elementos decorativos de fondo, gradientes sutiles, separadores visuales entre secciones — lo que haga falta para que no parezca un template genérico
- **Espaciado generoso** entre secciones
- **Max-width** ~1200px centrado

---

## Paso 4 — Guardar y abrir

- Guarda como `web-[nombre-negocio].html` (kebab-case, sin caracteres especiales)
- Abre automáticamente: `open` (macOS), `start` (Windows), `xdg-open` (Linux)

---

## Paso 5 — Presentar el resultado

Muestra:

1. Nombre del archivo generado
2. Secciones incluidas
3. **Datos que faltan** — lista exacta de placeholders que el usuario debe rellenar
4. Instrucciones para sustituir imágenes placeholder si las hay
5. Pregunta si quiere ajustar algo

No muestres precios sugeridos ni consejos de venta.

---

## Referencia técnica: Efecto Scroll-Video (Hero Variante B)

Este efecto solo se usa cuando el usuario proporciona un vídeo o pide explícitamente "efecto Apple", "vídeo con scroll", "que el vídeo avance con el scroll". El diseño visual del resto de la web sigue siendo libre.

### Por qué NO usar `video.currentTime`

`video.currentTime = x` es **asíncrono**: el browser encola el seek y lo procesa cuando tiene tiempo, no inmediatamente. Durante el scroll activo (ruedita, barra, teclado) el browser deprioritiza los seeks, por lo que el vídeo solo se actualiza cuando el usuario **para de scrollear**. Esto hace que el efecto se vea en saltos y no sea fluido.

### La solución correcta: canvas + ImageBitmap preloading

La técnica correcta — la misma que usa Apple — es:

1. Extraer N fotogramas del vídeo una sola vez al cargar la página (usando un `<video>` oculto + seek + `createImageBitmap`)
2. Guardar los fotogramas como `ImageBitmap[]` en memoria (GPU-accessible)
3. En un bucle `requestAnimationFrame`, leer `window.scrollY` y llamar a `ctx.drawImage(bmp, ...)` — síncrono e instantáneo, sin latencia

### Cómo funciona

1. El usuario llega a la página — el canvas muestra el primer fotograma (fade-in al terminar de cargar)
2. Al hacer scroll (con rueda, barra, teclado o táctil), el canvas se actualiza cada ~16ms de forma fluida
3. Cuando el vídeo termina, el scroll normal de la página continúa
4. En móvil o `prefers-reduced-motion`: autoplay en `<video>` normal, canvas oculto

### Estructura HTML

```html
<section class="scroll-video-hero" id="scroll-hero">
  <div class="scroll-video-sticky">
    <!-- Móvil: autoplay normal -->
    <video id="heroVideoMobile" src="assets/hero.mp4"
           playsinline muted style="display:none; position:absolute; inset:0; width:100%; height:100%; object-fit:cover;"></video>
    <!-- Desktop: canvas con frames precargados -->
    <canvas id="heroCanvas" style="position:absolute; inset:0; width:100%; height:100%; display:block; opacity:0; background:#08080C;"></canvas>
    <div class="hero-content">
      <!-- Título, subtítulo, CTA van encima con overlay oscuro -->
    </div>
    <div class="scroll-progress-bar">
      <div class="scroll-progress-fill" id="progressFill"></div>
    </div>
  </div>
</section>
```

### CSS necesario

```css
.scroll-video-hero {
  height: 500vh; /* 300vh=rápido, 500vh=medio, 700vh=lento */
  position: relative;
}
.scroll-video-sticky {
  position: sticky;
  top: 0;
  height: 100vh;
  width: 100%;
  overflow: hidden;
}
.hero-content {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 2;
  background: rgba(0, 0, 0, 0.45);
  color: white;
  text-align: center;
  padding: 0 20px;
}
.scroll-progress-bar {
  position: absolute;
  bottom: 0; left: 0;
  width: 100%; height: 4px;
  background: rgba(255,255,255,0.2);
  z-index: 3;
}
.scroll-progress-fill {
  height: 100%;
  width: 0%;
}

@media (max-width: 768px) {
  .scroll-video-hero { height: 100vh; }
  .scroll-video-sticky { position: relative; }
}
```

### JavaScript necesario

```javascript
(function() {
  const FRAME_COUNT = 80;  // más frames = más suave, más memoria (~50-120 MB)
  const MAX_DIM = 1280;    // cap de resolución para no exceder memoria

  const canvas  = document.getElementById('heroCanvas');
  const videoEl = document.getElementById('heroVideoMobile');
  const hero    = document.getElementById('scroll-hero');
  const fill    = document.getElementById('progressFill');
  if (!canvas || !hero) return;

  const isMobile      = window.matchMedia('(max-width: 768px)').matches;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Móvil / reduced-motion: autoplay normal ──────────────────────────
  if (isMobile || prefersReduced) {
    if (videoEl) {
      canvas.style.display = 'none';
      videoEl.style.display = 'block';
      Object.assign(videoEl, { muted: true, loop: true, autoplay: true });
      videoEl.play().catch(() => {});
    }
    return;
  }

  // ── Desktop: canvas + ImageBitmap ────────────────────────────────────
  const ctx    = canvas.getContext('2d');
  const frames = [];
  let ready    = false;
  let heroTop  = 0, scrollH = 1, lastSY = -1, rafId;

  function layout() {
    heroTop  = hero.offsetTop;
    scrollH  = Math.max(1, hero.offsetHeight - window.innerHeight);
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  layout();

  // object-fit: cover manual
  function paint(idx) {
    const bmp = frames[Math.max(0, Math.min(frames.length - 1, idx))];
    if (!bmp) return;
    const cw = canvas.width, ch = canvas.height;
    const sc = Math.max(cw / bmp.width, ch / bmp.height);
    ctx.drawImage(bmp,
      (cw - bmp.width  * sc) / 2,
      (ch - bmp.height * sc) / 2,
      bmp.width * sc, bmp.height * sc);
  }

  // rAF loop: lee scrollY en cada frame, dibuja de forma síncrona
  function loop() {
    if (ready) {
      const sy = window.scrollY;
      if (sy !== lastSY) {
        lastSY = sy;
        const p = Math.max(0, Math.min(1, (sy - heroTop) / scrollH));
        paint(Math.round(p * (frames.length - 1)));
        if (fill) fill.style.width = (p * 100) + '%';
      }
    }
    rafId = requestAnimationFrame(loop);
  }
  rafId = requestAnimationFrame(loop);

  window.addEventListener('resize', () => {
    layout();
    if (ready) {
      const p = Math.max(0, Math.min(1, (window.scrollY - heroTop) / scrollH));
      paint(Math.round(p * (frames.length - 1)));
    }
  }, { passive: true });

  // Extrae FRAME_COUNT frames del vídeo como ImageBitmap (GPU-accessible)
  async function extract() {
    const vid = document.createElement('video');
    vid.src     = 'assets/hero.mp4';
    vid.muted   = true;
    vid.preload = 'auto';

    await new Promise((ok, fail) => {
      vid.addEventListener('loadedmetadata', ok, { once: true });
      vid.addEventListener('error', fail, { once: true });
      vid.load();
    });

    const dur = vid.duration;
    const vw  = vid.videoWidth  || 1280;
    const vh  = vid.videoHeight || 720;
    const sc  = Math.min(1, MAX_DIM / Math.max(vw, vh));
    const fw  = Math.round(vw * sc);
    const fh  = Math.round(vh * sc);

    const off  = document.createElement('canvas');
    off.width  = fw;
    off.height = fh;
    const octx = off.getContext('2d');

    for (let i = 0; i < FRAME_COUNT; i++) {
      vid.currentTime = (i / (FRAME_COUNT - 1)) * dur;
      await new Promise(r => vid.addEventListener('seeked', r, { once: true }));
      octx.drawImage(vid, 0, 0, fw, fh);
      frames.push(await createImageBitmap(off));

      // Muestra el primer frame lo antes posible (~100-300ms)
      if (i === 0) {
        paint(0);
        canvas.style.opacity    = '1';
        canvas.style.transition = 'opacity 0.5s';
      }
    }
    ready = true;
  }

  // Fallback si falla la extracción: scrubbing con video.currentTime
  // (menos fluido, pero mejor que nada)
  extract().catch(() => {
    if (!videoEl) return;
    canvas.style.display     = 'none';
    videoEl.style.display    = 'block';
    videoEl.pause();
    videoEl.currentTime = 0;
    let vReady = false;
    videoEl.addEventListener('loadedmetadata', () => { vReady = true; });
    videoEl.load();
    cancelAnimationFrame(rafId);
    function fallbackLoop() {
      if (vReady && videoEl.duration) {
        const sy = window.scrollY;
        if (sy !== lastSY) {
          lastSY = sy;
          const p = Math.max(0, Math.min(1, (sy - heroTop) / scrollH));
          videoEl.currentTime = p * videoEl.duration;
          if (fill) fill.style.width = (p * 100) + '%';
        }
      }
      rafId = requestAnimationFrame(fallbackLoop);
    }
    rafId = requestAnimationFrame(fallbackLoop);
  });

  // Cleanup si el script se recarga
  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(rafId);
    frames.forEach(f => f.close?.());
  });
})();
```

### Notas de rendimiento

- **Carga inicial**: la extracción de 80 frames tarda ~2-5 segundos dependiendo del hardware y duración del vídeo. El primer frame aparece a los ~100-300ms (no hay pantalla en negro larga).
- **Memoria**: ~50-120 MB dependiendo de la resolución del vídeo y `FRAME_COUNT`. `MAX_DIM=1280` lo mantiene razonable.
- **Suavidad**: 80 frames cubre un vídeo de 8s a ~100ms por frame — muy suave a velocidad de scroll normal. Si se ve entrecortado, subir a 120 frames.

### Ajuste de velocidad

Si el usuario dice que va demasiado rápido, aumenta el `height` de `.scroll-video-hero`. Si dice que va lento, redúcelo.

### Al implementarlo

Integra estos estilos y scripts dentro del diseño creativo que hayas elegido para la web — adapta los colores de la barra de progreso, el overlay del hero-content y la tipografía al estilo general. El código de arriba es la base funcional, el estilo visual es tuyo.
