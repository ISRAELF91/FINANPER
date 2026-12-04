# Especificación Funcional y de Datos — FINANPER

## 1. Visión General del Producto

**FINANPER** es una aplicación móvil de finanzas personales en español orientada al usuario peruano (moneda base: **Sol peruano `S/`**), diseñada bajo la identidad visual **Azul Presidencial** (`#0B2545`, `#133C7A`, `#1D4ED8`) definida en [`design/stitch/stitch_finanper_finance_app_ui/azul_presidencial_financiero/DESIGN.md`](../design/stitch/stitch_finanper_finance_app_ui/azul_presidencial_financiero/DESIGN.md). Permite gestionar cuentas y patrimonio neto, registrar ingresos/gastos/transferencias con comprobante digital, analizar gastos por categoría, controlar límites de presupuesto con alertas y sincronizar todo en tiempo real con **Firebase Authentication** y **Cloud Firestore**.

Toda pantalla principal y flujo de usuario integra el pie de página institucional obligatorio:
`FINANPER · Programación Móvil EPISeI - UTEA`

---

## 2. Flujo de Autenticación (Google y Correo/Contraseña)

Un guardián reactivo (`AuthGate`) escucha `onAuthStateChanged` para decidir la navegación raíz:

```text
[Inicio de App]
      │
      ▼
[AuthGate verifica sesión]
      ├── Sin sesión ──────────────────────► [Pantalla 1: Iniciar Sesión (AuthStack)]
      │                                            ├── Continuar con Google (OAuth)
      │                                            ├── Correo y Contraseña (Login)
      │                                            ├── Registro con Correo (Modal/Vista)
      │                                            └── ¿Olvidaste tu contraseña?
      │
      └── Sesión activa + perfil cargado ──► [Flujo Principal (MainTabs + Stack)]
                                                   ├── Tab Inicio ──────► Pantalla 2: Patrimonio Neto
                                                   ├── Tab Análisis ────► Pantalla 3: Análisis de Gastos
                                                   ├── FAB Central (+) ─► Pantalla 5: Registrar Movimiento
                                                   │                            │ (al guardar)
                                                   │                            ▼
                                                   │                      Pantalla 6: Confirmación de Registro
                                                   ├── Tab Presupuesto ─► Pantalla 4: Límites de Presupuesto
                                                   └── Tab Perfil / Avatar ► Vista Complementaria: Perfil y Ajustes
```

### 2.1 Casos de Uso de Autenticación

| Código | Caso de uso | Flujo y reglas de negocio |
| :--- | :--- | :--- |
| **CU-AUTH-01** | **Continuar con Google** | 1. El usuario pulsa **"Continuar con Google"** en la Pantalla 1.<br>2. Se ejecuta OAuth con Google (`idToken`) y se autentica en Firebase (`GoogleAuthProvider.credential` + `signInWithCredential`).<br>3. Si es primera vez (`!userDoc.exists()`), se crea `/users/{uid}` con `authProvider: "google"`, nombre, correo y foto, y se ejecuta la semilla idempotente de categorías y cuentas iniciales (`BCP Ahorros Soles`, `Plin / Yape`, `Efectivo Billetera`).<br>4. Si ya existe, solo se actualiza `lastLoginAt`. |
| **CU-AUTH-02** | **Inicio de Sesión con Correo y Contraseña** | 1. El usuario ingresa Correo Electrónico (ej. `ejemplo@utea.edu.pe`) y Contraseña (con botón mostrar/ocultar).<br>2. Se autentica vía `signInWithEmailAndPassword`.<br>3. Errores de Firebase (`user-not-found`, `wrong-password`, `invalid-credential`, `too-many-requests`, `network-request-failed`) se traducen al español. |
| **CU-AUTH-03** | **Registro con Correo y Contraseña** | 1. Desde el enlace **"Regístrate gratis"** en la Pantalla 1, se abre el modo/hoja de registro.<br>2. Solicita Nombre completo, Correo electrónico, Contraseña (mín. 6 caracteres) y Confirmación.<br>3. Crea la cuenta en Firebase Auth, actualiza `displayName`, crea `/users/{uid}` y siembra categorías + cuentas iniciales. |
| **CU-AUTH-04** | **Recuperar Contraseña** | 1. Al pulsar **"¿Olvidaste tu contraseña?"**, se solicita el correo y se envía enlace vía `sendPasswordResetEmail`.<br>2. Muestra mensaje neutro de confirmación en español. |
| **CU-AUTH-05** | **Cierre de Sesión** | 1. Desde la vista de **Perfil** (accesible en la barra inferior o desde el avatar del header), el usuario pulsa **"Cerrar sesión"**.<br>2. Tras confirmar en diálogo, se ejecuta `signOut` y `AuthGate` retorna a la Pantalla 1. |

