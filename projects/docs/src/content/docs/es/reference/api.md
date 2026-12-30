---
title: Referencia de API
description: Documentación detallada de los servicios, opciones de configuración y tipos proporcionados por ngx-theme-stack.
---

`ngx-theme-stack` ofrece una API potente y flexible diseñada en torno a Angular Signals para una reactividad máxima.

## Servicio Core

### `CoreThemeService`

El cerebro de la librería. Gestiona la persistencia del tema, la detección de preferencias del sistema y las actualizaciones del DOM.

#### Signals y Propiedades

| Signal / Prop | Tipo | Descripción |
| :--- | :--- | :--- |
| `selectedTheme` | `Signal<NgTheme>` | El tema seleccionado explícitamente por el usuario (puede ser `'system'`). |
| `resolvedTheme` | `Signal<NgTheme>` | El tema real aplicado al DOM (resuelve `'system'` a `'light'` o `'dark'`). Nunca es `'system'`. |
| `resolvedScheme` | `Signal<NgColorScheme>` | Hint de `color-scheme` para el tema activo (`'light'`, `'dark'`), o `'auto'` si el tema no declara hint. |
| `isDark` | `Signal<boolean>` | `true` si el tema resuelto es `'dark'`. `false` para temas personalizados (ej. `'sunset'`). |
| `isLight` | `Signal<boolean>` | `true` si el tema resuelto es `'light'`. `false` para temas personalizados. |
| `isSystem` | `Signal<boolean>` | `true` si el tema seleccionado es `'system'`. |
| `isHydrated` | `Signal<boolean>` | `true` tras la hidratación en el cliente. **Crucial para evitar parpadeos en SSR.** |
| `availableThemes` | `readonly NgTheme[]` | Nombres normalizados de temas (built-ins + personalizados, deduplicados first-wins), listos para plantillas y select/cycle. |
| `resolvedThemes` | `readonly ResolvedTheme[]` | Entradas normalizadas `{ name, scheme }` con sus hints de color-scheme. |

#### Métodos

- `setTheme(theme: NgTheme): void`: Cambia el tema activo y persiste la elección. Lanza un `NgxThemeStackError` si el tema no está en la lista de temas válidos.

---

## Servicios de Conveniencia

Estos servicios inyectan internamente `CoreThemeService` y exponen **todas sus señales de estado** para que no tengas que inyectar ambos servicios.

#### Señales comunes en todos los servicios:
- `selectedTheme`, `resolvedTheme`, `resolvedScheme`, `isDark`, `isLight`, `isSystem`, `isHydrated`.

### `ThemeToggleService`

Ideal para interruptores sencillos.

- `toggle()`: Alterna entre `'dark'` y `'light'`. Si hay un tema personalizado activo, cambia a `'dark'` y emite un warning en consola.

### `ThemeCycleService`

Ideal para botones que rotan por todos los temas disponibles.

- `cycle()`: Avanza al siguiente tema en el ciclo.
- `availableThemes`: `readonly NgTheme[]` — nombres normalizados de los temas configurados para el ciclo.
- `cycleIndex`: `Signal<number>` — índice del tema actual (`-1` si el tema actual no está en el ciclo).
- `preceding`: `Signal<NgTheme>` — tema anterior; si el tema actual no está en el ciclo, es el último tema.
- `upcoming`: `Signal<NgTheme>` — tema siguiente; si el tema actual no está en el ciclo, es el primer tema.

### `ThemeSelectService`

Ideal para menús desplegables.

- `select(theme: NgTheme)`: Establece el tema activo.
- `availableThemes`: `readonly NgTheme[]` — nombres normalizados de todos los temas, incluidos los built-ins.

---

## Configuración

### `provideThemeStack(config?: NgThemeStackOptions<T>): Provider`

Inicializa la librería. El tipo de entrada es `NgThemeStackOptions<T>`; todos los campos son readonly. Los temas personalizados pasados en `config.themes` se **fusionan** automáticamente con los temas por defecto (`system`, `light`, `dark`); tus entradas se añaden después y se deduplican por nombre (gana la primera declaración). `NgConfig` y el token de DI son internos.

