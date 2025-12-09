# AsyncControl

AsyncControl is the advanced frontend interface for the **Async Mini** system, designed to orchestrate multi-agent AI workflows for controlling, analyzing, and automating Android devices via natural language. Built with React, Vite, and Redux, it provides a seamless bridge between high-level user intent and low-level device execution.

<img src="assets/AsyncM.png" width="300">

## 🚀 Features

### 🤖 Multi-Agent AI Architecture
The system employs a specialized team of AI agents to handle complex tasks:
- **Classifier Agent**: Intelligently routes messages between casual conversation and device action requests.
- **Summarizer Agent**: Distills verbose user requests into clear, technical objectives.
- **Commander Agent**: Generates precise Android automation commands (Tap, Swipe, InputText) using a Python-like syntax.
- **Verifier & Auditor Agents**: Validates execution success by comparing UI states before and after actions, ensuring reliability.
- **Smart Context Selector**: Dynamically selects relevant UI trees and screenshots from history to provide the AI with the most pertinent context.

### ⚡ Core Capabilities
- **Real-Time Streaming**: Low-latency WebSocket connection for viewing device screens (JPEG frames) and receiving UI hierarchy data.
- **Dual AI Engine**: Flexible support for both **OpenAI** (GPT-4o, GPT-5) and **Google Gemini** (Flash, Pro, Preview) models.
- **Interactive Console**: A unified interface for Chat, System Logs, and Settings.
- **Network Inspector**: A built-in "Network Log" tool to visualize, track, and debug all AI prompts and Backend API requests in real-time.
- **Process Resume & Export**: Automatically generates detailed summaries of executed tasks and allows exporting them as **YAML scripts** (Maestro compatible) for reproducible automation.

## 🛠️ Environment Setup

To set up the project locally, follow these steps:

1.  **Prerequisites**: Ensure you have Node.js (v18+) and a package manager like `pnpm` (recommended), `npm`, or `yarn` installed.

2.  **Installation**:
    ```bash
    git clone <repository-url>
    cd AsyncControl
    pnpm install
    ```

3.  **Configuration**:
    Create a `.env` file in the root directory with the following variables:
    ```env
    # AI Providers
    VITE_OPENAI_API_KEY=sk-...
    VITE_GOOGLE_GEMINI_API_KEY=AIza...

    # Backend Configuration
    VITE_API_BACKEND_URL=http://127.0.0.1:8000
    
    # System Settings
    VITE_DEBUG=true
    ```

4.  **Running the App**:
    ```bash
    pnpm dev
    ```

## 🚧 Missing / Roadmap

While the core functionality is robust, the following areas are currently in development or planned:

- **Full Backend Integration**: Complete synchronization with the Python backend for advanced file management and device pool handling.
- **Session Persistence**: Enhanced local storage or database integration to persist chat sessions and agent states across reloads.
- **Error Recovery**: Improved handling of WebSocket interruptions during long-running agent tasks.
- **Testing**: Implementation of comprehensive unit and integration tests for the Redux slices and Agent logic.
- **UI Polish**: Refinement of the "High Thinking" alert animations and mobile responsiveness.