---

## 3. Especificación Funcional de las 6 Pantallas Principales (Stitch UI)

### Pantalla 1: Iniciar Sesión (`1._iniciar_sesi_n` → `AuthScreen`)
- **Shell**: Pantalla completa sin barra inferior (`mobile_blank`), con resplandor ambiental sutil en la parte superior.
- **Componentes visuales extraídos de Stitch**:
  1. **Cabecera de marca**: Contenedor cuadrado redondeado (`80×80`, `rounded-xl`, sombra) con el isotipo de **FINANPER**, título **`FINANPER`** (`headline-lg` `#001026` / `#0B2545`) y subtítulo *"Gestión inteligente de tus finanzas personales"*.
  2. **Tarjeta de bienvenida**: Superficie blanca (`#FFFFFF`, `rounded-xl`) con pill **"Acceso Seguro"** (ícono candado relleno), título **"Bienvenido de nuevo"** y subtítulo *"Toma el control de tu dinero hoy"*.
  3. **Botón Google**: Botón blanco de altura `48px` con vector oficial de Google y texto **"Continuar con Google"**.
  4. **Divisor**: Línea horizontal con texto centrado *"o ingresa con tu correo"*.
  5. **Formulario**:
     - Campo **Correo Electrónico** (`52px` alto, ícono `mail`, placeholder `ejemplo@utea.edu.pe`).
     - Campo **Contraseña** (`52px` alto, ícono `lock`, botón ojo `visibility`/`visibility_off` para alternar visibilidad) y enlace superior derecho **"¿Olvidaste tu contraseña?"**.
     - Botón primario con degradado Azul Presidencial (`#0B2545` → `#133C7A` / `#3B5D9D`): **"Iniciar Sesión"** + flecha derecha.
  6. **Enlace de registro**: *"¿No tienes una cuenta? **Regístrate gratis**"* (alterna al formulario de registro con campo de Nombre completo y Confirmar contraseña).
  7. **Micro-badge de confianza**: Escudo `verified_user` + *"Conexión cifrada de grado bancario (SSL 256-bit)"*.
  8. **Pie obligatorio**: `FINANPER · Programación Móvil EPISeI - UTEA`.

---

