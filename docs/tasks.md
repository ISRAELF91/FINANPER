# Lista de Tareas — FINANPER (SDD)

> **Regla SDD**: Ejecutar paso a paso en orden. Ninguna tarea se marca `[x]` hasta superar su verificación y mantener actualizados los documentos `.md`.
> **Estado actual**: Fase 5 completada y validada en Firebase Console (`finanper-68526`). Fase 6 configurada: Firebase Hosting (`firebase.json`, `.firebaserc`), build web de producción (`dist/`) y `README.md` listos para despliegue.

---

## Fase 0: Aprobación SDD, Entorno Expo y Sistema Visual Stitch

- [x] **T-0.1 Revisión y aprobación de la base SDD actualizada y reubicación en `docs/`**
  - Aprobación explícita de `project-rules.md`, `spec.md`, `plan.md` y `tasks.md`, y traslado a `docs/`.
  - *Verificación*: Los 4 archivos `.md` viven en `docs/` con rutas internas consistentes.
- [x] **T-0.2 Inicializar proyecto Expo (TypeScript `strict`) con soporte Web**
  - Configurado proyecto Expo SDK 58 dentro de `FINANPER` (`package.json`, `tsconfig.json` estricto, `app.json` con `name: "FINANPER"`, `scheme: "finanper"`, splash `#0B2545`, `index.ts` y `.gitignore`).
  - *Verificación*: `npm run typecheck` (`tsc --noEmit`) pasa con 0 errores.
- [ ] **T-0.3 Instalar dependencias de navegación, Firebase, fuentes, gradientes y gráficos**
  - [x] Instaladas dependencias base UI/Web + `firebase` (`package.json`).
  - [ ] Pendiente Fase 6: instalar `expo-auth-session`, `expo-web-browser`, `expo-crypto`, `expo-image-picker`, `expo-print`, `expo-sharing`, `expo-file-system` (opcional nativo) y configurar Jest (`jest-expo`, `@testing-library/react-native`).
- [x] **T-0.4 Implementar tema Azul Presidencial (`src/theme/`)**
  - Codificados `colors.ts` (`#0B2545`, `#133C7A`, `#1D4ED8`, `#38BDF8`, `#F8F9FF`, `#EFF4FF`, semánticos), `typography.ts` (`Plus Jakarta Sans` + `footerInstitutional`) y `spacing.ts`.
  - *Verificación*: Tokens idénticos a `docs/project-rules.md` y `DESIGN.md`.
- [x] **T-0.5 Construir componentes comunes y navegación base**
  - Implementados `AppTopHeader`, `FinanperLogo`, `GoogleIcon`, `InstitutionalFooter` (`FINANPER · Programación Móvil EPISeI - UTEA`), `CustomBottomTabBar` (con botón central elevado `+`), `ConfirmDialog` y `ToastBanner`.
  - *Verificación*: Textos 100 % en español, áreas táctiles `>= 44 dp` y pie institucional integrado.

---

## Fase 1: Dominio, Datos Locales/Mock y Utilidades

- [x] **T-1.1 Definir tipos e interfaces del dominio (`src/types/`)**
  - Modelados `UserProfile`, `Account`, `Category`, `Transaction`, `Budget`, `SavingsGoal` y `RootStackParamList`/`MainTabParamList`.
  - *Verificación*: `tsc --noEmit` sin errores.
- [x] **T-1.2 Crear constantes semilla y paleta de categorías (`src/constants/defaultSeed.ts`)**
  - Definidos usuario mock, 4 cuentas (`BCP Ahorros Soles`, `Plin / Yape`, `Efectivo Billetera`, `Interbank Crédito`), 9 categorías en español, 9 movimientos iniciales, 5 presupuestos mensuales y meta de ahorro.
  - *Verificación*: Etiquetas 100 % en español y colores consistentes con Azul Presidencial.
- [ ] **T-1.3 Implementar utilidades puras (`src/utils/`) y pruebas unitarias**
  - [x] Implementados `currency.ts`, `date.ts`, `referenceCode.ts`, `validators.ts`, `financeCalculations.ts` y `firebaseErrors.ts` (mensajes en español).
  - [ ] Pendiente Fase 6: suite de pruebas unitarias Jest en `src/utils/__tests__/`.
- [x] **T-1.4 Configurar Firebase, `firestore.rules` y `firestore.indexes.json`**
  - Creados `.env` (ignorado en `.gitignore`), `.env.example`, `src/services/firebase.ts` (`auth` y `db` sin Analytics), `firestore.rules` (aislamiento estricto `request.auth.uid == userId`) y `firestore.indexes.json`.
  - *Verificación*: `git check-ignore -v .env` confirma exclusión de Git y `tsc --noEmit` pasa sin errores.

