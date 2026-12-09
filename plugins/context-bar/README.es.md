# context-bar

[English](README.md) · **Español**

Un mod de Claude Code que enseña cuánto llevas de la ventana de contexto de la sesión, como una barra en el pie, con una marca donde salta el auto-compact. Lo ves venir en vez de enterarte cuando ya ha pasado.

```text
⏵⏵ auto mode on          ctx ━━━━━━━───┃─ 58% · compact 84% of 200k · 5h 42% · 7d 20% · M 7%
```

- La barra va de 0 a 100 % del límite que Claude Code pone a tu modelo, el mismo que mide `/context`. Suele ser la ventana del modelo. Si tu cuenta, tu configuración o `CLAUDE_CODE_AUTO_COMPACT_WINDOW` fijan una ventana de compactación más pequeña, manda esa. `of 200k` dice cuál es: un modelo de 1M que compacta sobre 400k pone `of 400k`.
- `┃` es donde salta el auto-compact. Se lee del propio Claude Code (tu modelo, tu configuración) y `compact 84%` dice lo mismo en cifras. Con el auto-compact apagado no hay marca y los colores cuentan hasta el 100 %.
- **Verde** mientras hay sitio, **ámbar** a 25 puntos del compact y **rojo** a 10 puntos. Los dos se cambian en `/config` (`warnPoints`, `dangerPoints`).
- Antes de la primera respuesta de una ventana (sesión nueva, reanudada o recién compactada) Claude Code aún no tiene la cifra. La barra enseña una cuenta local con `~` hasta que la siguiente respuesta trae la real.

Va al lado de [meter-for-claude-code](../meter-for-claude-code/README.es.md), en la misma línea. Si falta sitio en el pie, primero quita `compact 84% of 200k`, luego la barra y al final desaparece.

## Instalación

```text
/plugin marketplace add marcmayol/drac-plugins
/plugin install context-bar@drac
```

## Cómo funciona

- `session.measure` da los tokens de cada respuesta y la barra los divide entre ese límite. Cada 3 segundos vuelve a leer `$.session.usage()` (no cuesta nada), porque reanudar, rebobinar o compactar cambia el contexto sin que llegue una medida.
- `$.session.usage({ breakdown: 'summary' })`, una estimación local, da el límite (`rawMaxTokens`), `autoCompactThreshold` y si el auto-compact está activado. Se vuelve a leer al cambiar de modelo (`$.session.model()`) o de ventana, y una vez por minuto por si un ajuste lo ha movido.
- Un hook `ui.render` sobre `SessionMode` dibuja la barra delante de lo que haya en el pie.

## Desarrollo

```bash
claude plugin validate .
claude plugin test .
```

MIT © Marc Mayol
