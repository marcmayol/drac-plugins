# Errores de Drac

Cada diagnóstico lleva su código, la línea y la columna, y casi siempre una sugerencia concreta para ese caso. `…` es la parte del mensaje que cambia según el código. Los avisos (E0131, E0212, E0220…) no impiden compilar.

## Sintaxis

| Código | Mensaje | Cómo se arregla |
| --- | --- | --- |
| E0001 | carácter inesperado `…` |  |
| E0002 | cadena sin cerrar |  |
| E0003 | Drac no usa `$` en las variables | quita el `$`; declara la variable con `var` o `const` |
| E0004 | Drac no usa llaves para los bloques | el bloque lo marca la sangría |
| E0005 | Drac no usa `;` | quita el `;` |
| E0006 | Drac no usa flechas | `->` y `::` son `.`; `=>` es `:` |
| E0010 | sangría que mezcla tabuladores y espacios | usa solo espacios, 4 por nivel |
| E0011 | la sangría no coincide con ningún bloque abierto | alinea la línea con el bloque al que pertenece |
| E0012 | falta la cabecera de seguridad en la primera línea | pon `<?php exit(1); __halt_compiler();` en la primera línea (`drac check --arreglar`) |
| E0020 | se esperaba …, pero hay … |  |
| E0021 | se esperaba …, pero hay … |  |
| E0022 | se esperaba el final de la línea, pero hay … | pon cada sentencia en su propia línea |
| E0023 | se esperaba `fn`, `class` o `enum` después de `private`, pero hay … |  |
| E0024 | al parámetro `…` le falta el tipo | escribe el tipo detrás del nombre: `edad: int` (o `mixed` si puede ser cualquier cosa) |
| E0025 | sobra `:` al final de la cabecera | el bloque lo marca la sangría; quita el `:` (o escribe el tipo de retorno: `fn f(): int`) |
| E0026 | los parámetros `...` solo se admiten en ficheros de declaraciones (`.d.drac`) | recibe una lista: `valores: list<int>` |
| E0027 | se esperaba un tipo, pero hay … |  |
| E0028 | falta … | escribe el bloque en las líneas siguientes, con 4 espacios más de sangría |
| E0029 | la variable `…` necesita un valor inicial | dale un valor al declararla: `var total = 0` |
| E0030 | no se pueden declarar funciones dentro de otra función | declárala fuera, o usa una función anónima: `const f = fn(x) = x * 2` |
| E0031 | `[]` solo admite `=` |  |
| E0032 | Drac escribe `elseif` junto | cambia `else if` por `elseif` |
| E0033 | un `try` necesita al menos un `catch` o un `finally` |  |
| E0034 | no se pueden encadenar comparaciones | únelas con `and`: `a < b and b < c` |
| E0035 | se esperaba una expresión, pero hay … |  |
| E0036 | se esperaba un caso de `match`, pero hay … | los casos son variantes (`Circulo(r)`), literales (`1`, `"a"`) o `_` para el resto |
| E0037 | falta `}` en la interpolación |  |
| E0038 | sobra … en la interpolación | dentro de `…` va una sola expresión |
| E0039 | solo los enums de PHP declarados en un `.d.drac` llevan tipo de valor; los casos de un enum de PHP no llevan datos | en Drac, los datos van en las variantes: `Circulo(radio: float)` |
| E0040 | demasiado anidado (más de 64 niveles) | saca partes a variables o funciones |
| E0041 | `\…` no es un escape de Drac | los escapes son `\n`, `\t`, `\r`, `\0`, `\\`, `\"`, `\{` y `\}` |

## Nombres y declaraciones

| Código | Mensaje | Cómo se arregla |
| --- | --- | --- |
| E0100 | `…` no está declarado | revisa la errata, o declara o importa el nombre |
| E0101 | la variable `…` no está declarada | declárala con `var` o `const` |
| E0102 | `…` ya existe en la clase `…` |  |
| E0103 | ya existe una variable `…` en esta función | ponle otro nombre: en PHP sería la misma variable |
| E0104 | `…` no puede ser el nombre de una variable (o de una función o clase) | `this`, `_`, las superglobales de PHP (`_SESSION`, `GLOBALS`…), los nombres que empiezan por `__` y las palabras reservadas de PHP (`list`, `Int`…) no valen: ponle otro nombre |
| E0105 | `…` es constante y no se puede cambiar |  |
| E0106 | `…` es una clase `readonly`: sus campos no se pueden cambiar | crea un objeto nuevo con los valores cambiados |
| E0107 | aquí no se puede asignar | se asigna a variables, campos (`u.nombre`) o posiciones (`lista[0]`) |
| E0110 | `…` lleva … tipo(s) entre `< >` |  |
| E0111 | `…` es una función, no un tipo |  |
| E0112 | tipo desconocido `…` | revisa la errata, o importa la clase |
| E0120 | `this` no existe en un método `static` |  |
| E0121 | `…` es un tipo, no un valor | para crear un objeto escribe `new …(…)` |
| E0130 | la función `…` no devuelve nada en algún camino, y debe devolver `…` | añade un `return` al final |
| E0131 | este código nunca se ejecuta | está después de un `return`, `throw`, `break` o `continue` |

## Tipos

