# Reglas del Proyecto — FINANPER

Este documento define las reglas obligatorias de gobernanza, diseño, idioma y metodología **SDD (Spec-Driven Development)** para la aplicación móvil **FINANPER** (Finanzas Personales), alineadas con los diseños aprobados en [`design/stitch/stitch_finanper_finance_app_ui`](../design/stitch/stitch_finanper_finance_app_ui).

---

## 1. Metodología SDD Estricta (Spec-Driven Development)

1. **La especificación manda sobre el código**: Ninguna pantalla, componente, colección de Firestore o regla de negocio se programa sin estar especificada en [`spec.md`](./spec.md), diseñada en [`plan.md`](./plan.md) y desglosada en [`tasks.md`](./tasks.md).
2. **Aprobación previa de los documentos `.md`**: Antes de escribir código fuente de la app, las actualizaciones de `project-rules.md`, `spec.md`, `plan.md` y `tasks.md` deben ser revisadas y aprobadas.
3. **Flujo obligatorio por cada cambio**:
   - Actualizar `spec.md` (qué cambia en pantallas, flujo o datos) → actualizar `plan.md` (componentes/arquitectura) → registrar tarea en `tasks.md` → implementar → probar → marcar `[x]` en `tasks.md`.
4. **Actualización continua de archivos `.md`**: Ninguna tarea está cerrada si los archivos `.md` quedan desfasados frente al código o a los diseños en `design/stitch/`.

---

## 2. Idioma Español e Identidad Institucional Obligatorios

1. **Textos 100 % en español**:
   - Toda la interfaz de usuario (títulos, subtítulos, botones, etiquetas, placeholders, chips, badges, diálogos, estados vacíos, toasts y mensajes de error) debe estar escrita exclusivamente en español natural y claro.
   - Los errores de Firebase Auth y Cloud Firestore deben traducirse a mensajes comprensibles en español (nunca mostrar códigos crudos en inglés).
2. **Moneda y formato local (Perú)**:
   - Moneda obligatoria: **Sol peruano (`PEN`)**, prefijo **`S/`** con espacio no divisible (`S/ 14,850.50`, `+ S/ 2,800.00`, `- S/ 185.20`).
   - En los inputs monetarios, el prefijo `S/` permanece anclado en peso semibold/bold junto al importe.
3. **Pie de página institucional obligatorio**:
   - Todas las pantallas principales y de flujo deben incluir al pie el texto exacto:
     **`FINANPER · Programación Móvil EPISeI - UTEA`**
   - Estilo: `10px`, peso `500`, mayúsculas sutiles (`uppercase`), tracking expandido (`0.04em`), color `#74777F` / `#64748B`.
4. **Documentación y comentarios**:
   - Todos los `.md`, mensajes de commit y comentarios explicativos de código deben redactarse en español.

---

## 3. Sistema de Diseño — Paleta "Azul Presidencial"

Los colores, tipografía y formas deben respetar estrictamente los tokens extraídos de [`DESIGN.md`](../design/stitch/stitch_finanper_finance_app_ui/azul_presidencial_financiero/DESIGN.md) y las 6 pantallas de Stitch.

### 3.1 Tokens de Color Oficiales

