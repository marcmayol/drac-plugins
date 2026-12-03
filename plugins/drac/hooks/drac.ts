// Drac como mod de Claude Code. Instalar el plugin es todo: en la primera sesión este módulo
// descarga el binario `drac` de la versión del plugin (comprobando su SHA-256) en ~/.drac/bin,
// registra las herramientas tal como las da `drac tool` y las sirve ejecutando
// `drac tool <nombre>`, que responde igual que el servidor MCP (`drac mcp`). Nada pasa por
// una shell, así que funciona igual en Windows, macOS y Linux.
import type { Register } from 'claude-code'

const REPO = 'marcmayol/drac-releases'

type Listo = { drac: string }

let listoPromesa: Promise<Listo | undefined> | undefined

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const listo = await preparar($)
    if (listo !== undefined) await registrarHerramientas($, listo)
    return next(e)
  })

  // Un manejador por herramienta, para que cada coincidencia sea exacta.
  for (const nombre of ['comprobar', 'compilar', 'ejecutar', 'formatear', 'declarar']) {
    on('tool.call', { tool: `mcp__drac__${nombre}` }, ($, e) => ejecutar($, nombre, e))
  }
}

function preparar($: any): Promise<Listo | undefined> {
  if (listoPromesa === undefined) listoPromesa = instalarSiFalta($)
  return listoPromesa
}

// El binario que se usa: DRAC_BIN, nuestra copia o un `drac` del PATH de esta versión o
// posterior; si no hay ninguno, lo instala.
async function instalarSiFalta($: any): Promise<Listo | undefined> {
  try {
    const manifiesto = JSON.parse(await $.fs.read($.plugin.root + '/.claude-plugin/plugin.json'))
    const version: string = manifiesto.version
    const windows = (await $.env.get('OS')) === 'Windows_NT'
    const home = (windows ? await $.env.get('USERPROFILE') : await $.env.get('HOME')) ?? ''
    const carpeta = home + '/.drac/bin'
    const propio = carpeta + (windows ? '/drac.exe' : '/drac')

    const elegido = (await $.env.get('DRAC_BIN')) ?? undefined
    if (elegido !== undefined) return { drac: elegido }
    // En Windows no se prueba un `drac` suelto: se buscaría también en la carpeta actual,
    // y un drac.exe metido en el repositorio que se abre se ejecutaría.
    for (const c of windows ? [propio] : [propio, 'drac']) {
      if (noMasViejo(await versionDe($, c), version)) return { drac: c }
    }
    $.ui.toast(`Drac: instalando drac ${version}…`)
    await instalar($, version, windows, carpeta)
    if (!noMasViejo(await versionDe($, propio), version)) throw new Error(`el drac instalado no es la ${version}`)
    $.ui.toast(`Drac: drac ${version} instalado`)
    return { drac: propio }
  } catch (err) {
    $.ui.toast(`Drac no ha podido arrancar: ${String((err as Error)?.message ?? err).slice(0, 200)}`, { timeoutMs: 15_000 })
    return undefined
  }
}

// Si `v` es `version` o posterior dentro de la misma versión mayor (`X.Y.Z`).
function noMasViejo(v: string | undefined, version: string): boolean {
  if (v === undefined) return false
  const a = v.split('.').map(Number), b = version.split('.').map(Number)
  if (a.length !== 3 || b.length !== 3 || a.some(isNaN) || b.some(isNaN)) return v === version
  const [a0, a1, a2] = a as [number, number, number]
  const [b0, b1, b2] = b as [number, number, number]
  if (a0 !== b0) return v === version
  return a1 > b1 || (a1 === b1 && a2 >= b2)
}

async function versionDe($: any, drac: string): Promise<string | undefined> {
  try {
    const r = await $.process.run([drac, '--version'])
    return r.exitCode === 0 ? r.stdout.trim().split(/\s+/)[1] : undefined
  } catch {
    return undefined
  }
}

