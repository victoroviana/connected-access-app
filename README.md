# 📱 Sollus Access - Escola — Mobile App (React Native & Expo)

<p align="center">
  <img src="docs/screenshots/icone.png" width="120" height="120" alt="Ícone do Sollus Access - Escola" />
</p>

<p align="center">
  <b>Aplicativo para pais e responsáveis acompanharem, pelo celular, o dia a dia do aluno na escola: entradas e saídas, agenda, avisos e liberação de saída.</b>
</p>

<p align="center">
  <a href="https://play.google.com/store/apps/details?id=app.sollus.access&hl=pt_BR"><img src="https://img.shields.io/badge/Google%20Play-Sollus%20Access%20--%20Escola-3DDC84?logo=googleplay&logoColor=white" alt="Disponível no Google Play" /></a>
  <img src="https://img.shields.io/badge/React%20Native-0.81.5-61DAFB?logo=react" alt="React Native" />
  <img src="https://img.shields.io/badge/Expo-54-000020?logo=expo" alt="Expo" />
  <img src="https://img.shields.io/badge/Supabase-Database%20%26%20RPC-3ECF8E?logo=supabase" alt="Supabase" />
  <img src="https://img.shields.io/badge/License-MIT-blue" alt="License" />
</p>

---

## 🚀 Visão Geral

O **Sollus Access - Escola** está publicado no [Google Play](https://play.google.com/store/apps/details?id=app.sollus.access&hl=pt_BR) e funciona com escolas que usam o controle de acesso Sollus Access. A secretaria entrega o código da escola, o usuário e uma senha inicial; no primeiro acesso o responsável cria a própria senha.

> **Sobre este repositório:** o código aqui é o da primeira versão do aplicativo, publicado com o nome genérico "Connected Access" e sem credenciais. As telas abaixo são da versão atual da loja (novembro de 2026), que já tem funções que este código ainda não traz, como agenda, calendário escolar, convites de eventos e perfis por escola. Todos os nomes e dados das imagens são de exemplo.

## 📸 Telas da versão atual

<p align="center">
  <img src="docs/screenshots/tela-01.png" width="24%" alt="Entradas e saídas do aluno" />
  <img src="docs/screenshots/tela-02.png" width="24%" alt="Aulas do dia e provas da semana" />
  <img src="docs/screenshots/tela-03.png" width="24%" alt="Calendário escolar com provas e eventos" />
  <img src="docs/screenshots/tela-04.png" width="24%" alt="Liberação de saída para outra pessoa" />
</p>
<p align="center">
  <img src="docs/screenshots/tela-05.png" width="24%" alt="QR da liberação de saída" />
  <img src="docs/screenshots/tela-06.png" width="24%" alt="Avisos da escola" />
  <img src="docs/screenshots/tela-07.png" width="24%" alt="Convites dos eventos da escola" />
  <img src="docs/screenshots/tela-08.png" width="24%" alt="Tema escuro" />
</p>

### 🌟 O que o aplicativo faz hoje

- 🚪 **Entradas e saídas**: mostra se o aluno está na escola, a hora e o local de cada passagem, com histórico por período e troca rápida entre filhos.
- 📅 **Agenda**: aulas do dia e da semana e calendário escolar com provas, trabalhos, reuniões, passeios, feriados e recessos.
- 🛡️ **Liberação de saída**: o responsável autoriza outra pessoa a buscar o aluno, com data, horário e número de usos, e envia um QR que só vale no horário combinado.
- 🔔 **Avisos e eventos**: recados da escola separados entre lidos e não lidos, e convites de eventos com QR para a entrada.
- 👥 **Perfis por escola**: a escola escolhe o que cada professor e cada família pode usar; o gestor tem leitor de QR para portarias sem equipamento.
- 🔐 **Segurança e privacidade**: cada responsável vê apenas os alunos ligados a ele, com abertura por digital ou rosto e tema claro e escuro.

### 🧩 O que está no código deste repositório

- 🔐 **Login por escola**: código da instituição (`schoolCode`), usuário e senha com hash.
- 👆 **Biometria**: FaceID, TouchID e digital com `expo-local-authentication`.
- 🔔 **Notificações push**: alertas de entrada e saída na catraca e comunicados, com `expo-notifications` (FCM/APNs).
- 📋 **Histórico de acessos**: passagens pela portaria em ordem cronológica, com status e horário.
- 🚪 **Liberação de saída**: solicitação de saída antecipada com código temporário e expiração automática.
- 💬 **Mensagens e comunicados**: caixa de entrada com marcação de leitura.
- 🌓 **Tema claro e escuro**: preferência guardada no `AsyncStorage`.
- 👨‍👩‍👧‍👦 **Vários dependentes**: troca entre filhos com um toque.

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
connected-access-app/
├── docs/screenshots/           # Ícone e telas da versão publicada na loja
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
