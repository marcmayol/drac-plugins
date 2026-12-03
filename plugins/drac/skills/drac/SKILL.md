---
name: drac
description: Escribe, corrige y revisa código en Drac, el lenguaje con tipos que compila a PHP 8.3+ (ficheros .drac y .d.drac, drac.toml). Úsala siempre que vayas a crear o cambiar un .drac, pasar PHP a Drac, tipar una librería de PHP con un .d.drac, o leer un error de Drac (E0xxx).
---

# Drac

Drac es un lenguaje con tipos que corre sobre PHP 8.3 o posterior. Se escribe con sangría, como Python, con tipos detrás del nombre, como TypeScript, y sin `$`, llaves, `;` ni flechas. Cada `.drac` se compila a PHP normal, así que Drac y PHP se llaman entre sí sin pegamento.

No está en tus datos de entrenamiento. No adivines la sintaxis a partir de PHP, Python o Rust: sigue esta página y comprueba cada cambio con el compilador.

## El bucle de trabajo

1. Escribe o cambia el `.drac`.
2. Llama a la herramienta `comprobar` del servidor MCP `drac` con `rutas` (o `drac check --formato json <ruta>` en la terminal).
3. Cada error trae `linea`, `columna`, `codigo`, `mensaje` y casi siempre `sugerencia`. Arregla y vuelve al paso 2 hasta que el resumen diga «sin errores».
4. Para ver cómo se comporta, `ejecutar` con `codigo` (un trozo) o `ruta` (un fichero sin imports de otros módulos Drac). `compilar` muestra el PHP que sale.
5. Al terminar, `formatear` con `rutas` deja el formato canónico.

Los avisos (`severidad: aviso`) no impiden compilar, pero casi siempre señalan algo que sobra o que nunca se ejecuta: arréglalos también.

## La cabecera

La primera línea de todo `.drac` es siempre esta, sin cambiar nada:

```
<?php exit(1); __halt_compiler();
```

Impide que un servidor mal configurado sirva el código fuente. Sin ella el fichero no compila (E0012). Los `.d.drac` no la llevan. Los ejemplos de esta página la omiten para ir al grano, pero en un fichero va siempre.

## Lo esencial

```drac
# Comentarios con almohadilla
const nombre = "Drac"          # fija
var total = 0                  # mutable
total += 5
echo "Hola, {nombre}: {total}\n"   # interpolación con llaves

fn doble(x: int): int = x * 2      # función de una expresión

fn clasificar(n: int): string      # función con bloque
    if n < 0
        return "negativo"
    elseif n == 0
        return "cero"
    else
        return "positivo"
```

- Bloques por sangría de 4 espacios, sin `:` al final de la cabecera y sin paréntesis en las condiciones.
- Toda variable se declara con `var` o `const` y con un valor inicial. Una errata (`usario`) es un error, no una variable nueva.
- `and`, `or`, `not`. `==` y `!=` comparan de forma estricta (como `===` en PHP), y comparar tipos distintos (`1 == "1"`) es un error.
- `+` suma números o concatena dos `string`. Con `mixed` hay que convertir antes: `intval(x)`, `floatval(x)`, `strval(x)`.
- `"…"` interpola `{expresión}`; `{{` y `}}` escriben llaves. `'…'` no interpola.
- Los parámetros llevan tipo siempre. El tipo de retorno se puede omitir solo si la función no devuelve nada.
- Todo es público salvo lo marcado `private` (funciones, clases, enums y métodos).

## Tipos

`int`, `float`, `string`, `bool`, `mixed`, `array`, `list<T>`, `array<K, V>`, `?T` (puede ser `null`), uniones `int | string`, `callable`, `Result<T, E>`, y tus clases y enums.

Un `?T` no se puede usar como `T` hasta comprobarlo. El compilador sigue las comprobaciones:

```drac
fn largo(s: ?string): int
    if s == null
        return 0
    return strlen(s)          # aquí s ya es string

fn largo2(s: ?string): int = strlen(s ?? "")
```

`?.` lee un campo o llama a un método solo si el valor no es `null`: `u?.email`.

Muchas funciones de PHP devuelven `T | false` (`strpos`, `fopen`, `PDO.query`…). `false` es un tipo, y `!= false` lo quita, igual que `!= null`:

```drac
fn primera(texto: string): int
    const p = strpos(texto, ",")
    if p == false
        return -1
    return p                  # aquí p ya es int
```