// Descarga el paquete de esta máquina, lo comprueba con SHA256SUMS y lo descomprime.
async function instalar($: any, version: string, windows: boolean, carpeta: string): Promise<void> {
  let target: string | undefined
  if (windows) {
    target = 'x86_64-pc-windows-msvc'
  } else {
    const u = await $.process.run(['uname', '-sm'])
    const [so, maquina] = u.stdout.trim().split(/\s+/)
    const tabla: Record<string, string> = {
      'Linux x86_64': 'x86_64-unknown-linux-musl',
      'Linux aarch64': 'aarch64-unknown-linux-musl',
      'Linux arm64': 'aarch64-unknown-linux-musl',
      'Darwin arm64': 'aarch64-apple-darwin',
      'Darwin x86_64': 'x86_64-apple-darwin',
    }
    target = tabla[`${so} ${maquina}`]
    if (target === undefined) throw new Error(`no hay binario de drac para ${so} ${maquina}`)
  }
  if (target === undefined) throw new Error('no hay binario de drac para este sistema')
  const paquete = `drac-${target}.${windows ? 'zip' : 'tar.gz'}`
  const base = `https://github.com/${REPO}/releases/download/v${version}`

  const sumas: any = await conLimite($.http.fetch(`${base}/SHA256SUMS`), 60_000, 'SHA256SUMS no ha llegado en 60 s')
  if (!sumas.ok) throw new Error(`no se puede descargar SHA256SUMS (HTTP ${sumas.status})`)
  const esperado = sumas.text
    .split('\n')
    .map((l: string) => l.trim().split(/\s+/))
    .find((p: string[]) => p[1] === paquete)?.[0]
  if (esperado === undefined) throw new Error(`${paquete} no está en SHA256SUMS`)

  if (windows) await ps($, `New-Item -ItemType Directory -Force -Path ${ruta(carpeta)} | Out-Null`)
  else await $.process.run(['mkdir', '-p', carpeta])
  const fichero = `${carpeta}/${paquete}`
  await descargar($, `${base}/${paquete}`, fichero, windows)

  const real = await sha256($, fichero, windows)
  if (real !== esperado.toLowerCase()) {
    await borrar($, fichero, windows)
    throw new Error(`el SHA-256 de ${paquete} no coincide; no se ha instalado nada`)
  }

  // Windows trae bsdtar, que también abre zip; el tar de Git que pueda ir antes en el PATH, no.
  const tar = windows ? ((await $.env.get('SystemRoot')) ?? 'C:\\Windows') + '\\System32\\tar.exe' : 'tar'
  const r = await $.process.run([tar, '-xf', fichero, '-C', carpeta])
  await borrar($, fichero, windows)
  if (r.exitCode !== 0) throw new Error(`no se puede descomprimir ${paquete}: ${r.stderr.trim()}`)
}

// Descarga `url` en `fichero`, pasando por `fichero.part` para que un corte no deje un paquete a
// medias con el nombre bueno. En Windows, curl (Schannel) falla en redes donde no puede comprobar
// la revocación del certificado (proxies de empresa): entonces reintenta con
// --ssl-revoke-best-effort y, por último, con PowerShell. El SHA-256 se comprueba después igual.
async function descargar($: any, url: string, fichero: string, windows: boolean): Promise<void> {
  const parte = `${fichero}.part`
  const limites = ['--connect-timeout', '30', '--speed-limit', '1024', '--speed-time', '60', '--max-time', '290']
  const intentos: string[][] = [['curl', '-fsSL', '--retry', '2', ...limites, '-o', parte, url]]
  if (windows) {
    intentos.push(['curl', '-fsSL', '--retry', '2', ...limites, '--ssl-revoke-best-effort', '-o', parte, url])
    intentos.push([
      'powershell', '-NoProfile', '-NonInteractive', '-Command',
      `$ProgressPreference='SilentlyContinue'; [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -UseBasicParsing -TimeoutSec 290 -Uri ${comillas(url)} -OutFile ${ruta(parte)}`,
    ])
  }
  let error = ''
  for (const cmd of intentos) {
    try {
      const r = await $.process.run(cmd, { timeoutMs: 300_000 })
      if (r.exitCode === 0) {
        const mover = windows
          ? await ps($, `Move-Item -Force -LiteralPath ${ruta(parte)} -Destination ${ruta(fichero)}`)
          : await $.process.run(['mv', '-f', parte, fichero])
        if (mover.exitCode === 0) return
        error = `no se puede renombrar la descarga: ${(mover.stderr || mover.stdout || '').trim()}`
      } else {
        error = (r.stderr || r.stdout || '').trim()
      }
    } catch (err) {
      error = String((err as Error)?.message ?? err)
    }
    await borrar($, parte, windows)
  }
  throw new Error(`no se puede descargar ${url.split('/').pop()}: ${error.slice(0, 300)}`)
}

