# 📱 Connected Access — Mobile App (React Native & Expo)

<p align="center">
  <img src="static/images/escola-icon.png" width="120" height="120" alt="Connected Access Logo" />
</p>

<p align="center">
  <b>Aplicativo mobile corporativo e educacional para monitoramento em tempo real de acessos, catracas, notificações push e comunicados institucionais para pais e responsáveis.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React%20Native-0.81.5-61DAFB?logo=react" alt="React Native" />
  <img src="https://img.shields.io/badge/Expo-54-000020?logo=expo" alt="Expo" />
  <img src="https://img.shields.io/badge/Supabase-Database%20%26%20RPC-3ECF8E?logo=supabase" alt="Supabase" />
  <img src="https://img.shields.io/badge/iOS-Supported-000000?logo=apple" alt="iOS" />
  <img src="https://img.shields.io/badge/Android-Supported-3DDC84?logo=android" alt="Android" />
  <img src="https://img.shields.io/badge/License-MIT-blue" alt="License" />
</p>

---

## 🚀 Visão Geral

O **Connected Access** é um aplicativo móvel moderno desenvolvido em **React Native** com **Expo 54** e backend em **Supabase**. O app permite que responsáveis acompanhem instantaneamente as entradas e saídas de dependentes em escolas, faculdades ou condomínios integrados ao ecossistema Connected.

### 🌟 Principais Funcionalidades

- 🔐 **Autenticação Segura & Multi-Unidade**: Login rápido por código de instituição (`schoolCode`), e-mail/matrícula e senha criptografada via hash.
- 👆 **Biometria Nativa**: Suporte a FaceID / TouchID / Biometrics (`expo-local-authentication`) para login instantâneo.
- 🔔 **Notificações Push em Tempo Real**: Alertas de entrada/saída na catraca, avisos de saída antecipada e comunicados escolares via `expo-notifications` (FCM/APNs).
- 📋 **Timeline & Histórico de Acessos**: Visualização cronológica de passagens pela portaria/catraca com status, horários e fotos de confirmação.
- 🚪 **Liberação Remota de Acesso**: Solicitação de saída antecipada de alunos com código temporário e expiração automática.
- 💬 **Central de Mensagens e Comunicados**: Caixa de entrada de comunicados institucionais com marcação de leitura e modais de detalhe.
- 🌓 **Suporte a Dark Mode / Light Mode**: Alternância dinâmica de temas com persistência via `AsyncStorage`.
- 👨‍👩‍👧‍👦 **Gestão de Múltiplos Dependentes**: Alternância intuitiva entre filhos/dependentes com cards dedicados por perfil.

---

## 🛠️ Stack Tecnológica

| Camada | Tecnologia | Função |
|---|---|---|
| **Framework Mobile** | React Native `0.81.5` / Expo `54.0` | Aplicação cross-platform nativa para iOS e Android |
| **Backend & Banco** | Supabase (`@supabase/supabase-js`) | RPCs seguras, autenticação e sincronização de dados |
| **Navegação** | React Navigation v7 (`@react-navigation/*`) | Bottom Tabs, Native Stack, Header dinâmico e Modais |
| **Notificações** | `expo-notifications` / `expo-device` | Registro de tokens de dispositivo e recepção de push |
| **Biometria** | `expo-local-authentication` | Validação biométrica de FaceID e impressão digital |
| **Armazenamento Local** | `@react-native-async-storage/async-storage` | Cache de tokens de sessão, credenciais biométricas e tema |
| **Criptografia** | `crypto-js` | Hashing seguro de senhas e integridade de sessão |
| **Build & Deploy** | Expo Application Services (EAS Build) | Geração de binários `.ipa` (iOS) e `.aab`/`.apk` (Android) |

---

## 📁 Estrutura do Projeto