### Pantalla 2: Patrimonio Neto / Inicio (`2._patrimonio_neto_inicio` → `NetWorthScreen`)
- **Shell**: `mobile_tab` (Tab activo: **`Inicio`**). Incluye header superior fijo (logo FINANPER + campana de notificaciones + avatar del usuario hacia `Perfil`) y barra de navegación inferior con el botón central elevado `+`.
- **Componentes visuales extraídos de Stitch**:
  1. **Saludo y Contexto**: *"Hola, [Nombre] 👋"*, fecha actual (`Martes, 24 de Octubre` dinámica) y pill de estado verde **"Al día"**.
  2. **Tarjeta Hero — Patrimonio Neto Total**:
     - Fondo degradado diagonal oficial: **`#0B2545` → `#133C7A` → `#1D4ED8`**, con formas curvas SVG translúcidas de fondo.
     - Etiqueta `PATRIMONIO NETO TOTAL` (ícono `account_balance`) y botón circular superior derecho para **ocultar/mostrar saldo** (`visibility` / `visibility_off`, enmascara el monto con `••••••••`).
     - Cifra principal en formato `S/` (`display-currency` `36px` bold).
     - Pill de variación mensual (`+X% este mes` con ícono `trending_up` y variación neta `(+S/ ...)`).
     - Contenedor interno translúcido de 2 columnas: **Ingresos** (flecha abajo verde esmeralda, `S/`) y **Gastos** (flecha arriba rojo coral, `S/`).
  3. **Barra de 4 Acciones Rápidas** (grid `4` columnas, botones `56×56` `rounded-2xl`):
     - **Transferir** (`swap_horiz`) → abre Pantalla 5 en modo transferencia entre cuentas.
     - **Ingreso** (`add_circle`, verde) → abre Pantalla 5 preseleccionando *Ingreso*.
     - **Gasto** (`remove_circle`, rojo) → abre Pantalla 5 preseleccionando *Gasto*.
     - **Reporte** (`insights`) → navega al Tab `Análisis` (Pantalla 3).
  4. **Carrusel "Cuentas y Tarjetas"**:
     - Encabezado con enlace **"Gestionar >"** (abre modal/vista de gestión de cuentas).
     - Tarjetas horizontales (`min-w-[210px]`, `h-32`, `rounded-2xl`) mostrando ícono de institución/tipo, badge (`Principal`, `Digital`, `Efectivo`, `Por Pagar`), nombre de cuenta y saldo actual en `S/` (ej. *BCP Ahorros Soles*, *Plin / Yape*, *Efectivo Billetera*, *Interbank Crédito*).
  5. **Sección "Movimientos Recientes"**:
     - Encabezado con enlace **"Ver todos →"** (abre listado completo/filtrable de movimientos).
     - Filas blancas (`rounded-2xl`, `min-h-[64px]`) con ícono circular de categoría, concepto/comercio, categoría + fecha relativa (`Hoy HH:mm`, `Ayer`, `dd mmm`), monto alineado a la derecha (`+ S/ ...` en verde o `- S/ ...` en texto primario) y nombre de cuenta debajo. Al tocar un ítem abre el detalle (`Confirmación / Detalle de Transacción`) o edición.
  6. **Widget "Meta de Ahorro"**:
     - Tarjeta compacta (`#EFF4FF`) con ícono `savings`, nombre de meta activa (ej. *Meta de Ahorro*), barra de progreso y porcentaje (`%`).
  7. **Pie obligatorio**: `FINANPER · Programación Móvil EPISeI - UTEA`.

---

### Pantalla 3: Análisis de Gastos (`3._an_lisis_de_gastos` → `ExpenseAnalysisScreen`)
- **Shell**: `mobile_tab` (Tab activo: **`Análisis`**).
- **Componentes visuales extraídos de Stitch**:
  1. **Cabecera de sección**: Subtítulo `REPORTE FINANCIERO`, título **"Análisis de Gastos"** y botón superior derecho de exportación (`ios_share`).
  2. **Pills de Selector de Período** (scroll horizontal):
     - `Semana`, `Mes Actual (Mes)`, `Año [YYYY]`, `Personalizado`. El activo usa fondo `#0B2545` con texto blanco.
  3. **Tarjeta Resumen "Total Gastado"**:
     - Degradado Azul Presidencial (`#0B2545` → `#3B5D9D` → `#0B2545`) con marca de agua `query_stats`.
     - Etiqueta `TOTAL GASTADO EN [PERÍODO]`, badge de duración (`31 días`), cifra grande `S/` y pill comparativo vs. período anterior (*"14% menos · Ahorro de S/ ... vs mes anterior"* o indicador de aumento si aplica).
  4. **Tarjeta "Distribución Porcentual" (Gráfico de Dona Interactivo)**:
     - Dona SVG con segmentos por categoría en colores oficiales (`#1D4ED8`, `#0B2545`, `#38BDF8`, `#10B981`, `#F59E0B`).
     - **Interacción al tocar segmento o tarjeta**: el centro de la dona actualiza dinámicamente porcentaje (`XX% del total`), monto (`S/ ...`) y nombre de la categoría; sin selección muestra `GASTOS TOTALES` y el total del período.
     - Leyenda compacta en pills debajo de la dona.
  5. **Sección "Desglose Detallado"**:
     - Contador de categorías a la derecha (`N Categorías`).
     - Tarjetas por categoría con ícono en caja `40×40`, nombre, descripción + conteo de transacciones (`· N trans.`), monto `- S/ ...`, porcentaje y barra de progreso horizontal con el color de la categoría.
  6. **Bloque "Reporte Consolidado"**:
     - Tarjeta `#EFF4FF` con botones **"Exportar PDF"** (fondo `#001026`/`#0B2545`) y **"Exportar Excel"** (blanco con ícono verde `#10B981`) + toast flotante de confirmación al generar el reporte/CSV/PDF.
  7. **Pie obligatorio**: `FINANPER · Programación Móvil EPISeI - UTEA`.

