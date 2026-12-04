# Plan de Arquitectura e Implementación — FINANPER

Este documento define el stack tecnológico, la arquitectura por capas, el inventario de componentes visuales extraídos de Stitch (`design/stitch/stitch_finanper_finance_app_ui`), la estructura de carpetas y las fases de desarrollo de **FINANPER**.

---

## 1. Stack Tecnológico Elegido

| Capa | Tecnología | Propósito |
| :--- | :--- | :--- |
| **Framework Móvil** | **React Native + Expo (Managed Workflow)** | App multiplataforma Android/iOS compatible con el entorno `Node v24.x` del proyecto. |
| **Lenguaje** | **TypeScript (`strict: true`)** | Tipado estricto de entidades financieras, navegación y repositorios. |
| **Navegación** | **React Navigation v7** (`native-stack` + `bottom-tabs`) | Flujo `AuthStack` (Pantalla 1) y `MainTabs` + `Stack` modal/push (Pantallas 2 a 6 + Perfil). |
| **Backend / BaaS** | **Firebase JS SDK** (Auth + Cloud Firestore) | Autenticación Google / Correo-Contraseña y persistencia en tiempo real con soporte offline. |
| **Google Sign-In** | **`expo-auth-session` (Google Provider) + `GoogleAuthProvider`** | Autenticación OAuth de Google integrada con Firebase Auth. |
| **Tipografía y Gradientes** | **`@expo-google-fonts/plus-jakarta-sans`**, `expo-font`, **`expo-linear-gradient`** | Tipografía oficial **Plus Jakarta Sans** y degradado Azul Presidencial (`#0B2545` → `#133C7A` → `#1D4ED8`). |
| **Íconos y Gráficos** | **`@expo/vector-icons` (`MaterialIcons` / `MaterialCommunityIcons`)** + **`react-native-svg`** | Equivalente nativo de Material Symbols Outlined y renderizado del **Gráfico de Dona Interactivo** y curvas SVG. |
| **Comprobantes y Exportación** | **`expo-image-picker`**, **`expo-print`**, **`expo-sharing`**, **`expo-file-system`** | Captura/selección de boletas, generación de reporte PDF/CSV y compartir comprobante digital (`Share` nativo). |
| **Pruebas y Calidad** | **Jest + `@testing-library/react-native`**, ESLint, `tsc --noEmit` | Pruebas unitarias de cálculos financieros, validadores y componentes críticos. |

---

## 2. Arquitectura de la Aplicación (4 Capas)

```text
┌────────────────────────────────────────────────────────────────────┐
│ 1. PRESENTACIÓN (src/screens, src/components, src/theme)           │
│    - 6 Pantallas Stitch + Vista Perfil + Ticket Digital + Gráficos │
│    - Tokens Azul Presidencial (#0B2545, #133C7A, #1D4ED8)          │
│    - Pie obligatorio: FINANPER · Programación Móvil EPISeI - UTEA  │
└─────────────────────────────────┬──────────────────────────────────┘
                                  │ hooks y contextos
┌─────────────────────────────────▼──────────────────────────────────┐
│ 2. APLICACIÓN / ESTADO (src/contexts, src/hooks)                   │
│    - AuthContext, useAccounts, useCategories, useTransactions,     │
│      useBudgets, useExpenseAnalysis, useSavingsGoals               │
└─────────────────────────────────┬──────────────────────────────────┘
                                  │ reglas puras y servicios
┌─────────────────────────────────▼──────────────────────────────────┐
│ 3. DOMINIO (src/types, src/utils, src/constants)                   │
│    - Modelos Account, Category, Transaction, Budget, SavingsGoal   │
│    - Formateo S/, monthKey local, cálculo de ritmo diario y KPIs   │
└─────────────────────────────────┬──────────────────────────────────┘
                                  │ repositorios Firebase
┌─────────────────────────────────▼──────────────────────────────────┐
│ 4. INFRAESTRUCTURA (src/services/firebase, src/services/export)    │
│    - firebaseConfig, authService, userRepository,                  │
│      accountRepository, transactionRepository (runTransaction),    │
│      budgetRepository, categoryRepository, exportService           │
└────────────────────────────────────────────────────────────────────┘
```

---

## 3. Mapa de Pantallas, Navegación y Componentes Extraídos de Stitch

### 3.1 Estructura de Navegación
- **`AuthGate`** (raíz):
  - No autenticado → **`AuthScreen`** (Pantalla 1: Iniciar Sesión + modo Registro + Recuperar Contraseña).
  - Autenticado → **`RootStackNavigator`**:
    - **`MainTabs`** (Bottom Navigation Bar con 4 pestañas + FAB central elevado **`+`**):
      - Tab 1 (`Inicio`): **`NetWorthScreen`** (Pantalla 2: Patrimonio Neto).
      - Tab 2 (`Análisis`): **`ExpenseAnalysisScreen`** (Pantalla 3: Análisis de Gastos).
      - FAB Central `+` (`Registrar movimiento`): abre **`RegisterTransactionScreen`** en el Stack.
      - Tab 3 (`Presupuesto`): **`BudgetLimitsScreen`** (Pantalla 4: Límites de Presupuesto).
      - Tab 4 (`Perfil`): **`ProfileScreen`** (Vista complementaria de cuenta, cuentas/categorías y cierre de sesión).
    - Pantallas Stack (`mobile_stack`, sin barra inferior):
      - **`RegisterTransactionScreen`** (Pantalla 5: Registrar Movimiento).
      - **`TransactionConfirmationScreen`** (Pantalla 6: Confirmación de Registro / Detalle de Transacción).
      - **`TransactionsHistoryScreen`** (listado completo filtrable al pulsar *"Ver todos →"* desde Inicio).