`/` siempre da `float` (`4 / 2` es `2.0`). `<` y `>` entre dos `string` comparan como texto (`"10" < "9"` es verdadero). El PHP generado lleva `declare(strict_types=1)`: un valor `mixed` que no es del tipo del parámetro da `TypeError`; no se convierte.

Las funciones de PHP se llaman tal cual (`strlen`, `explode`, `array_map`, `intval`…). Drac conoce los tipos de las más comunes; las demás devuelven `mixed`.

## Clases

Los parámetros de la cabecera son el constructor y los campos. `readonly` hace que no se puedan cambiar.

```drac
readonly class Usuario(nombre: string, edad: int, email: ?string)

    fn saludo(): string = "Hola, {this.nombre}"

    fn dominio(): ?string
        if this.email == null
            return null
        return explode("@", this.email)[1]

    static fn invitado(): Usuario = new Usuario("invitado", 0, null)

class Contador(n: int)
    fn sumar()
        this.n += 1

    private fn reiniciar()
        this.n = 0

const u = new Usuario("Ana", 30, "ana@ejemplo.com")
echo u.saludo(), " ", u.dominio() ?? "-", "\n"
echo Usuario.invitado().nombre, "\n"
const c = new Contador(0)
c.sumar()
```

- Se crean con `new`. Campos y métodos con punto (`u.nombre`, `u.saludo()`), estáticos con el nombre de la clase (`Usuario.invitado()`).
- Una clase sin parámetros se escribe sin paréntesis: `class Vacia`.
- Aún no hay `interface`, herencia (`extends`) ni parámetros `private` en la cabecera.

## Enums con datos y match

```drac
enum Forma
    Circulo(radio: float)
    Rect(ancho: float, alto: float)
    Punto

fn area(f: Forma): float
    return match f
        Circulo(r): 3.14159 * r ** 2
        Rect(a, h): a * h
        Punto: 0.0

echo area(Forma.Circulo(2.0)), "\n"
echo area(Forma.Punto), "\n"
```

- Una variante se crea con `Enum.Variante(…)`. Sus campos solo se leen con `match`.
- `match` es una expresión y tiene que cubrir todos los casos; si no, E0256. `_` cubre el resto.
- También vale con literales:

```drac
fn nombre(n: int): string
    return match n
        0: "cero"
        1: "uno"
        _: "muchos"
```

## Result y el operador ?

Para errores esperables, devuelve `Result<T, E>` con `Ok(valor)` o `Err(error)` en vez de lanzar excepciones.

```drac
fn dividir(a: float, b: float): Result<float, string>
    if b == 0.0
        return Err("división por cero")
    return Ok(a / b)

fn calculo(x: float): Result<float, string>
    const a = dividir(100.0, x)?     # si es Err, calculo devuelve ese Err
    return Ok(a + 1.0)

echo match calculo(4.0)
    Ok(v): "ok {v}"
    Err(e): "error: {e}"
```

`?` solo vale dentro de una función con nombre que devuelve `Result` con el mismo tipo de error.

## Bucles, listas y diccionarios

```drac
var pares: list<int> = []
for i in [1, 2, 3, 4]
    if i % 2 != 0
        continue
    pares[] = i                # añadir al final

const edades = ["ana": 30, "luis": 25]
for quien, edad in edades
    echo "{quien} tiene {edad}\n"

var n = 0
while n < 3
    n += 1

const doble = fn(x: int): int = x * 2      # función anónima: una sola expresión
echo implode(",", array_map(doble, pares)), "\n"
```

- No hay `for (i = 0; …)`: recorre una lista o usa `while`. Para un rango, `range(0, 9)`.
- Las funciones anónimas son de una sola expresión. Si necesitas más, declara una función con nombre.
- No hay argumentos con nombre (`f(a: 1)`) ni `if` como expresión: usa `match` o un `if` con `return`.

## Excepciones

```drac
fn edad(texto: string): int
    const n = intval(texto)
    if n < 0
        throw new InvalidArgumentException("edad negativa: {n}")
    return n

try
    echo edad("-1"), "\n"
catch e: InvalidArgumentException
    echo e.getMessage(), "\n"
catch e: RuntimeException
    echo "otro error\n"
finally
    echo "fin\n"
```

Un `catch` lleva una sola clase. Para varias, encadena varios `catch`.

## Módulos y proyectos

Cada fichero es un módulo. No hay `namespace`: se importa por ruta, con puntos.