---

### Pantalla 4: Límites de Presupuesto (`4._l_mites_de_presupuesto` → `BudgetLimitsScreen`)
- **Shell**: `mobile_tab` (Tab activo: **`Presupuesto`**).
- **Componentes visuales extraídos de Stitch**:
  1. **Cabecera de sección**: Subtítulo `CONTROL & METAS`, título **"Presupuesto Mensual"** y pill selector de período (`[Mes Año] ⌄`).
  2. **Tarjeta Maestra de Presupuesto (`#0B2545`)**:
     - `PRESUPUESTO TOTAL ASIGNADO` en `S/` (`display-currency`), badge *"X días restantes"*.
     - Barra de progreso global con gradiente y fila inferior: `Gastado: S/ ... (XX.X%)` vs `Disp: S/ ...`.
     - Caja de micro-insight: *"Ritmo promedio: **S/ XX.XX/día** para no rebasar tu asignación de [Mes]."*
  3. **Encabezado "Límites por Categoría"**:
     - Badge contador (`N activas`) y botón de ordenamiento (`Orden: Urgencia`, ordena de mayor porcentaje consumido a menor).
  4. **Lista de Tarjetas de Límite por Categoría** (con semáforo visual):
     - **Estado Excedido (`>= 100%`)**: fondo `error-container/40`, badge rojo (`#BA1A1A`) con `%`, barra al 100% en rojo, `Gastado: S/ ...` vs `Excedido por S/ ...`, y aviso *"Límite superado..."*.
     - **Estado Advertencia (`80% - 99%`)**: fondo `#EFF4FF`, badge con ícono de advertencia y `%`, barra casi llena, `Gastado: S/ ...` vs `Quedan S/ ...`, y alerta preventiva *"¡Cuidado! Te queda S/ ... para cubrir X días."*
     - **Estado Normal / Saludable (`< 80%`)**: fondo blanco `#FFFFFF`, badge azul con `%`, `Disp: S/ ...` y nota de estado saludable.
     - Al pulsar una tarjeta permite editar el límite o eliminarlo.
  5. **Botón Primario "Crear Nuevo Límite"**: Ancho completo (`h-12`, `#0B2545`), abre modal para elegir categoría de gasto y definir monto límite mensual (más opción rápida de *"Copiar límites del mes anterior"* si el mes está vacío).
  6. **Banner Educativo**: *"Regla 50/30/20 Recomendada"* (50% necesidades, 30% metas personales, 20% ahorro).
  7. **Pie obligatorio**: `FINANPER · Programación Móvil EPISeI - UTEA`.

---

### Pantalla 5: Registrar Movimiento (`5._registrar_movimiento` → `RegisterTransactionScreen`)
- **Shell**: `mobile_stack` (sin barra inferior; accesible desde el FAB central `+` y desde los botones rápidos de Inicio).
- **Componentes visuales extraídos de Stitch**:
  1. **Header Stack y Sub-barra**:
     - Header superior: botón `arrow_back`, isotipo FINANPER, título **"Registrar Movimiento"** y avatar.
     - Sub-barra contextual (`#EFF4FF`): botón **Cancelar** (izq.), indicador animado **"Nuevo Movimiento"** (centro) y botón **Limpiar** (der.).
  2. **Selector Segmentado**: **Gasto** (`arrow_downward`) | **Ingreso** (`arrow_upward`) *(y soporte opcional de Transferencia si proviene del acceso rápido Transferir)*.
  3. **Display Principal de Monto**:
     - Tarjeta blanca centrada con etiqueta dinámica (*"Monto del Egreso"* / *"Monto del Ingreso"*), prefijo **`S/`** + input numérico grande (`36px`).
     - Chips rápidos incrementales debajo: **`+ S/ 10`**, **`+ S/ 50`**, **`+ S/ 100`**.
  4. **Campos del Formulario**:
     - **Concepto / Descripción**: input con ícono `edit_note` y botón limpiar `×`.
     - **Categoría**: chips horizontales con ícono/emoji y nombre; muestra la categoría seleccionada arriba a la derecha.
     - **Fecha y Hora de Operación**: tarjeta con fecha/hora legible y botón **"Cambiar"** (abre selector de fecha y hora).
     - **Cuenta de Origen / Pago**: grid `2×2` de tarjetas de cuenta (`BCP Débito`, `Interbank`, `Efectivo`, `Plin / Yape`, cargadas desde `/users/{uid}/accounts`) mostrando el saldo disponible de la cuenta seleccionada.
     - **Notas adicionales (Opcional)**: área de texto de 2 líneas.
     - **Switch "Repetir mensualmente"**: marca el movimiento como recurrente (`isRecurring: true/false`).
     - **Comprobante de Pago (Opcional)**: tarjeta de previsualización de imagen capturada/seleccionada con nombre/peso y botón **"Adjuntar" / "Reemplazar"**.
  5. **Botón Principal "Guardar Movimiento"**:
     - Altura `~52px`, `#0B2545` (para gasto) o `#3B5D9D`/`#10B981` (para ingreso), muestra estado *"Guardando..."*, persiste en Firestore (transacción + actualización atómica del saldo de cuenta) y navega a la **Pantalla 6**.
  6. **Pie obligatorio**: `FINANPER · Programación Móvil EPISeI - UTEA`.

