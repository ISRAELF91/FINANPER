# FINANPER — Gestión Inteligente de Finanzas Personales

Aplicación móvil y web progresiva (**React Native + Expo + TypeScript**) diseñada para el control de finanzas personales en **Soles peruanos (`S/` PEN)**, desarrollada bajo metodología **SDD (Spec-Driven Development)** para el curso de **Programación Móvil — EPISeI · UTEA**.

> Identidad visual oficial: **Paleta Azul Presidencial** (`#0B2545`, `#133C7A`, `#1D4ED8`) con tipografía **Plus Jakarta Sans** e interfaz 100 % en español.

---

## Pantallas Principales

1. **Iniciar Sesión (`AuthScreen`)**: Acceso con **Google**, **Correo y Contraseña**, registro de cuenta nueva y recuperación de contraseña mediante Firebase Authentication.
2. **Patrimonio Neto / Inicio (`NetWorthScreen`)**: Tarjeta hero en degradado Azul Presidencial con ocultamiento de saldo (`••••••••`), resumen de ingresos/gastos del mes, acciones rápidas, carrusel de **Cuentas y Tarjetas**, últimos movimientos y **Meta de Ahorro**.
3. **Análisis de Gastos (`ExpenseAnalysisScreen`)**: Selector de período (`Semana`, `Mes Actual`, `Año`, `Personalizado`), gráfico de dona SVG interactivo, desglose por categoría y exportación consolidada.
4. **Límites de Presupuesto (`BudgetLimitsScreen`)**: Tarjeta maestra con cálculo de ritmo promedio diario (`S/ XX.XX/día`), alertas semánticas por urgencia (Saludable, Advertencia ≥ 80 %, Excedido ≥ 100 %) y banner educativo *Regla 50/30/20*.
5. **Registrar Movimiento (`RegisterTransactionScreen`)**: Registro de gastos, ingresos y transferencias entre cuentas con chips de incremento rápido (`+ S/ 10`, `+ S/ 50`, `+ S/ 100`), selector de cuenta y actualización atómica de saldos con `runTransaction`.
6. **Confirmación de Registro (`TransactionConfirmationScreen`)**: Comprobante estilo **Ticket Digital** (`#FNP-YYYY-XXXXX`), nuevo saldo disponible, impacto en presupuesto y opción para compartir comprobante.
- **Vistas complementarias**: `TransactionsHistoryScreen` (historial filtrable con búsqueda y eliminación atómica) y `ProfileScreen` (perfil, preferencias, creación de categorías personalizadas y cierre de sesión).

---

## Stack Tecnológico y Arquitectura

- **Frontend Multiplataforma**: React Native `0.88.1` + Expo SDK `58` + TypeScript (`strict: true`) + React Navigation v7.
- **UI y Visualización**: `expo-linear-gradient`, `@expo-google-fonts/plus-jakarta-sans`, `react-native-svg`, `@expo/vector-icons`.
- **Backend / BaaS**: Firebase Authentication + Cloud Firestore (`onSnapshot` en tiempo real y transacciones atómicas `runTransaction`).
- **Despliegue Web**: Firebase Hosting (`dist/` con rewrite SPA a `/index.html`).

```text
FINANPER/
├── design/stitch/stitch_finanper_finance_app_ui/   # Diseños UI de referencia y DESIGN.md
├── docs/                                             # Documentación SDD
│   ├── project-rules.md
│   ├── spec.md
│   ├── plan.md
│   └── tasks.md
├── src/
│   ├── components/common/      # Header, Footer institucional, BottomTabBar, Dialogs, Logo
│   ├── constants/              # Semilla inicial (cuentas, categorías, meta de ahorro)
│   ├── contexts/               # AuthContext (Firebase Auth) y FinanceContext (Firestore)
│   ├── navigation/             # AuthGate, RootStackNavigator, MainTabNavigator
│   ├── screens/                # 6 pantallas Stitch + Historial + Perfil
│   ├── services/               # firebase.ts (Auth + Firestore) y userSeedService.ts
│   ├── theme/                  # Tokens Azul Presidencial, tipografía y espaciado
│   ├── types/                  # Contratos TypeScript de dominio y navegación
│   └── utils/                  # Formateo S/, fechas locales, validadores y errores en español
├── firestore.rules             # Aislamiento estricto por request.auth.uid == userId
├── firestore.indexes.json      # Índices compuestos para consultas por mes y tipo
├── firebase.json               # Configuración de Firebase Hosting (public: dist) y Firestore
├── .firebaserc                 # Proyecto Firebase por defecto (finanper-68526)
└── .env.example                # Plantilla de variables públicas EXPO_PUBLIC_FIREBASE_*
```

---

## Configuración de Entorno (`.env`)

1. Copia `.env.example` a `.env` en la raíz del proyecto (`.env` está excluido en `.gitignore`):

```bash
cp .env.example .env
```

2. Completa tus credenciales de Firebase en `.env`:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...
```

3. En **Firebase Console**:
   - Habilita **Correo electrónico/contraseña** y **Google** en *Authentication → Sign-in method*.
   - Publica las reglas de `firestore.rules` en *Firestore Database → Reglas*.

---

## Comandos Principales

```bash
# Instalar dependencias
npm install

# Verificar tipos TypeScript
npm run typecheck

# Iniciar servidor de desarrollo Expo
npm start

# Iniciar directamente en navegador (Expo Web)
npm run web

# Generar build de producción web en dist/
npx expo export --platform web
```

---

## Despliegue en Firebase Hosting

```bash
# Iniciar sesión en Firebase CLI
firebase login

# Desplegar Hosting (y opcionalmente reglas de Firestore)
firebase deploy --only hosting
```

- **URL de producción (Hosting)**: https://finanper-68526.web.app
- **URL alternativa Firebase**: https://finanper-68526.firebaseapp.com

---

*FINANPER · Programación Móvil EPISeI - UTEA*
