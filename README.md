<div align="center">

# 🦙 Llama 360
### Enterprise Banking Data Product Builder

[![Python](https://img.shields.io/badge/Python-3.8+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![React](https://img.shields.io/badge/React-18+-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org)
[![Flask](https://img.shields.io/badge/Flask-2.x-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com)
[![Ollama](https://img.shields.io/badge/Ollama-Local_LLM-FF6B35?style=for-the-badge)](https://ollama.ai)
[![Firebase](https://img.shields.io/badge/Firebase-Auth-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)

*A high-performance, AI-driven platform engineered for retail banking institutions to accelerate the creation of production-ready data products.*

---

</div>

## 📌 Overview

**Llama 360** bridges the gap between abstract business requirements and production-ready data pipelines. By leveraging a dual-LLM architecture, natural language processing, and privacy-compliant synthetic data generation, it empowers business analysts and data engineers to build certified banking data products — fast.

> Built for the next generation of Fintech Data Engineering.

---

## ✨ Core Value Propositions

| Capability | Description |
|---|---|
| 🧠 **Natural Language Interpretation** | Transform complex banking use cases into structured data requirements using domain-specific LLM analysis |
| 🔄 **Synthetic Data Generation** | Accelerate dev and test cycles with high-fidelity, privacy-compliant synthetic banking datasets |
| ⚙️ **AI-Powered Pipeline Orchestration** | Automate field mapping and data ingestion through a specialized dual-model architecture |
| 🔐 **Enterprise-Grade Security** | Integrated with Google OAuth and Firebase for secure, identity-aware access management |
| 🎨 **Modern UX/UI** | Sophisticated Glassmorphism interface designed for high-density financial data visualization |

---

## 🏗️ Technical Architecture

Llama 360 uses a decoupled architecture to ensure scalability and maintainable codebases.

### Frontend — React Enterprise Suite

- **State Management:** Reactive hooks-based architecture for real-time UI synchronization
- **Design System:** Tailwind CSS with a custom glassmorphism framework (dark-themed professional aesthetic)
- **Authentication:** Firebase-backed Google Identity integration for secure session management

### Backend — Flask Microservice

- **LLM Orchestration:** Seamless integration with local Ollama instances for low-latency inference
- **Security:** CORS-hardened API endpoints with environment-based configuration
- **Export Engine:** Automated generation of certified banking reports in industry-standard formats (JSON/CSV)

---

## 🤖 Dual-LLM Inferencing Model

Llama 360 employs a **Split-Task Architecture** to optimize for both accuracy and performance:

| Model | Role | Functional Responsibility |
|---|---|---|
| **Gemma 2B** | Strategic Layer | Use case interpretation, banking domain reasoning, and intent validation |
| **Phi-3 Mini** | Tactical Layer | Schema mapping, data transformation, and structured output generation |

---

## 🔄 Application Workflow

Llama 360 follows a **4-stage professional data lifecycle:**

```
┌─────────────────────┐     ┌──────────────────────┐     ┌──────────────────────┐     ┌─────────────────────┐
│  1. Requirement     │────▶│  2. Synthetic        │────▶│  3. Transformation   │────▶│  4. Reporting &     │
│     Definition      │     │     Synthesis        │     │     & Ingestion      │     │     Insights        │
│                     │     │                      │     │                      │     │                     │
│  Enter business     │     │  Generate statisti-  │     │  AI-driven schema    │     │  Export finalized   │
│  scenario; system   │     │  cally relevant test │     │  mapping and         │     │  data products for  │
│  validates against  │     │  data based on       │     │  certification for   │     │  BI tools or core   │
│  compliance rules   │     │  interpreted use case│     │  alignment           │     │  banking systems    │
└─────────────────────┘     └──────────────────────┘     └──────────────────────┘     └─────────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites

- **Runtime:** Node.js `v14+` and Python `v3.8+`
- **Inference Engine:** [Ollama](https://ollama.ai) installed and running locally
- **Cloud:** A Firebase project configured for Google Identity

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/llama-360.git
cd llama-360
```

### 2. Install Dependencies

```bash
# Python backend dependencies
pip install flask flask-cors requests firebase-admin python-dotenv

# React frontend dependencies
cd llama-web && npm install
```

### 3. Provision AI Models

```bash
ollama pull gemma2:2b
ollama pull phi3:mini
```

### 4. Configure Environment Variables

Create a `.env` file in both the **root** and **`llama-web/`** directories. See the [Security & Compliance](#-security--compliance) section for required keys.

```bash
# Root .env (Backend)
FIREBASE_CREDENTIALS=path/to/serviceAccountKey.json
OLLAMA_BASE_URL=http://localhost:11434

# llama-web/.env (Frontend)
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
```

### 5. Run the Application

```bash
# Terminal 1 — Start the Flask backend
python web.py

# Terminal 2 — Start the React frontend
cd llama-web && npm run dev
```

---

## 📁 Project Structure

```
llama-360/
│
├── llama-web/                  # Client-side React application
│   ├── src/
│   │   ├── services/           # API communication layer
│   │   ├── auth/               # Firebase security configuration
│   │   └── components/         # Modular UI architecture
│   └── package.json
│
├── reports/                    # Standardized data product exports
│
├── web.py                      # Primary API Gateway (Flask)
├── ollama_client.py            # LLM interface wrapper
├── setup_ollama.py             # Infrastructure automation script
│
├── .env                        # Backend environment variables (gitignored)
└── README.md
```

---

## 🔐 Security & Compliance

| Area | Implementation |
|---|---|
| **Data Privacy** | Local LLM execution via Ollama ensures sensitive banking logic never leaves local infrastructure |
| **Secrets Management** | Strict `.env` protocol adherence to prevent credential leakage — never commit secrets to version control |
| **Identity & Access** | Role-based access considerations via Google Profile integration through Firebase |

> ⚠️ **Important:** Always add `.env` to your `.gitignore`. Never expose Firebase credentials or API keys in public repositories.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">

Built with ❤️ for the Fintech Data Engineering community

</div>