```text
connected_access_app/
├── assets/                     # Ícones, splash screens e assets de build
├── static/                     # Imagens e ícones de notificação
├── src/
│   ├── components/             # Componentes reutilizáveis (Cards, Modais, Headers, Tabs)
│   │   ├── ActionButton.js
│   │   ├── BottomTabBar.js
│   │   ├── ChangePasswordModal.js
│   │   ├── FullScreenLoader.js
│   │   ├── InfoCard.js
│   │   ├── MessageCard.js
│   │   ├── NotificationCard.js
│   │   ├── ProfileHeader.js
│   │   ├── ReleaseAccessCard.js
│   │   ├── ScheduleList.js
│   │   ├── SchoolBrand.js
│   │   ├── SectionHeader.js
│   │   └── StatusChip.js
│   ├── data/                   # Mock data para testes e demonstrações offline
│   │   └── mockData.js
│   ├── hooks/                  # Custom hooks (useParentData, useThemedStyles)
│   │   ├── useParentData.js
│   │   └── useThemedStyles.js
│   ├── navigation/             # Configuração de rotas e navegação
│   │   ├── RootNavigator.js
│   │   └── navigationRef.js
│   ├── screens/                # Telas da aplicação
│   │   ├── HomeScreen.js       # Dashboard principal do responsável
│   │   ├── LoginScreen.js      # Tela de login com seleção de instituição
│   │   ├── MessagesScreen.js   # Caixa de mensagens da instituição
│   │   ├── NotificationsScreen.js # Histórico de alertas de acesso
│   │   ├── ProfileScreen.js    # Perfil do responsável e dependentes
│   │   ├── ReleaseScreen.js    # Liberação de saída antecipada
│   │   └── CoursesScreen.js    # Cursos e turmas
│   ├── services/               # Clientes de API e push notifications
│   │   ├── api.js              # Serviço de mock local
│   │   ├── notifications.js    # Gerenciador de Push Notifications (FCM/APNs)
│   │   ├── supabaseApi.js      # RPCs e chamadas de API do Supabase
│   │   └── supabaseClient.js   # Inicialização segura do cliente Supabase
│   ├── store/                  # Contextos de estado global (Auth, ParentData, Theme)
│   │   ├── AuthContext.js
│   │   ├── ParentDataContext.js
│   │   └── ThemeContext.js
│   └── utils/                  # Utilitários de data/hora e paletas de cores
│       ├── datetime.js
│       └── theme.js
├── App.js                      # Entry point da aplicação com providers globais
├── app.json                    # Manifesto de configuração do Expo
├── babel.config.js             # Configuração do compilador Babel
├── eas.json                    # Configurações de EAS Build (Dev, Preview, Prod)
├── package.json                # Dependências e scripts npm
├── PRIVACY_POLICY.md           # Termos de Política de Privacidade (LGPD)
└── TERMS_OF_USE.md             # Termos de Uso
```

---

## ⚡ Guia de Instalação e Execução

### 1. Clonar o repositório
```bash
git clone https://github.com/victoroviana/connected-access-app.git
cd connected-access-app
```

### 2. Instalar dependências
```bash
npm install
```

### 3. Configurar variáveis de ambiente
Crie um arquivo `.env` na raiz do projeto baseado no `.env.example`:
```bash
cp .env.example .env
```

Preencha com as credenciais do seu projeto Supabase:
```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Executar em desenvolvimento
```bash
npx expo start
```
- Pressione `a` para rodar no Emulador Android.
- Pressione `i` para rodar no Simulador iOS.
- Escaneie o QR Code com o aplicativo **Expo Go** no seu smartphone.

---

## 📦 Build e Publicação (EAS Build)

O projeto está configurado para compilação em nuvem via **Expo Application Services (EAS)**:

```bash
# Instalar EAS CLI globalmente
npm install -g eas-cli

# Login na conta Expo
eas login

# Configurar o projeto no EAS
eas project:init

# Build para Android (APK de teste ou AAB para Play Store)
eas build --platform android --profile preview

# Build para iOS (IPA de teste ou TestFlight / App Store)
eas build --platform ios --profile production
```

---

## 📄 Licença e Termos

Distribuído sob a licença **MIT**. Consulte `TERMS_OF_USE.md` e `PRIVACY_POLICY.md` para mais informações sobre termos e privacidade em conformidade com a LGPD.