#### Opciones de `NgThemeStackOptions<T>`

| Opción | Tipo | Por defecto | Descripción |
| :--- | :--- | :--- | :--- |
| `defaultTheme` | `NgTheme<T>` | `'system'` | Tema usado en la primera visita. |
| `storageKey` | `string` | `'ngx-theme-stack'` | Clave para `localStorage`. |
| `mode` | `NgMode` | `'class'` | Cómo aplicar el tema al `<html>`: `'class'`, `'attribute'` o `'both'`. |
| `strategy` | `NgStrategy` | `'critters'` | Entrega de CSS: `'critters'` inyecta las vars en `<head>` (cero peticiones); `'blocking'` carga `themes.css` como hoja de estilos bloqueante (cacheable por HTTP). |
| `themes` | `readonly (NgTheme<T> \| NgThemeOption<T>)[]` | `['system', 'light', 'dark']` | Temas adicionales (strings u objetos `{ name, scheme }`). Se **fusionan** con los built-ins — ej. `['sepia']` resuelve a `['system', 'light', 'dark', 'sepia']`. |

#### Entradas de tema y hints de `scheme`

Cada entrada de `themes` puede ser un string o un objeto `{ name, scheme? }`. Ambas formas son first-class y se pueden mezclar en el mismo array. Un nombre duplicado se ignora (gana la primera declaración); un `scheme` duplicado en conflicto emite `console.warn`.

| `scheme` | Efecto en `color-scheme` |
| :--- | :--- |
| `'light'` | Establece `color-scheme: light` en el elemento raíz mientras está activo. |
| `'dark'` | Establece `color-scheme: dark` en el elemento raíz mientras está activo. |
| `'auto'` (por defecto si se omite) | No establece hint; el browser decide. |

Los nombres built-in conservan su hint implícito (`light` → light, `dark` → dark, `system` → auto). Cualquier `scheme` inválido cae a `'auto'`. El hint se aplica en runtime y en el script anti-flash; ejecuta el schematic `sync` tras cambiar los temas para regenerar el script inline.

---

## Tipos

### `NgTheme<T>`

Unión de tipos segura: `'system' | 'light' | 'dark' | T`. Si se usa con `as const` en la configuración, ofrece autocompletado exacto para temas personalizados.

### `NgThemeOption<T>`

Forma objeto declarativa para un tema:
```ts
{ readonly name: T; readonly scheme?: NgColorScheme }
```

### `NgThemeInput<T>`

`NgTheme<T> | NgThemeOption<T>` — la forma aceptada para las entradas de `themes`.

### `NgColorScheme`

`'light' | 'dark' | 'auto'` — el hint de `color-scheme` que se aplica al elemento raíz.

### `ResolvedTheme`

Representación normalizada interna: `{ readonly name: string; readonly scheme: NgColorScheme }`.

### `NgThemeStackOptions<T>`

Tipo de entrada aceptado por `provideThemeStack`; contiene `defaultTheme`, `storageKey`, `mode`, `strategy` y `themes` opcionales y readonly.

### `NgMode`

- `'class'`: Añade el nombre del tema como clase al `<html>`.
- `'attribute'`: Añade `data-theme="nombre"` al `<html>`.
- `'both'`: Aplica ambos.

### `NgStrategy`

- `'critters'` (por defecto): Inyecta todas las variables CSS de temas directamente en `<head>` en tiempo de build. Cero peticiones de red. Funciona con CSR, SSR y SSG.
- `'blocking'`: Carga `themes.css` como hoja de estilos bloqueante externa. Una petición de red (luego cacheada por HTTP). Necesaria para entornos con CSP estricta.

:::note
Ambas estrategias siempre inyectan el script anti-parpadeo inline en `<head>`. La estrategia solo controla **cómo se entregan las variables CSS**.

Los tipos usan `readonly` como contrato de compilación; las colecciones son arrays normales en runtime.
:::
