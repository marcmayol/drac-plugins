# clickable-paths

[English](README.md) · **Español**

Un mod de Claude Code que convierte en enlaces las rutas de archivo y las URL de las respuestas de Claude. Con Ctrl+clic (Cmd+clic en macOS) el archivo se abre con su programa: el `.docx` en Word, el `.mp4` en el reproductor y la web en el navegador. Ya no hace falta copiar la ruta y abrirla a mano en el Explorador.

```text
● He guardado el informe en C:\Users\tu\Informes\Informe T4.docx
                            └─ Ctrl+clic lo abre en Word
```

Qué se convierte en enlace:

- Las rutas absolutas, con comillas invertidas o sin ellas: `C:\Users\tu\demo.mp4`, `D:/videos/demo.mp4`, `/home/tu/notas.md`, `/Users/tu/notas.md`, `~/notas.md`. Una ruta Unix suelta necesita dos tramos (`/etc/hosts`), así que `/help` sigue siendo texto.
- Las rutas relativas entre comillas invertidas, a partir de la carpeta de la sesión: `src/app/main.ts:42` abre `src/app/main.ts`.
- Los enlaces markdown que apuntan a una ruta: `[el informe](C:\Informes\t4.docx)`.
- Las URL.

Los bloques de código no se tocan, ni el texto que no lleva rutas.

## Instalación

```text
/plugin marketplace add marcmayol/drac-plugins
/plugin install clickable-paths@drac
```

## Requisitos

Un terminal que abra enlaces OSC 8: Windows Terminal, el terminal de VS Code, iTerm2, Ghostty, WezTerm o kitty. No hay que instalar nada más.

Terminal.app, el de macOS, no dibuja enlaces OSC 8. Allí Claude Code escribe la dirección detrás de la ruta, `/etc/hosts (file:///etc/hosts)`, y Terminal.app la abre con Cmd+doble clic o con clic derecho y «Abrir URL».

## Cómo funciona

Un hook `ui.render` sobre `AssistantMessage` cambia el markdown de la respuesta antes de que Claude Code la dibuje y convierte cada ruta en un enlace `file:///`. Claude Code dibuja esos enlaces como OSC 8 y el terminal los abre con Ctrl+clic. Solo cambia el dibujo: el mensaje guardado, `/copy` y lo que lee el modelo siguen igual.

## Desarrollo

```bash
claude plugin validate .
claude plugin test .
```

MIT © Marc Mayol
