# drac

**English** · [Español](README.es.md)

Lets Claude Code write [Drac](https://github.com/marcmayol/drac-releases), a typed language with Python-style syntax that compiles to PHP 8.3+: null safety, exhaustive `match`, `Result` with `?`, and strict `==`.

- **Skill `drac`**: the language, worked examples, a PHP-to-Drac table and the catalog of compiler error codes. Claude loads it whenever it creates or changes a `.drac` file.
- **Tools**:
  - `comprobar`: diagnostics with line, column, code and a suggestion.
  - `compilar`: the PHP it generates.
  - `ejecutar`: compiles and runs a snippet or a file with your PHP, with a 10 s limit.
  - `formatear`: formats the code.
  - `declarar`: writes `.d.drac` declarations for PHP classes, functions and enums using Reflection.

On first use it downloads the `drac` binary for your system (macOS, Linux or Windows) into `~/.drac/bin` and checks its SHA-256. If a `drac` of the same version or newer is on your `PATH`, it uses that one; `DRAC_BIN` points it at a specific binary.

`ejecutar` and `declarar` need PHP 8.3 or newer on your `PATH`.

```text
/plugin marketplace add marcmayol/drac-plugins
/plugin install drac@drac
```

MIT © Marc Mayol