---

## Fase 2: Pantalla 1 — Iniciar Sesión y Navegación Raíz

- [ ] **T-2.1 Implementar `authService.ts` y `userRepository.ts` con Firebase** *(Fase 5)*
  - Login/Registro real con Correo y Contraseña, Continuar con Google (`GoogleAuthProvider`), recuperación de contraseña y semilla en Firestore.
- [x] **T-2.2 Implementar `AuthContext.tsx` (modo local), `AuthGate.tsx`, `RootStackNavigator.tsx` y `MainTabNavigator.tsx`**
  - Implementado flujo reactivo entre `AuthScreen` y `RootStackNavigator` con 4 pestañas + FAB central `+`.
  - *Verificación*: Navegación tipada completa y compilación limpia.
- [x] **T-2.3 Construir Pantalla 1: `AuthScreen.tsx` (Stitch `1._iniciar_sesi_n`)**
  - Cabecera FINANPER, tarjeta "Acceso Seguro", botón "Continuar con Google", divisor, inputs Email/Contraseña con toggle de visibilidad, modal de recuperación de contraseña, modo "Regístrate gratis", badge SSL y pie institucional.
  - *Verificación*: Validaciones en español y transición al flujo principal en modo local.

---

## Fase 3: Pantallas 2, 5 y 6 — Patrimonio Neto, Registrar Movimiento y Confirmación

- [ ] **T-3.1 Implementar repositorios Firestore con `runTransaction`** *(Fase 5)*
  - `accountRepository.ts`, `categoryRepository.ts`, `transactionRepository.ts` y `savingsGoalRepository.ts`.
- [x] **T-3.2 Implementar `FinanceContext.tsx` reactivo en memoria (para pruebas UI/Web)**
  - Cálculo en vivo de Patrimonio Neto, totales mensuales, actualización de saldos al registrar/eliminar movimientos y estado de presupuestos.
- [x] **T-3.3 Construir Pantalla 2: `NetWorthScreen.tsx` (Stitch `2._patrimonio_neto_inicio`)**
  - Saludo + fecha + badge `"Al día"`, tarjeta Hero degradado `#0B2545 → #133C7A → #1D4ED8` con toggle ocultar saldo (`••••••••`), 4 acciones rápidas (`Transferir`, `Ingreso`, `Gasto`, `Reporte`), carrusel `Cuentas y Tarjetas` + modal agregar cuenta, `Movimientos Recientes` + enlace `"Ver todos →"`, widget `Meta de Ahorro` y pie institucional.
- [x] **T-3.4 Construir Pantalla 5: `RegisterTransactionScreen.tsx` (Stitch `5._registrar_movimiento`)**
  - Header stack + sub-barra (`Cancelar`, `Nuevo Movimiento`, `Limpiar`), selector `Gasto` / `Ingreso` / `Transferir`, monto `S/` + chips `+ S/ 10`, `+ S/ 50`, `+ S/ 100`, concepto, chips de categoría, fecha, grid `2×2` de cuentas, notas, switch `Repetir mensualmente`, comprobante opcional, validación y pie institucional.
- [x] **T-3.5 Construir Pantalla 6: `TransactionConfirmationScreen.tsx` (Stitch `6._confirmaci_n_de_registro`) y `TransactionsHistoryScreen.tsx`**
  - Banner animado de éxito, tarjeta tipo **Ticket Digital** perforado (`#FNP-...`, cuenta, nuevo saldo disponible, banda `FINANPER PAY`), `BudgetImpactWidget`, acciones (`Ver en Inicio / Dashboard`, `Registrar otro movimiento`, `Compartir comprobante`) y pie institucional.
  - Historial completo filtrable y con confirmación de borrado en `TransactionsHistoryScreen.tsx`.

---

## Fase 4: Pantallas 3 y 4 — Análisis de Gastos, Límites de Presupuesto y Expo Web

- [x] **T-4.1 Construir Pantalla 3: `ExpenseAnalysisScreen.tsx` (Stitch `3._an_lisis_de_gastos`)**
  - Pills de período (`Semana`, `Mes Actual`, `Año`, `Personalizado`), tarjeta `Total Gastado`, **Gráfico de Dona SVG Interactivo** (actualiza el centro al tocar un segmento o categoría), desglose detallado con barras de progreso, bloque `Reporte Consolidado` (`Exportar PDF` / `Exportar Excel` CSV) y pie institucional.