### 3.2 Catálogo de Componentes Visuales (Stitch UI)

| Módulo | Componentes clave extraídos de Stitch |
| :--- | :--- |
| **`common/`** | `AppTopHeader` (logo FINANPER + notificaciones + avatar), `InstitutionalFooter` (`FINANPER · Programación Móvil EPISeI - UTEA`), `CustomBottomTabBar` (con botón central elevado `+` en `#0B2545`), `GradientButton`, `OutlinedInput`, `ToastBanner`, `EmptyState`, `ErrorState`, `ConfirmDialog`. |
| **`auth/`** | `BrandHeroHeader`, `WelcomeBadgeCard`, `GoogleAuthButton` (vector oficial), `PasswordResetModal`. |
| **`netWorth/`** | `NetWorthHeroCard` (degradado `#0B2545 → #133C7A → #1D4ED8`, toggle ocultar/mostrar saldo `••••••••`, variación `%`, Ingresos vs Gastos), `QuickActionsGrid` (`Transferir`, `Ingreso`, `Gasto`, `Reporte`), `AccountsCarousel` (`BCP Ahorros`, `Plin / Yape`, `Efectivo`, `Interbank Crédito`), `AccountFormModal`, `RecentTransactionsList`, `SavingsGoalWidget`. |
| **`analysis/`** | `PeriodPillsBar` (`Semana`, `Mes Actual`, `Año`, `Personalizado`), `TotalSpentHeroCard` (degradado + comparativa vs período anterior), `InteractiveDonutChart` (dona SVG interactiva cuyo centro cambia al tocar un segmento o tarjeta), `CategoryBreakdownCard` (barra de progreso + conteo `N trans.`), `ConsolidatedExportCard` (`Exportar PDF` / `Exportar Excel`). |
| **`budgets/`** | `MasterBudgetCard` (fondo `#0B2545`, ritmo diario `S/ XX.XX/día`, días restantes), `BudgetLimitCard` (semáforo: Excedido rojo pulsante, Advertencia ámbar, Saludable azul), `BudgetFormModal`, `Rule503020Banner`. |
| **`transactionForm/`** | `SegmentedTypeSwitch` (`Gasto` / `Ingreso` / `Transferencia`), `AmountDisplayCard` (prefijo `S/` + chips `+ S/ 10`, `+ S/ 50`, `+ S/ 100`), `CategoryQuickChips`, `AccountGridSelector` (`2×2` con saldo disponible), `RecurringSwitch`, `ReceiptAttachmentCard`. |
| **`confirmation/`** | `SuccessCelebrationHeader`, `DigitalReceiptTicket` (tarjeta con muescas perforadas laterales, ID `#FNP-YYYY-XXXXX`, nuevo saldo disponible y banda `FINANPER PAY`), `BudgetImpactWidget` (barra de consumo actualizado tras el gasto). |

---

## 4. Estructura de Carpetas del Proyecto

