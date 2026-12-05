# 🏀 NBA All-Star Shot Clock Controller V2

A responsive web-based shot clock controller designed for tablet use, featuring real-time OSC (Open Sound Control) communication for integrating with media servers (e.g., Resolume Arena).

## 📱 APK Android sem servidor

O projeto também pode rodar como APK Android sem o servidor Node. No Android, o toque no vídeo chama o plugin nativo `OscPlugin`, que envia diretamente por UDP o comando OSC `/composition/columns/2/connect` com valor `1` para `172.30.4.106`, `172.30.4.107` e `172.30.4.108`, na porta `7000`.

O código web continua em `src/`; o projeto Android nativo está em `android/`. Os dois permanecem no código-fonte e podem ser alterados.

### Preparação sem Android Studio

Instale somente os componentes de linha de comando:

- JDK 21 ou superior, com `JAVA_HOME` definido;
- Android SDK Command-line Tools, Android SDK Platform API 35, Build-Tools e Platform-Tools;
- `ANDROID_HOME` ou `ANDROID_SDK_ROOT` apontando para o Android SDK.

Em vez de configurar manualmente, o projeto fornece um instalador para os componentes de linha de comando:

```powershell
npm run android:sdk
```

Ele baixa as Command-line Tools oficiais, aceita as licenças e instala Platform-Tools, API 35 e Build-Tools. Feche e abra o PowerShell após a instalação.

O script de build também reconhece automaticamente o SDK padrão em `%LOCALAPPDATA%\Android\Sdk` e cria `android/local.properties` quando necessário.

### Gerar o APK

```powershell
npm run android:apk
```

O script atualiza a interface, sincroniza os assets com `android/` e gera o APK de teste em `android/app/build/outputs/apk/debug/app-debug.apk`. Esse APK pode ser instalado diretamente no tablet Android.

Para gerar um artefato de release ainda sem assinatura:

```powershell
npm run android:apk:release
```

Para distribuir um APK de release, configure uma chave de assinatura antes de instalá-lo.

## ✨ Features

- **Progressive Shot Clock:** Counts upwards from 0.0s.
- **Tablet-First Design:** Optimized landscape layout, touch-friendly buttons, and fluid responsive sizing.
- **Real-Time OSC Control:** Sends Play/Stop commands to multiple IP addresses simultaneously.
- **Live Sync:** Web interface stays in sync with server state via Socket.io.
- **Auto-Reset:** Stopping the clock automatically resets the timer to 0.

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16+)
- PC/Mac connected to the same network as the target media servers.

### Installation

1. Clone or download this repository.
2. Install dependencies:
   ```bash
   npm install
   ```

### Running the Application

Start both the web server and the OSC backend with a single command:

```bash
npm run dev
```

- **Frontend:** Access via `http://YOUR_PC_IP:5173` on your tablet.
- **Backend:** Runs on port `3000` (handles OSC & WebSocket).

> **Tip:** The terminal will show the exact local IP address to use on your tablet (e.g., `http://192.168.1.15:5173`).

## 📡 OSC Configuration

The application is configured to broadcast OSC messages to the following static IPs on port **7000**:

| Target Device | IP Address |
| :--- | :--- |
| **#skl001** | `172.30.4.106` |
| **#skl002** | `172.30.4.107` |
| **#skl003** | `172.30.4.108` |

### OSC Addresses

| Action | OSC Address | Value |
| :--- | :--- | :--- |
| **Play** | `/composition/columns/2/connect` | `1` |
| **Stop** | `/composition/columns/1/connect` | `1` |

To change these IPs or addresses, edit `server.js`.

## 🛠️ Tech Stack

- **Frontend:** Vite, Vanilla JS, Tailwind CSS
- **Backend:** Node.js, Express
- **Communication:** Socket.io (Web <-> Node), node-osc (Node <-> Media Server)

## 📱 Mobile/Tablet Usage

- **Add to Home Screen:** For the best experience, open the URL in Safari (iPad) or Chrome (Android) and select "Add to Home Screen" to run it in fullscreen app mode.
- **Orientation:** Designed strictly for **Landscape** mode.