---

### Pantalla 6: Confirmación de Registro (`6._confirmaci_n_de_registro` → `TransactionConfirmationScreen`)
- **Shell**: `mobile_stack` (se muestra inmediatamente tras guardar un movimiento en la Pantalla 5, y también puede reutilizarse como vista de detalle al tocar un movimiento existente).
- **Componentes visuales extraídos de Stitch**:
  1. **Header Stack**: botón `arrow_back`, logo FINANPER, título **"Detalle de Transacción"** y avatar.
  2. **Banner de Celebración**:
     - Ícono circular verde esmeralda animado (`check`), badge **"Registro Exitoso"**, título **"¡Movimiento Registrado!"** y subtítulo *"La transacción se aplicó a tu saldo de inmediato."*
  3. **Tarjeta Ticket Digital (Digital Receipt Card)**:
     - Cabecera tono `#EFF4FF`: pill de categoría con ícono, monto grande con signo (`- S/ 185.50` o `+ S/ ...`) y concepto.
     - Separador perforado lateral (muescas semicirculares izquierda/derecha + línea divisoria).
     - Grilla de detalle:
       - **ID Transacción**: código legible `#FNP-YYYY-XXXXX`.
       - **Cuenta debitada / abonada**: ícono + nombre de cuenta.
       - **Nuevo saldo disponible**: saldo actualizado de la cuenta en `S/`.
       - **Categoría**: punto de color + nombre.
       - **Fecha y Hora**: formato completo en español.
       - **Comprobante**: referencia o vista del comprobante si fue adjuntado.
     - Banda inferior del ticket: *"Cifrado Bancario Seguro"* + `FINANPER PAY`.
  4. **Widget de Impacto en Presupuesto**:
     - Se muestra automáticamente si la transacción es de tipo `expense` y existe un límite activo para esa categoría en el mes: muestra porcentaje consumido, monto usado vs. cupo total, barra de progreso y saldo restante del presupuesto.
  5. **Botones de Acción**:
     - CTA Primario (`#0B2545`): **"Ver en Inicio / Dashboard"** (navega al Tab Inicio limpiando el stack).
     - CTA Secundario (blanco): **"Registrar otro movimiento"** (regresa a Pantalla 5 limpia).
     - CTA Terciario (texto): **"Compartir comprobante"** (abre hoja nativa de compartir con resumen en texto/imagen).
  6. **Pie obligatorio**: `FINANPER · Programación Móvil EPISeI - UTEA`.

---

### Vista Complementaria de Soporte: Perfil y Configuración (`ProfileScreen` — Tab `Perfil`)
> Aunque las 6 pantallas principales de diseño en Stitch corresponden al flujo núcleo descrito arriba, la barra inferior (`nav`) y el avatar del header enlazan al path `perfil` para cerrar el ciclo completo de autenticación y personalización:
- Tarjeta de perfil del usuario (foto de Google o iniciales, nombre editable, correo y método de acceso).
- Acceso rápido a gestión de **Cuentas y Tarjetas** y **Categorías personalizadas** (crear, editar, archivar).
- Preferencia de alertas de presupuesto y opción **Cambiar contraseña** (solo cuentas `password`).
- Botón **"Cerrar sesión"** con confirmación y pie `FINANPER · Programación Móvil EPISeI - UTEA`.

