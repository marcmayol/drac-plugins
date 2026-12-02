# drac

[English](README.md) · **Español**

Con este plugin, Claude Code escribe [Drac](https://github.com/marcmayol/drac-releases), un lenguaje con tipos y sintaxis al estilo de Python que compila a PHP 8.3+. Tiene null safety, `match` exhaustivo, `Result` con `?` y `==` estricto.

- **Skill `drac`**: el lenguaje, ejemplos, una tabla de PHP a Drac y el catálogo de códigos de error del compilador. Claude la carga cuando crea o cambia un `.drac`.
- **Herramientas**:
  - `comprobar`: diagnósticos con línea, columna, código y sugerencia.
  - `compilar`: el PHP que genera.
  - `ejecutar`: compila y ejecuta un trozo o un fichero con tu PHP, con un límite de 10 s.
  - `formatear`: da formato al código.
  - `declarar`: escribe declaraciones `.d.drac` de clases, funciones y enums de PHP con Reflection.

La primera vez descarga el binario `drac` de tu sistema (macOS, Linux o Windows) en `~/.drac/bin` y comprueba su SHA-256. Si en el `PATH` hay un `drac` de la misma versión o posterior, usa ese; con `DRAC_BIN` puedes indicarle uno concreto.

`ejecutar` y `declarar` necesitan PHP 8.3 o posterior en el `PATH`.

```text
/plugin marketplace add marcmayol/drac-plugins
/plugin install drac@drac
```

MIT © Marc Mayol