| Token | Nombre | Hex | Uso obligatorio |
| :--- | :--- | :--- | :--- |
| `navyDeep` | **Azul Presidencial Profundo** | `#0B2545` | Color ancla institucional: inicio de degradados Hero, `primary-container`, botones CTA principales, FAB central `+`, barras de presupuesto activas. |
| `blueClassic` | **Azul Clásico** | `#133C7A` | Tono medio del degradado Hero en Patrimonio Neto, botones secundarios/outline y cabeceras de sección. |
| `royalBlue` | **Azul Real Vibrante** | `#1D4ED8` | Fin del degradado Hero, foco activo en inputs, enlaces interactivos y segmento principal de gráficos. |
| `primaryInk` | **Azul Tinta** | `#001026` | Titulares principales (`FINANPER`, montos destacados) y botón exportar PDF. |
| `secondaryBlue` | **Azul Secundario** | `#3B5D9D` | Tabs activos en barra inferior, íconos destacados, enlaces de acción y degradado de Análisis. |
| `skyAccent` | **Azul Cielo de Acento** | `#38BDF8` | Destellos sutiles y segmento de categoría en gráficos. |
| `background` | **Lienzo Base** | `#F8F9FF` | Fondo general de las pantallas (`surface` / `background` Stitch). |
| `surfaceCard` | **Blanco Puro** | `#FFFFFF` | Tarjetas modulares, filas de transacciones, inputs, ticket digital. |
| `surfaceLow` | **Superficie Tonal Baja** | `#EFF4FF` | Contenedores secundarios, sub-barras, widgets informativos, fondos de pills inactivas. |
| `surfaceContainer` | **Contenedor Medio** | `#E5EEFF` | Segmentos inactivos, track de switches y contenedores suaves. |
| `surfaceHigh` | **Contenedor Alto** | `#DCE9FF` | Badges suaves, barras de progreso vacías. |
| `borderNeutral` | **Borde Sutil** | `#E2E8F0` / `#C4C6CF` | Contornos sutiles de inputs y divisores. |
| `textPrimary` | **Texto Principal** | `#0B1C30` | Titulares, montos en `S/` y etiquetas críticas. |
| `textSecondary` | **Texto Secundario** | `#44474E` / `#64748B` | Subtítulos, metadatos, fechas y categorías. |
| `textMuted` | **Texto Auxiliar / Outline** | `#74777F` | Labels secundarios, pies institucionales y placeholders. |
| `income` | **Verde Esmeralda** | `#10B981` | Ingresos (`+ S/`), estado "Al día", confirmación exitosa y ahorro positivo. |
| `incomeSoft` | **Fondo Ingreso** | `#ECFDF5` | Fondo de badges/íconos de ingreso. |
| `warning` | **Ámbar Alerta** | `#F59E0B` | Presupuestos entre `80%` y `99%` ("Casi al límite") y categoría Ocio. |
| `warningSoft` | **Fondo Alerta** | `#FEF3C7` / `#FFFBEB` | Tarjeta de alerta preventiva de presupuesto. |
| `expense` | **Rojo Coral / Error** | `#EF4444` / `#BA1A1A` | Gastos, presupuestos excedidos (`>= 100%`) y errores de validación. |
| `expenseSoft` | **Fondo Gasto / Error** | `#FEE2E2` / `#FFDAD6` | Badges de gasto, tarjetas de presupuesto excedido y acciones destructivas. |

### 3.2 Tipografía, Formas y Ergonomía

1. **Tipografía oficial**: **Plus Jakarta Sans** (`400`, `500`, `600`, `700`).
   - `displayCurrency`: `36px`, `Bold (700)`, `lineHeight: 44px`, `letterSpacing: -0.03em`.
   - `headlineLg`: `28px`, `Bold (700)` | `headlineMd`: `22px`, `SemiBold (600)` | `headlineSm`: `18px`, `SemiBold (600)`.
   - `bodyLg`: `16px` | `bodyMd`: `14px` | `bodySm`: `12px`.
   - `labelMd`: `13px`, `SemiBold (600)` | `labelSm`: `11px`, `SemiBold (600)`.
   - `footerInstitutional`: `10px`, `Medium (500)`, `letterSpacing: 0.04em`, `uppercase`.
2. **Radios de borde**:
   - Tarjetas y contenedores principales: `16px` a `24px` (`rounded-2xl` / `rounded-xl`).
   - Botones (`48px` alto) e inputs (`52px` alto): `12px`.
   - Chips de período/categoría y botones rápidos: `9999px` (píldora completa).
3. **Áreas táctiles y estados**:
   - Área mínima interactiva: `44 × 44 dp`.
   - Estados obligatorios en toda vista conectada a Firestore: **Cargando**, **Vacío**, **Error** (con botón reintentar) y **Con datos**.

---

## 4. Reglas Técnicas, Seguridad y Calidad

1. **Aislamiento por usuario (`uid`)**: Todas las colecciones (`accounts`, `categories`, `transactions`, `budgets`, `savingsGoals`) viven bajo `/users/{uid}/...` y están protegidas por `firestore.rules`.
2. **Consistencia atómica de saldos**: Todo registro, edición o eliminación de una transacción debe actualizar el documento en `transactions` y el `balance` en `accounts/{accountId}` mediante `runTransaction` de Firestore.
3. **Validación en cliente y reglas**: Montos estrictamente mayores a `0`, máximo 2 decimales, fechas en `monthKey` (`YYYY-MM`) calculado en hora local del dispositivo.
4. **Arquitectura desacoplada**: Las pantallas (`src/screens/`) solo consumen hooks y contextos; nunca importan directamente `firebase/auth` ni `firebase/firestore`.
5. **TypeScript estricto**: `"strict": true` sin `any` injustificados, verificando `tsc --noEmit` y `npm test` en cada hito.