```text
FINANPER/
├── design/
│   └── stitch/stitch_finanper_finance_app_ui/   # Mockups HTML/PNG y DESIGN.md de referencia
├── docs/
│   ├── project-rules.md
│   ├── spec.md
│   ├── plan.md
│   └── tasks.md
├── firestore.rules
├── firestore.indexes.json
├── .env.example
├── .gitignore
├── app.json
├── package.json
├── tsconfig.json
├── jest.config.js
└── src/
    ├── App.tsx
    ├── theme/
    │   ├── colors.ts                # Paleta Azul Presidencial (#0B2545, #133C7A, #1D4ED8, etc.)
    │   ├── typography.ts            # Escala Plus Jakarta Sans + footerInstitutional
    │   ├── spacing.ts               # Espaciados, radios y sombras nivel 1-3
    │   └── index.ts
    ├── types/
    │   ├── auth.ts
    │   ├── finance.ts               # Account, Category, Transaction, Budget, SavingsGoal
    │   └── navigation.ts
    ├── constants/
    │   ├── defaultSeed.ts           # Categorías y cuentas iniciales (BCP, Plin/Yape, Efectivo, Meta)
    │   └── categoryPalette.ts       # Colores e íconos oficiales
    ├── utils/
    │   ├── currency.ts              # Formateo S/ 14,850.50 y enmascarado ••••••••
    │   ├── date.ts                  # monthKey local, Hoy/Ayer, días restantes del mes
    │   ├── referenceCode.ts         # Generador de código #FNP-YYYY-XXXXX
    │   ├── validators.ts            # Validación Auth, montos > 0, formularios
    │   ├── financeCalculations.ts   # Patrimonio neto, donut %, ritmo diario, impacto presupuesto
    │   └── firebaseErrors.ts        # Traducción de errores Firebase al español
    ├── services/
    │   ├── firebase/
    │   │   ├── firebaseConfig.ts
    │   │   ├── authService.ts
    │   │   ├── userRepository.ts    # Perfil + semilla idempotente (categorías + cuentas)
    │   │   ├── accountRepository.ts
    │   │   ├── categoryRepository.ts
    │   │   ├── transactionRepository.ts # Operaciones con runTransaction para actualizar saldos
    │   │   ├── budgetRepository.ts
    │   │   └── savingsGoalRepository.ts
    │   └── export/
    │       └── reportExportService.ts   # Generación PDF (HTML->Print) y CSV/Excel + Share
    ├── contexts/
    │   └── AuthContext.tsx
    ├── hooks/
    │   ├── useAccounts.ts
    │   ├── useCategories.ts
    │   ├── useTransactions.ts
    │   ├── useBudgets.ts
    │   ├── useExpenseAnalysis.ts
    │   └── useSavingsGoals.ts
    ├── navigation/
    │   ├── AuthGate.tsx
    │   ├── RootStackNavigator.tsx
    │   └── MainTabNavigator.tsx
    ├── components/
    │   ├── common/
    │   ├── auth/
    │   ├── netWorth/
    │   ├── analysis/
    │   ├── budgets/
    │   ├── transactionForm/
    │   └── confirmation/
    └── screens/
        ├── AuthScreen.tsx                    # Pantalla 1: Iniciar Sesión
        ├── NetWorthScreen.tsx                # Pantalla 2: Patrimonio Neto (Inicio)
        ├── ExpenseAnalysisScreen.tsx         # Pantalla 3: Análisis de Gastos
        ├── BudgetLimitsScreen.tsx            # Pantalla 4: Límites de Presupuesto
        ├── RegisterTransactionScreen.tsx     # Pantalla 5: Registrar Movimiento
        ├── TransactionConfirmationScreen.tsx # Pantalla 6: Confirmación de Registro
        ├── TransactionsHistoryScreen.tsx     # Vista ampliada ("Ver todos" desde Inicio)
        └── ProfileScreen.tsx                 # Tab Perfil (cuenta, categorías, cerrar sesión)
```

---

## 5. Fases de Implementación

- **Fase 0 — Entorno, Fuente y Sistema Visual**: Inicializar Expo + TypeScript (`strict`) con soporte Web, instalar dependencias UI/navegación, cargar `Plus Jakarta Sans`, crear `src/theme/` con Azul Presidencial (`#0B2545`, `#133C7A`, `#1D4ED8`) y componentes comunes (`AppTopHeader`, `InstitutionalFooter`, `CustomBottomTabBar`, inputs y botones).
- **Fase 1 — Dominio, Datos Locales/Mock y Utilidades**: Definir tipos en `src/types/`, constantes semilla, estado en memoria (`FinanceContext` / `AuthContext` en modo local para validación UI), utilidades puras (`currency`, `date`, `referenceCode`, `validators`, `financeCalculations`) + pruebas Jest.
- **Fase 2 — Pantalla 1 (`AuthScreen`) y Navegación Raíz**: Implementar `AuthGate`, `RootStackNavigator`, `MainTabNavigator` y `AuthScreen` fiel a Stitch (Correo/Contraseña, registro, recuperación y botón Google).
- **Fase 3 — Pantallas 2, 5 y 6 (Patrimonio Neto, Registrar Movimiento y Confirmación)**: Construir `NetWorthScreen`, `RegisterTransactionScreen`, `TransactionConfirmationScreen` y `TransactionsHistoryScreen` operando con estado local reactivo (cálculo instantáneo de saldos y ticket digital).
- **Fase 4 — Pantallas 3 y 4 (Análisis de Gastos y Límites de Presupuesto) + Perfil + Verificación Expo Web**: Construir `ExpenseAnalysisScreen` (dona interactiva + desglose + exportación), `BudgetLimitsScreen` (tarjeta maestra + tarjetas por urgencia + modal crear/editar + banner 50/30/20) y `ProfileScreen`; levantar **Expo Web** y validar visualmente todo el flujo en navegador antes de integrar Firebase.
- **Fase 5 — Integración Real con Firebase (Auth + Cloud Firestore)**: Conectar `firebaseConfig.ts`, `authService.ts` (Google + Email/Password), repositorios con `onSnapshot` y `runTransaction`, `firestore.rules` e índices compuestos.
- **Fase 6 — Pruebas Integrales, Auditoría Final y Cierre SDD**: Suite completa Jest/RNTL, auditoría 100 % español + Azul Presidencial + pie institucional y sincronización final de `docs/*.md`.
