# Drac Plugins

![drac: un dragón rojo enroscado alrededor de una red de agentes de IA](assets/social-preview.png)

[English](README.md) · **Español**

Plugins y mods de Claude Code de [Marc Mayol](https://github.com/marcmayol), en un solo marketplace.

| Plugin | Qué hace |
| --- | --- |
| [meter-for-claude-code](plugins/meter-for-claude-code/README.es.md) | El uso de tu plan abajo a la derecha del prompt: `5h 42% · 7d 20% · M 7%`. Las ventanas de 5 horas y semanal tal como las da `/usage`, más una estimación del mes calibrada con tus transcripciones. `/meter` muestra los reinicios y las semanas anteriores. |
| [context-bar](plugins/context-bar/README.es.md) | La ventana de contexto como una barra al lado del medidor, con una marca donde salta el auto-compact: `ctx ━━━━━━━───┃─ 58% · compact 84%`. Verde mientras hay sitio, ámbar a 25 puntos del compact y rojo a 10. |
| [clickable-paths](plugins/clickable-paths/README.es.md) | Las rutas de archivo y las URL de las respuestas de Claude se convierten en enlaces: Ctrl+clic en `C:\Informes\t4.docx` y se abre en Word, un vídeo en el reproductor y una web en el navegador. Ya no hay que copiar rutas al Explorador. |
| [humanizar](plugins/humanizar/README.es.md) | Limpia y puntúa textos en español (0-100) para que no suenen a IA: caracteres invisibles, negritas Unicode, relleno, «no es X, es Y», rayas, muros de hashtags. `/humanizar` para posts, artículos, correos o README. Heurísticas locales, sin API. También funciona en otros 14 agentes (Codex, Gemini CLI, Cursor, OpenCode…) como servidor MCP. |
| [verify-seo-for-agents](https://github.com/marcmayol/verify-seo-for-agents/blob/main/README.es.md) | Comprueba si una web está preparada para agentes de IA y arregla lo que falla: 23 comprobaciones, un nivel de 0 a 5 y una guía para cada fallo. Funciona en tu ordenador y escanea `localhost`. `/verify-seo` para escanear y arreglar. Descarga su binario la primera vez, para Windows, macOS y Linux. También funciona en otros 14 agentes como servidor MCP. |
| [omoikane](https://github.com/marcmayol/omoikane/blob/master/README.es.md) | Memoria a largo plazo: lo que Claude aprende en una sesión vuelve en la siguiente. Un fichero SQLite local, aviso de duplicados y, en cada mensaje, solo las memorias que de verdad tienen que ver (o ninguna). Descarga su propio binario `omoi` la primera vez. También nombra los subagentes `Proyecto: tarea`, para saber a qué sesión pertenece cada uno (era el plugin agent-names). |
| [aloud](https://github.com/marcmayol/aloud/blob/main/README.es.md) | Lee en voz alta las respuestas de Claude, en local y en español, para que puedas alejarte de la pantalla. Se enciende por sesión con `/aloud`. Si escribes o dictas, se calla. Descarga su propio binario la primera vez, y la voz (unos 400 MB), la primera vez que lo enciendes. |
| [drac](plugins/drac/README.es.md) | Para que Claude escriba Drac, un lenguaje con tipos y sintaxis al estilo de Python que compila a PHP 8.3+. Trae una skill con el lenguaje y una tabla de PHP a Drac, y herramientas para comprobar (línea, columna y sugerencia en cada error), compilar, ejecutar, formatear y declarar librerías de PHP. Descarga su binario la primera vez. |
| [creality-print](https://github.com/marcmayol/claude-code-creality-print-plugin/blob/main/README.es.md) | Lamina con Creality Print, comprueba el gcode contra la cama real, colores y filamentos mezclados, ranuras del CFS, y maneja impresoras con Creality OS (K2, K1…). No oficial. |

## Instalación

En el prompt de una sesión de Claude Code en el terminal:

```text
/plugin marketplace add marcmayol/drac-plugins
/plugin install meter-for-claude-code@drac
/plugin install context-bar@drac
/plugin install clickable-paths@drac
/plugin install humanizar@drac
/plugin install verify-seo-for-agents@drac
/plugin install creality-print@drac
/plugin install omoikane@drac
/plugin install aloud@drac
/plugin install drac@drac
```

Desde una terminal:

```bash
claude plugin marketplace add marcmayol/drac-plugins
claude plugin install meter-for-claude-code@drac
```

En la app de escritorio, donde `/plugin` no funciona: pulsa + junto al cuadro del prompt, luego Plugins, Add marketplace con `marcmayol/drac-plugins` y después Add plugin.

## Versiones antiguas de Claude Code

meter-for-claude-code, context-bar, clickable-paths, humanizar, aloud y drac son módulos de hooks (mods): corren dentro de Claude Code y no necesitan nada más instalado. Claude Code 2.1.310 los carga solo en los plugins instalados; las versiones anteriores (la 2.1.282, por ejemplo) se los saltan si no se pone `CLAUDE_CODE_ENABLE_FUNCTION_HOOKS=1` en el entorno. Si `/meter` sale como comando desconocido o el pie no muestra nada, haz `claude update` o pon esa variable.

## Añadir un plugin

Un plugin puede vivir aquí, en `plugins/<nombre>/` (`"source": "./plugins/<nombre>"`), o seguir en su propio repositorio y estar solo listado (`"source": { "source": "github", "repo": "<owner>/<repo>" }`). Añade su entrada a [`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json) y compruébalo con:

```bash
claude plugin validate .
claude plugin validate ./plugins/<nombre>
```

MIT © Marc Mayol