```
from app.modelos.usuario import Usuario, crear_usuario
from Illuminate.Support import Collection        # una clase de PHP
```

- Con un `drac.toml` en la raíz, el namespace de PHP sale de las carpetas: `app/modelos/usuario.drac` genera `App\Modelos\Usuario`. Sin `drac.toml`, todo va al espacio global.
- Un import que no es un `.drac` se trata como namespace de PHP. Sin declaración, lo que viene de él es `mixed`.
- El código de nivel superior (fuera de funciones) se ejecuta al cargar el fichero.

Desde PHP, un `.drac` se usa como un `.php`: `require __DIR__ . '/precios.drac';` y se llaman sus funciones y clases. Con `drac.toml`, las clases se cargan solas con el autoloader.

## Tipar librerías de PHP (.d.drac)

Para que Drac compruebe el uso de una librería de PHP, crea `tipos/<Namespace>.d.drac` con las firmas sin cuerpo:

```drac-declaracion
class Caja(items: array = [])
    fn con(...n: int): Caja
    fn total(): int
    static fn vacia(): Caja

fn caja(...n: int): Caja
```

- `tipos/Tienda/Util.d.drac` declara `Tienda\Util`. `tipos/global.d.drac`, las funciones y clases globales, que se usan sin import.
- No lleva cabecera ni cuerpos. Admite `...args` como último parámetro.
- Los enums de PHP se declaran con sus casos y, si son respaldados, con el tipo de valor: `enum Talla: string` y debajo `S`, `M`, `L`. Se usan como los de Drac (`Talla.M`, `match`) y además tienen `t.name`, `t.value`, `Talla.from(x)`, `Talla.tryFrom(x)` y `Talla.cases()`.
- Las constantes de clase se declaran con `const NOMBRE: tipo` y las propiedades públicas con `var nombre: tipo`, dentro de la clase. Se usan como `PDO.FETCH_ASSOC` y `e.code`.
- Lo que una clase declarada no tiene en la declaración es `mixed`, no un error.
- No las escribas a mano si puedes generarlas: la herramienta `declarar` (o `drac declarar 'Vendor\Paquete\'`) las saca con la Reflection de PHP y conserva los retoques.

## Pasar PHP a Drac

| PHP | Drac |
| --- | --- |
| `$x = 1;` | `var x = 1` (o `const`) |
| `function f(int $a): int { … }` | `fn f(a: int): int` y el bloque sangrado |
| `fn($x) => $x * 2` | `fn(x: int): int = x * 2` |
| `$u->nombre`, `$u->saludo()` | `u.nombre`, `u.saludo()` |
| `Clase::metodo()` | `Clase.metodo()` |
| `['a' => 1]` | `["a": 1]` |
| `foreach ($xs as $k => $v)` | `for k, v in xs` |
| `===`, `!==` | `==`, `!=` |
| `&&`, `\|\|`, `!` | `and`, `or`, `not` |
| `"Hola $nombre"` | `"Hola {nombre}"` |
| `$a . $b` | `a + b` (los dos `string`) |
| `else if` | `elseif` |
| `match($x) { 1 => 'a', default => 'b' }` | `match x` con `1: "a"` y `_: "b"` |
| `new class(…)` con propiedades promovidas | `class Nombre(campo: tipo)` |
| `namespace App\Modelos;` | la carpeta del fichero |
| `use App\Modelos\Usuario;` | `from app.modelos.usuario import Usuario` |
| `catch (A \| B $e)` | dos `catch` |
| `null` o `false` para indicar error | `Result<T, E>` con `Ok`/`Err` |

Al pasar código, tipa lo que puedas; donde no se sepa, `mixed` es válido y se endurece después.

## Errores

Los mensajes y las sugerencias del compilador suelen bastar. El catálogo completo, con qué significa cada código, está en [errores.md](errores.md). Los más frecuentes:

- **E0012**: falta la cabecera. `drac check --arreglar` la añade.
- **E0100 / E0101**: nombre no declarado; casi siempre una errata o falta un `var`, `const` o import.
- **E0200**: el tipo no encaja. Convierte (`intval`, `strval`) o cambia el tipo declarado.
- **E0213**: `+` con `mixed`. Convierte antes de sumar o concatenar.
- **E0216**: `==` entre tipos distintos, siempre falso.
- **E0221**: un `?T` usado sin comprobar `null`.
- **E0256**: al `match` le faltan casos.
- **E0003 a E0006**: sintaxis de PHP (`$`, llaves, `;`, `->`/`=>`).