---

## 4. Modelo de Datos para Cloud Firestore

Se utiliza una arquitectura de subcolecciones aisladas por usuario bajo `/users/{uid}`:

```text
firestore-root/
└── users/{uid}
    ├── accounts/{accountId}            # Cuentas y billeteras (BCP, Plin/Yape, Efectivo, Tarjeta)
    ├── categories/{categoryId}         # Categorías de ingreso y gasto
    ├── transactions/{transactionId}    # Movimientos registrados (con comprobante y referencia #FNP)
    ├── budgets/{monthKey_categoryId}   # Límites mensuales por categoría
    └── savingsGoals/{goalId}           # Metas de ahorro mostradas en Patrimonio Neto (Inicio)
```

### 4.1 Colecciones Principales

#### A. `users/{uid}`
| Campo | Tipo | Obligatorio | Descripción |
| :--- | :--- | :--- | :--- |
| `uid` | `string` | Sí | UID de Firebase Auth. |
| `displayName` | `string` | Sí | Nombre visible (ej. `"Carlos"`). |
| `email` | `string` | Sí | Correo electrónico. |
| `photoURL` | `string \| null` | No | URL de foto de perfil o `null`. |
| `authProvider` | `"password" \| "google"` | Sí | Proveedor de autenticación. |
| `currency` | `"PEN"` | Sí | Moneda base (`PEN` / `S/`). |
| `hideBalance` | `boolean` | Sí | Preferencia de ocultar saldo en Patrimonio Neto (default `false`). |
| `budgetAlertsEnabled` | `boolean` | Sí | Mostrar alertas de presupuesto (default `true`). |
| `initialSeedDone` | `boolean` | Sí | Bandera idempotente para semilla de categorías y cuentas iniciales. |
| `createdAt`, `updatedAt`, `lastLoginAt` | `Timestamp` | Sí | Marcas temporales. |

#### B. `users/{uid}/accounts/{accountId}`
| Campo | Tipo | Obligatorio | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Sí | ID del documento. |
| `name` | `string` | Sí | Nombre visible (ej. `"BCP Ahorros Soles"`, `"Plin / Yape"`, `"Efectivo Billetera"`). |
| `accountType` | `"bank" \| "digital_wallet" \| "cash" \| "credit_card"` | Sí | Tipo de cuenta. |
| `badgeLabel` | `string` | Sí | Etiqueta corta (`"Principal"`, `"Digital"`, `"Efectivo"`, `"Por Pagar"`). |
| `lastFour` | `string \| null` | No | Últimos 4 dígitos opcionales (ej. `"4589"`). |
| `balance` | `number` | Sí | Saldo actual en `PEN` (puede ser negativo en tarjetas de crédito `"Por Pagar"`). |
| `icon` | `string` | Sí | Ícono asociado. |
| `accentColor` | `string` | Sí | Color identificador del badge. |
| `isArchived` | `boolean` | Sí | Permite ocultar cuentas en desuso sin dañar historial. |
| `createdAt`, `updatedAt` | `Timestamp` | Sí | Marcas temporales. |

#### C. `users/{uid}/categories/{categoryId}`
| Campo | Tipo | Obligatorio | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Sí | ID del documento. |
| `name` | `string` | Sí | Nombre en español (ej. `"Alimentación y Hogar"`). |
| `emoji` | `string` | No | Emoji opcional para chips rápidos (ej. `"🛒"`). |
| `type` | `"income" \| "expense"` | Sí | Tipo al que pertenece. |
| `icon` | `string` | Sí | Ícono vectorial. |
| `color` | `string` | Sí | Color hex para dona de Análisis y barras. |
| `isDefault` | `boolean` | Sí | Categoría semilla de FINANPER. |
| `isArchived` | `boolean` | Sí | Archivada lógicamente. |
| `createdAt` | `Timestamp` | Sí | Creación. |