- [x] **T-4.2 Construir Pantalla 4: `BudgetLimitsScreen.tsx` (Stitch `4._l_mites_de_presupuesto`)**
  - Selector de mes, `MasterBudgetCard` (`#0B2545`) con días restantes y ritmo diario (`S/ XX.XX/día`), tarjetas ordenadas por urgencia en 3 estados (Excedido rojo, Advertencia ámbar, Normal azul), modal crear/editar/eliminar límite, banner `Regla 50/30/20 Recomendada` y pie institucional.
- [x] **T-4.3 Construir vista complementaria `ProfileScreen.tsx` (Tab `Perfil`)**
  - Perfil del usuario, preferencias (`S/ PEN`, alertas de presupuesto), creación de categorías personalizadas, botón **"Cerrar sesión"** con `ConfirmDialog` y pie institucional.
- [x] **T-4.4 Verificación en navegador con Expo Web**
  - Levantado servidor `npx expo start --web --port 8081` y verificadas en navegador las 6 pantallas + flujos con datos locales (y corregidos título de pestaña, advertencias SVG en Web y gradiente del isotipo en vistas apiladas).

---

## Fase 5: Integración Real con Firebase (Auth + Cloud Firestore)

- [x] **T-5.1 Conectar Firebase Auth (`AuthContext.tsx` + `src/services/firebase.ts`) y Google Sign-In Web**
  - Conectados registro/login con Correo/Contraseña, recuperación de contraseña, cierre de sesión, persistencia vía `onAuthStateChanged` y `signInWithPopup` para Google en Web, con mapeo de errores al español (`firebaseErrors.ts`).
- [x] **T-5.2 Conectar Cloud Firestore (`FinanceContext.tsx` + `userSeedService.ts`)**
  - Implementada semilla inicial idempotente (`initialSeedDone`) en `/users/{uid}` (`accounts`, `categories`, `savingsGoals`), suscripciones en tiempo real (`onSnapshot`) y actualización atómica de saldos con `runTransaction` al registrar/eliminar movimientos.
- [x] **T-5.3 Desplegar y validar `firestore.rules` e índices compuestos en Firebase Console (`finanper-68526`)**
  - Validados en producción: registro con correo, inicio de sesión con Google y creación de perfil y colecciones en Firestore (`initialSeedDone: true`).

---

## Fase 6: Pruebas Integrales, Despliegue Web y Cierre SDD

- [ ] **T-6.1 Ampliar suite de pruebas unitarias y de componentes (Jest + RNTL)** *(Opcional post-despliegue)*
- [x] **T-6.2 Configurar Firebase Hosting (`firebase.json`, `.firebaserc`), generar build web (`dist/`) y desplegar**
  - Configurado rewrite SPA (`** -> /index.html`), corregida inclusión de `dist/assets/node_modules/**`, exportado bundle web con `npx expo export --platform web` (47 archivos), creado `README.md` y desplegado en `https://finanper-68526.web.app` con verificación en navegador.
- [x] **T-6.3 Auditoría final de idioma español, paleta Azul Presidencial, pie institucional y sincronización de `docs/*.md`**
  - Todos los documentos en `docs/` y `README.md` reflejan el estado real del proyecto.

---

## Registro de Actualizaciones SDD

| Fecha | Documento actualizado | Motivo / Cambio realizado |
| :--- | :--- | :--- |
| 2026-12-01 | `project-rules.md`, `spec.md`, `plan.md`, `tasks.md` | Creación inicial de la base SDD para FINANPER. |
| 2026-12-01 | `docs/project-rules.md`, `docs/spec.md`, `docs/plan.md`, `docs/tasks.md` | Alineación con Stitch, traslado de los `.md` a `docs/` y plan incremental con Expo Web previo a Firebase. |
| 2026-12-01 | `docs/tasks.md` | Completada la verificación en Expo Web (`T-4.4`) y correcciones visuales/consola detectadas antes de Fase 5. |
| 2026-12-04 | `docs/tasks.md` | Implementada Fase 5: SDK `firebase`, `.env`, `src/services/firebase.ts`, `userSeedService.ts`, `AuthContext.tsx`, `FinanceContext.tsx` (`onSnapshot` + `runTransaction`) y `firestore.rules`. |
| 2026-12-04 | `docs/tasks.md`, `README.md` | Cerrada Fase 5 (`T-5.3` validada), configurado Firebase Hosting (`firebase.json`, `.firebaserc`), build web en `dist/` y creado `README.md`. |
