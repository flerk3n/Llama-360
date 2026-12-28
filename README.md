<a href="#run-it"><img src="docs/banner.png" alt="Llama 360. Banking data, minted from a sentence. An engraved llama in a woven collar, printed like the portrait on a banknote." width="100%"></a>

<div align="center">
<br>

**Describe a banking use case in plain English. Get a data product: chosen, populated with synthetic customers, mapped, certified and exported.**

[Run it](#run-it) &nbsp;·&nbsp; [How it works](#how-it-works) &nbsp;·&nbsp; [Architecture](#architecture) &nbsp;·&nbsp; [API](#api) &nbsp;·&nbsp; [Design](#the-design)

![React 18](https://img.shields.io/badge/React_18-24124D?logo=react&logoColor=F6B51E)
![Vite](https://img.shields.io/badge/Vite-24124D?logo=vite&logoColor=F6B51E)
![Flask](https://img.shields.io/badge/Flask-24124D?logo=flask&logoColor=F6B51E)
![Ollama](https://img.shields.io/badge/Ollama-24124D?logo=ollama&logoColor=F6B51E)
![Firebase Auth](https://img.shields.io/badge/Firebase_Auth-24124D?logo=firebase&logoColor=F6B51E)

</div>

## Why

A business team says *"we need KYC for new customers."* Weeks later, after meetings about schemas, test data and sign-off, an engineer has something to build against.

Llama 360 closes that gap. It takes the sentence as input and walks it through every stage, showing its reasoning, so both sides are looking at the same thing within a minute.

<img src="docs/studio.gif" alt="The studio: a KYC use case is typed in, then a banknote is printed one layer at a time as customers are generated, fields are mapped and the result is certified." width="100%">

## How it works

Banks stamp test notes **SPECIMEN**. Synthetic customers are the same idea, so every run in Llama 360 prints one. Each stage lays down another plate:

| | Stage | What happens | What gets printed |
|:-:|---|---|---|
| 1 | **Read** | Keyword rules catch the obvious cases. Everything else goes to Gemma 2B, which picks a product and explains why. | Background and denomination |
| 2 | **Generate** | A batch of synthetic customers is created. No real account is involved. | Serial numbers |
| 3 | **Map** | Phi-3 Mini matches source fields to the target schema by meaning. The result is scored for completeness, consistency, privacy and timeliness. | Portrait |
| 4 | **Export** | The finished record leaves as JSON and CSV. | Seal |

### Four data products

<img src="docs/series.png" alt="Customer 360 in marigold, Loan Eligibility in green, Fraud Detection in coral and Churn Prediction in blue." width="100%">

## Run it

**Just the interface.** No keys, models or Python needed. Results are simulated in the browser and labelled that way.

```bash
git clone https://github.com/flerk3n/Llama-360.git
cd Llama-360/llama-web
npm install && npm run dev        # http://localhost:3000
```

**With the API.** In a second terminal, from the repo root:

```bash
pip install flask flask-cors requests python-dotenv
python web.py                     # http://localhost:5000
```

The studio finds the API by itself and switches over.

<details>
<summary><b>Add the local models</b></summary>
<br>

Install [Ollama](https://ollama.com), then:

```bash
ollama pull gemma2:2b
ollama pull phi3:mini
```

Model names, the Ollama address and allowed origins are set in `.env`. Copy `.env.example` to get started.

</details>

<details>
<summary><b>Turn on Google sign-in</b></summary>
<br>

Copy `llama-web/.env.example` to `llama-web/.env` and fill in the `VITE_FIREBASE_*` values from your Firebase project. With keys in place, the studio asks people to sign in, and guests get simulated data only.

</details>

<details>
<summary><b>Port 5000 is already in use (macOS)</b></summary>
<br>

AirPlay Receiver listens on port 5000. Turn it off under System Settings → General → AirDrop & Handoff, or serve Flask on another port and point `VITE_API_URL` at it:

```bash
python -c "import web; web.app.run(port=5055)"
VITE_API_URL=http://localhost:5055/api npm run dev   # inside llama-web
```

</details>

## Architecture

```mermaid
flowchart LR
    you(["A sentence"]) --> studio["<b>React studio</b><br/>four stages, one note"]
    studio -- "REST / JSON" --> api["<b>Flask API</b><br/>rules, orchestration, reports"]
    api -- "read intent" --> gemma["<b>Gemma 2B</b>"]
    api -- "map fields" --> phi["<b>Phi-3 Mini</b>"]
    api --> out(["JSON + CSV"])
    subgraph ollama ["Ollama, on your machine"]
        gemma
        phi
    end
    classDef ink fill:#24124D,stroke:#24124D,color:#fff
    classDef gold fill:#F6B51E,stroke:#F6B51E,color:#24124D
    class studio,api ink
    class gemma,phi,you,out gold
```

- **Two small models instead of one big one.** Understanding intent and matching schemas are different jobs. Splitting them keeps each prompt narrow and each model small enough for a laptop.
- **Rules before models.** If a sentence says "KYC", nobody needs an LLM to classify it. Rules answer instantly and give the same answer every time.
- **Local by design.** Inference goes through Ollama on localhost, so prompts aren't sent to a hosted model.
- **It degrades politely.** No Ollama, no Flask or no Firebase: each missing piece falls back, and the studio says which mode you're in.

## API

| Method | Endpoint | Body | Returns |
|---|---|---|---|
| `GET` | `/api/health` | | Status and available models |
| `POST` | `/api/interpret-usecase` | `usecase` | `data_product`, `confidence`, `reasoning`, `used_llm` |
| `POST` | `/api/generate-data` | `data_product`, `sample_size` | `customer_ids`, `records_generated` |
| `POST` | `/api/process-customer` | `data_product`, `customer_id` | Mapping, ingestion and certification reports |
| `POST` | `/api/generate-reports` | `data_product`, `customer_id` | Download links for JSON and CSV |

```bash
curl -s localhost:5000/api/interpret-usecase \
  -H 'Content-Type: application/json' \
  -d '{"usecase": "KYC checks for new customers"}'
```

```json
{
  "confidence": 0.95,
  "data_product": "customer_360",
  "reasoning": "KYC (Know Your Customer) is part of customer identity verification and profiling, making customer_360 the most appropriate choice.",
  "used_llm": "business_rule"
}
```

## The design

<img src="docs/logo.svg" alt="The Llama 360 seal: a llama in profile on a scalloped coin" width="96" align="right">

There are no stock images here. The artwork is code.

- **The portrait** has no source picture. [`engrave.mjs`](llama-web/scripts/engrave.mjs) models a llama as a signed distance field, ray-marches it for light and depth, then cuts contour lines that swell in shadow, the way a banknote engraver would.
- **The rosettes** are guilloché, the interlaced line work that makes notes hard to forge. [`guilloche.js`](llama-web/src/lib/guilloche.js) derives each one from the text you type: same sentence, same plate. Type in the hero and watch it recut.
- **The colours** belong to the data products. Choose a use case and the whole site is reprinted in that denomination.

## Project layout

```
├── web.py                  Flask API: rules, stages, report files
├── ollama_client.py        Prompts and parsing for both models
├── setup_ollama.py         Installs Ollama and pulls models
└── llama-web/
    ├── scripts/engrave.mjs     Generates the portrait
    └── src/
        ├── pages/              Landing, Login, Studio
        ├── components/         Note, Guilloche, Logo
        ├── services/           API client and its in-browser stand-in
        └── lib/                Data products, rosette maths
```

## Status

Llama 360 is a prototype. The API looks for a set of agent modules that aren't part of this repository. Without them it runs in mock mode: keyword rules are real, while customer IDs, mapping counts and certification scores are generated placeholders. Don't use its output for real lending, fraud or compliance decisions.

<br>
<div align="center">
<sub>Built by <a href="https://github.com/flerk3n">flerk3n</a>. No llamas were legal tender.</sub>
</div>