// Una ruta de Windows como cadena literal de PowerShell. Nada de `cmd /c`: con un `&` en
// la ruta (un nombre de usuario lo admite) cmd partiría la orden en dos. PowerShell acepta
// también las comillas tipográficas como comillas simples: se doblan todas.
function comillas(texto: string): string {
  return `'${texto.replace(/['\u2018\u2019\u201a\u201b]/g, c => c + c)}'`
}

function ruta(p: string): string {
  return comillas(p.replaceAll('/', '\\'))
}

function ps($: any, orden: string): Promise<any> {
  return $.process.run(['powershell', '-NoProfile', '-NonInteractive', '-Command', orden])
}

declare function setTimeout(f: () => void, ms: number): unknown
declare function clearTimeout(t: unknown): void

async function conLimite<T>(p: Promise<T>, ms: number, mensaje: string): Promise<T> {
  let reloj: unknown
  const limite = new Promise<never>((_, reject) => {
    reloj = setTimeout(() => reject(new Error(mensaje)), ms)
  })
  try {
    return await Promise.race([p, limite])
  } finally {
    clearTimeout(reloj)
  }
}

async function sha256($: any, fichero: string, windows: boolean): Promise<string> {
  if (windows) {
    const r = await $.process.run(['certutil', '-hashfile', fichero.replaceAll('/', '\\'), 'SHA256'])
    // La segunda línea es el hash (los Windows antiguos ponen espacios entre los bytes).
    return (r.stdout.split(/\r?\n/)[1] ?? '').replace(/\s+/g, '').toLowerCase()
  }
  for (const cmd of [['sha256sum', fichero], ['shasum', '-a', '256', fichero]]) {
    try {
      const r = await $.process.run(cmd)
      if (r.exitCode === 0) return r.stdout.trim().split(/\s+/)[0].toLowerCase()
    } catch {
      // No está en este sistema: el siguiente.
    }
  }
  throw new Error('no hay sha256sum ni shasum para comprobar la descarga')
}

async function borrar($: any, fichero: string, windows: boolean): Promise<void> {
  try {
    if (windows) await ps($, `Remove-Item -Force -ErrorAction SilentlyContinue -LiteralPath ${ruta(fichero)}`)
    else await $.process.run(['rm', '-f', fichero])
  } catch {
    // Un paquete que se queda no molesta.
  }
}

// Registra las herramientas tal como las da `drac tool`: nombres, descripciones y esquemas
// tienen una sola fuente, el binario.
async function registrarHerramientas($: any, listo: Listo): Promise<void> {
  const r = await $.process.run([listo.drac, 'tool'])
  if (r.exitCode !== 0) return
  for (const t of JSON.parse(r.stdout).tools) {
    const { $schema, ...esquema } = t.inputSchema ?? {}
    await $.tool.register({ name: t.name, description: t.description, inputSchema: { type: 'object', ...esquema } })
  }
}

async function ejecutar($: any, nombre: string, e: any) {
  const listo = await preparar($)
  if (listo === undefined) return { deny: 'Drac no está listo: no se ha podido instalar su binario. Mira el aviso del principio de la sesión.' }
  const { tool, tool_use_id, agentId, ...args } = e
  // `ejecutar` tiene su propio límite de 10 s; `declarar` arranca PHP con el autoload del proyecto.
  const r = await $.process.run([listo.drac, 'tool', nombre], { stdin: JSON.stringify(args), timeoutMs: 120_000 })
  const texto = (r.stdout.trim() || r.stderr.trim() || '(sin salida)') as string
  return r.exitCode === 0 ? { result: texto } : { deny: texto }
}