#### D. `users/{uid}/transactions/{transactionId}`
| Campo | Tipo | Obligatorio | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Sí | Auto-ID Firestore. |
| `referenceCode` | `string` | Sí | Código legible tipo `#FNP-2026-89412` para el ticket digital. |
| `type` | `"income" \| "expense" \| "transfer"` | Sí | Tipo de movimiento. |
| `amount` | `number` | Sí | Monto positivo en `PEN` (`> 0`). |
| `concept` | `string` | Sí | Concepto / descripción corta (ej. `"Compras supermercado Plaza Vea"`). |
| `note` | `string` | No | Notas adicionales opcionales. |
| `categoryId` | `string` | Sí | Referencia a `categories/{categoryId}` (o `"transfer"` en transferencias). |
| `categoryName` | `string` | Sí | Snapshot del nombre de categoría. |
| `categoryIcon` | `string` | Sí | Snapshot del ícono. |
| `categoryColor` | `string` | Sí | Snapshot del color. |
| `accountId` | `string` | Sí | Cuenta de origen / abono (`accounts/{accountId}`). |
| `accountName` | `string` | Sí | Snapshot del nombre de cuenta (ej. `"BCP Débito (*4589)"`). |
| `destinationAccountId` | `string \| null` | No | Solo cuando `type === "transfer"`. |
| `balanceAfter` | `number` | Sí | Nuevo saldo disponible de la cuenta tras la operación (para el ticket digital). |
| `isRecurring` | `boolean` | Sí | Indica si se repite mensualmente. |
| `receiptName` | `string \| null` | No | Nombre/referencia del comprobante adjunto (ej. `"Boleta B001-0941"`). |
| `receiptUri` | `string \| null` | No | URI local o URL de almacenamiento del comprobante. |
| `date` | `Timestamp` | Sí | Fecha y hora de operación. |
| `monthKey` | `string` | Sí | `"YYYY-MM"` en hora local del dispositivo. |
| `createdAt`, `updatedAt` | `Timestamp` | Sí | Marcas temporales. |

#### E. `users/{uid}/budgets/{budgetId}` (ID: `${monthKey}_${categoryId}`)
| Campo | Tipo | Obligatorio | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Sí | `${monthKey}_${categoryId}`. |
| `monthKey` | `string` | Sí | Formato `"YYYY-MM"`. |
| `categoryId` | `string` | Sí | Categoría de gasto (`expense`). |
| `categoryName`, `categoryIcon`, `categoryColor` | `string` | Sí | Snapshot visual de categoría. |
| `limitAmount` | `number` | Sí | Límite mensual en `PEN` (`> 0`). |
| `alertThreshold` | `number` | Sí | Por defecto `0.8` (80%). |
| `createdAt`, `updatedAt` | `Timestamp` | Sí | Marcas temporales. |

#### F. `users/{uid}/savingsGoals/{goalId}`
| Campo | Tipo | Obligatorio | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Sí | ID de la meta. |
| `title` | `string` | Sí | Nombre de la meta (ej. `"Fondo de Emergencia"`). |
| `targetAmount` | `number` | Sí | Meta total en `PEN`. |
| `currentAmount` | `number` | Sí | Monto ahorrado acumulado en `PEN`. |
| `createdAt`, `updatedAt` | `Timestamp` | Sí | Marcas temporales. |

### 4.2 Reglas de Seguridad (`firestore.rules`) e Índices (`firestore.indexes.json`)
- Todas las subcolecciones bajo `/users/{userId}/...` exigen `request.auth != null && request.auth.uid == userId`.
- `transactions`: valida `amount is number && amount > 0 && type in ['income', 'expense', 'transfer']`.
- `budgets`: valida `limitAmount is number && limitAmount > 0`.
- **Actualización atómica de saldos**: Crear, editar o eliminar una transacción debe ejecutarse mediante `runTransaction` en Firestore para actualizar simultáneamente el documento en `transactions` y el `balance` en `accounts/{accountId}` (y `destinationAccountId` si es transferencia).
- **Índices compuestos**:
  1. `transactions`: `monthKey` (`ASC`) + `date` (`DESC`).
  2. `transactions`: `monthKey` (`ASC`) + `type` (`ASC`) + `date` (`DESC`).
  3. `transactions`: `date` (`DESC`) para consultas por rango semanal/anual/personalizado.
  4. `budgets`: `monthKey` (`ASC`) + `categoryName` (`ASC`).
