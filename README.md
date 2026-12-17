<p align="center"><img src="build/icon.png" width="96" alt=""></p>

<h1 align="center">Globos</h1>

<p align="center">Lettering para cómics y webtoons: globos de diálogo, SFX y estilos sobre tus páginas.<br>Una app de escritorio con su propio formato de archivo, <code>.glbs</code>.</p>

---

## Descargar

Andá a **[Releases](https://github.com/aranzaisea/globos-studio/releases/latest)** y bajá el archivo para tu sistema:

| Sistema | Archivo |
|---|---|
| Windows | `Globos-Setup-x.y.z.exe` (instalador) o `Globos-Portable-x.y.z.exe` (sin instalar) |
| macOS | `Globos-x.y.z-mac.dmg` |
| Linux | `Globos-x.y.z-linux.AppImage` o `.deb` |

### La primera vez que la abrís

Globos todavía no está firmada con un certificado pago, así que el sistema avisa la primera vez:

- **Windows:** "Windows protegió su PC" → **Más información** → **Ejecutar de todas formas**.
- **macOS:** clic derecho sobre Globos → **Abrir** → **Abrir**. (Si dice que "está dañada": `xattr -cr /Applications/Globos.app` en Terminal.)

## ¿Es una app limpia? Cómo comprobarlo

- **El código está todo acá.** La app son tres archivos: [`main.js`](main.js) (la ventana y los menús), [`preload.js`](preload.js) (lo único que la ventana puede pedirle a tu computadora) y [`app/index.html`](app/index.html) (el editor).
- **Los instaladores los arma GitHub, no una computadora personal.** Cada release sale de [este workflow](.github/workflows/release.yml), a partir del código de ese tag. Los registros de cada build quedan públicos en la pestaña **Actions**.
- **Sumas de verificación.** Cada release incluye `SHA256SUMS-*.txt` para comprobar que el archivo que bajaste es el que se armó.
- **Qué toca en tu computadora:** solo los archivos que vos abrís o guardás desde los diálogos del sistema, y una carpeta de configuración (archivos recientes y, si la cargás, tu clave de IA cifrada).
- **Qué manda a internet:** nada, salvo que configures la IA opcional. En ese caso, solo el texto del guion o del diálogo que le pidas procesar, directo a `api.anthropic.com` con tu propia clave. No hay analíticas ni telemetría.

## Qué hace

- Globos de diálogo, pensamiento, grito, narración, susurro, SFX, texto suelto y mensajes de chat estilo iOS.
- 35 estilos de manga y 16 básicos, y tus propios estilos guardados.
- Colas rectas, curvas, de burbujas, en rayo, hacia adentro y a mano alzada; varias colas por globo.
- Conectores entre globos (una sola cola por cadena, automática).
- Efectos para SFX: degradé, tramas (puntos, líneas, grano, velocidad), volumen, sombra, deformaciones.
- Edición de muchos globos a la vez, con valores "Mixto" como en cualquier editor.
- Idiomas EN / ES / PT / IT / FR por globo, y exportación por idioma.
- **Guion → globos:** pegá un guion en el formato sugerido y arma los globos al instante, sin IA.
- Exportación a PNG / JPG / WEBP en cortes para Webtoon, Tapas o el tamaño que quieras.

## Archivos `.glbs`

Guardás con **Ctrl/Cmd + S** y abrís con **Ctrl/Cmd + O**, como en cualquier programa. Un `.glbs` guarda todo: tus páginas originales, los globos, los textos en todos los idiomas, los estilos y las fuentes que subiste. Es un ZIP común: [cómo está armado](docs/FORMATO.md).

## IA (opcional)

Globos funciona completa sin IA. Si querés traducir automáticamente, revisar diálogos o convertir guiones escritos libremente, tocá **Conectar IA** y elegí **Claude**, **Gemini** o **ChatGPT**:

1. Creá una clave de API en la cuenta de desarrollador de esa empresa ([Anthropic](https://console.anthropic.com/settings/keys), [Google AI Studio](https://aistudio.google.com/apikey) u [OpenAI](https://platform.openai.com/api-keys)).
2. Pegala en Globos y tocá **Conectar**. Globos hace una prueba corta para confirmar que funciona.

- **No es tu suscripción:** ChatGPT Plus, Gemini Advanced o Claude Pro no sirven acá. La API se paga aparte, por uso (Gemini suele tener un nivel gratuito con límites).
- **Privacidad:** el texto de los globos va directo de tu computadora a la empresa que elegiste; Globos no tiene servidor. En la app de escritorio la clave se guarda cifrada por el sistema; en el navegador, solo si marcás "Recordar".

## Fuentes

Las fuentes de cómic populares (Anime Ace, Komika Axis…) tienen licencias que no permiten incluirlas en una app, así que **las subís vos** desde el botón **T**. Quedan dentro de tu archivo `.glbs`. Las fuentes de la interfaz (Inter, Comic Neue, Bangers, Patrick Hand, Bricolage Grotesque, IBM Plex Mono) son de licencia libre (SIL OFL) y vienen incluidas.

## Para desarrolladores

```bash
npm install
npm start          # abre la app
npm run dist       # arma el instalador para tu sistema
```

Para publicar una versión: subí un tag `vX.Y.Z` y GitHub Actions arma los instaladores de los tres sistemas y los adjunta al release.

---

Hecho por **Aran** para letterear *Delirium*.