| Código | Mensaje | Cómo se arregla |
| --- | --- | --- |
| E0200 | … es `…`, pero se espera `…` | convierte el valor (`intval`, `strval`…) o cambia el tipo declarado |
| E0201 | esta expresión no devuelve ningún valor |  |
| E0202 | `[] =` necesita una lista, pero esto es `…` |  |
| E0203 | esta función no devuelve nada (no tiene tipo de retorno) | declara el tipo de retorno: `fn nombre(): int` |
| E0204 | falta el valor: esta función devuelve `…` |  |
| E0205 | no se puede recorrer un valor `…` |  |
| E0206 | solo se pueden lanzar excepciones, y esto es `…` | lanza una excepción de PHP: `throw new RuntimeException("…")`, o devuelve `Err(…)` |
| E0207 | `catch` necesita una clase de excepción, y esto es `…` |  |
| E0208 | no se puede convertir a texto un valor `…` | imprime sus campos, o usa `json_encode(x)` |
| E0209 | la condición tiene que ser `bool`, y es `…` |  |
| E0210 | las claves tienen que ser `int` o `string`, y esta es `…` |  |
| E0211 | `-` necesita un número, y esto es `…` |  |
| E0212 | `??` sobra: esto es `…` y nunca es `null` |  |
| E0213 | no se sabe si `+` suma o concatena: este valor es `mixed` | conviértelo antes: `intval(x)` o `floatval(x)` para sumar, `strval(x)` para concatenar |
| E0214 | no se puede usar `+` entre `…` y `…` | para concatenar convierte el número con `strval(x)` o usa interpolación: `"…"` |
| E0215 | no se pueden comparar `…` y `…` con `…` |  |
| E0216 | `…` entre `int` y `float` es siempre … | Drac compara sin convertir tipos; convierte uno de los dos con `floatval(x)` |
| E0217 | no se puede usar `…` entre `…` y `…` |  |
| E0218 | las listas se indexan con `int`, y esto es `…` |  |
| E0219 | no se puede indexar un valor `…` |  |
| E0220 | `?.` sobra: esto es `…` y nunca es `null` | usa `.` |
| E0221 | este valor puede ser `null` | compruébalo antes con `if x != null`, o usa `??` o `?.` |
| E0222 | `…` es un método: llámalo con `()` |  |
| E0223 | `…` no tiene el campo `…` |  |
| E0224 | los campos de un enum se leen con `match` | `match valor` y un caso por variante: `Circulo(r): …` |
| E0225 | un valor `…` no tiene campos |  |
| E0226 | la clase `…` no tiene la constante `…` | comprueba el nombre en su `.d.drac` (`const NOMBRE: tipo`) |
| E0230 | … recibe … argumento(s), y aquí hay … |  |
| E0231 | `…` es una clase | créala con `new …(…)` |
| E0232 | la función `…` no existe |  |
| E0233 | `…` no es `static`: se llama sobre un objeto |  |
| E0234 | `…` no tiene el método `…` | revisa el nombre del método |
| E0235 | `…` es privado en `…` |  |
| E0236 | un valor `…` no tiene métodos |  |
| E0237 | un valor `…` no se puede llamar |  |
| E0240 | `…` no tiene la variante `…` |  |
| E0241 | la variante `…` necesita sus campos | escribe sus campos: `Forma.Circulo(2.0)` |
| E0242 | `…` es un enum | crea una variante: `….Variante(…)` |
| E0243 | la clase `…` no existe | revisa el nombre, o importa la clase |
| E0250 | este caso nunca se usa: va después de `_` |  |
| E0251 | este caso es `…`, pero el valor es `…` |  |
| E0252 | el valor es `…`, no `…` |  |
| E0253 | el valor es `…`: aquí no hay variantes | usa literales (`1`, `"a"`) o `_` |
| E0254 | el caso `…` está repetido |  |
| E0255 | `…` tiene … campo(s), y aquí hay … |  |
| E0256 | el `match` no cubre todos los casos: falta … | añade los casos que faltan, o `_: …` para el resto |
| E0257 | el número es demasiado grande para un `float` |  |
| E0258 | `extract`, `unserialize` sin opciones o `parse_str` con un argumento | `extract` cambia variables a escondidas (hasta los `const`): lee el diccionario; para `unserialize`, usa `json_decode` o pasa `["allowed_classes": false]` |

## Result y `?`

| Código | Mensaje | Cómo se arregla |
| --- | --- | --- |
| E0300 | `?` no se puede usar dentro de una función anónima | comprueba el `Result` con `match`, o saca el código a una función con nombre |
| E0301 | `?` solo se puede usar en funciones que devuelven `Result` | cambia el tipo de retorno a `Result<…, …>`, o trata el error con `match` |
| E0302 | el error es `…`, pero la función devuelve errores `…` |  |
| E0303 | `?` necesita un `Result`, y esto es `…` |  |

## Módulos

| Código | Mensaje | Cómo se arregla |
| --- | --- | --- |
| E0400 | importación circular de `…` | saca lo que comparten los dos módulos a un tercero |
| E0401 | el módulo `…` no tiene `…` | comprueba el nombre, o que no sea `private` |
| E0402 | `…` es privado en `…` | quita `private` en el módulo de origen para poder importarlo |

## Proyecto

| Código | Mensaje | Cómo se arregla |
| --- | --- | --- |
| E0500 | el namespace `…` no es válido en PHP | usa solo letras, cifras y `_` en el `namespace` de `drac.toml` y en los nombres de las carpetas |
