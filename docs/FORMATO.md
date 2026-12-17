# El formato `.globos`

Un archivo `.globos` es un **ZIP común** con otra extensión. Podés cambiarle la extensión a `.zip` y abrirlo con cualquier descompresor para ver lo que tiene adentro: no hay nada escondido ni cifrado.

```
mi-capitulo.globos
├── manifest.json     ← qué es y con qué versión se guardó
├── project.json      ← globos, textos, estilos, conectores, orden de las tiras
├── images/           ← las páginas o tiras originales, tal cual las cargaste
│   ├── a1b2c.png
│   └── …
└── fonts/            ← las fuentes que subiste al proyecto (si hay)
    └── Anime_Ace_normal_normal.ttf
```

## `manifest.json`

```json
{
  "format": "globos",
  "version": 1,
  "app": "Globos",
  "savedAt": "2026-12-17T03:56:27.570Z",
  "name": "Delirium ep 3",
  "images": 26,
  "balloons": 57
}
```

- `format` siempre es `"globos"`.
- `version` es la versión del formato. Si cambia de forma incompatible, sube este número y Globos avisa al abrir un archivo de una versión más nueva.

## `project.json`

El proyecto completo, sin las imágenes adentro: cada imagen y cada fuente apunta a su archivo dentro del ZIP.

| Campo | Qué es |
|---|---|
| `name` | Nombre del proyecto |
| `lang` | Idioma activo (`en`, `es`, `pt`, `it`, `fr`) |
| `images[]` | Tiras en orden de lectura: `id`, `name` (nombre del archivo original), `w`, `h`, `src` (ruta dentro del ZIP, p. ej. `images/a1b2c.png`) |
| `balloons[]` | Globos, SFX, textos y mensajes: posición (`x`, `y` en píxeles sobre la tira completa), `type`, `text` (un texto por idioma), `style` (forma, colores, fuente, efectos), `tail` y `xtails` (colas) |
| `links[]` | Conectores entre globos (`a`, `b`, grosor, curvatura) |
| `styles[]` | Estilos guardados del proyecto |
| `fonts[]` | Fuentes subidas: `name`, `weight`, `style`, `src` (ruta dentro del ZIP) |
| `typeMem` | Últimos valores usados por tipo de globo |

Las coordenadas están en píxeles de las imágenes originales, así que el proyecto se ve igual a cualquier zoom y en cualquier computadora.

## Compatibilidad

- Globos también abre las copias viejas `.globos.json` (un JSON con las imágenes adentro en base64).
- Las imágenes se guardan sin recomprimir: lo que sale es exactamente lo que entró.
