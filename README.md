# RiskAssess Pro

**Commercial auto & trucking insurance rating engine with an explainable ML risk model.**

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com)
[![Python](https://img.shields.io/badge/Python-3.9+-3776AB?logo=python&logoColor=white)](https://python.org)
[![scikit-learn](https://img.shields.io/badge/scikit--learn-F7931E?logo=scikitlearn&logoColor=white)](https://scikit-learn.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## Overview

RiskAssess Pro quotes commercial trucking insurance submissions across multiple lines of business and explains every number it produces.

It combines two approaches that insurers actually use together:

- a **deterministic rating engine** that applies named, auditable factors to a base rate, and
- an **ML risk model** trained on driver, vehicle and claims history — using Explainable Boosting Machines alongside Random Forest and XGBoost, so predictions stay defensible to a regulator.

Nothing is a black box. Every quote returns the factors that produced it.

## Screenshots

<!-- Add screenshots here:
![Rater form](docs/screenshots/rater-form.png)
![ML visualisation](docs/screenshots/ml-visualization.png)
-->

## Features

**Rating engine**

- Multi-line quoting: Auto Liability, General Liability, Motor Truck Cargo, Reefer Breakdown, Trailer Interchange
- Per-driver risk scoring from age, CDL experience, violations, accidents and prior claims
- Vehicle and trailer rating by type, age, GVW and radius of operation
- Every quote returns its full factor breakdown — `age_lt_25: 1.30`, `violations: 1.16`, and so on
- Submission validation and CSV bulk upload
- Quote storage with versioning per company

**Machine learning**

- Three model families: Random Forest, XGBoost, and Explainable Boosting Machines (EBM)
- `GridSearchCV` hyperparameter tuning with cross-validation
- Classification (claim likelihood) and regression (claim cost) targets
- Feature importance and per-prediction explanations
- Synthetic dataset generator for training without real policyholder data
- Graceful degradation: detects serverless environments and falls back to a Node-based generator when Python is unavailable

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router 6 |
| Backend | Node.js, Express, Zod |
| ML | Python, scikit-learn, XGBoost, InterpretML (EBM), pandas, NumPy |
| Deployment | Netlify Functions, Docker-ready |

## Architecture

```
client/                          server/                       ml/
├── pages/Index.tsx              ├── routes/rater.ts           ├── dataset_generator.py
├── components/RaterForm         │   └── deterministic engine  ├── model_trainer.py
├── components/MLVisualization   ├── routes/ml.ts              │   ├── RandomForest
└── components/ui/  (shadcn)     │   └── spawns Python         │   ├── XGBoost
                                 ├── routes/quotes.ts          │   └── EBM
         shared/insurance.ts     ├── routes/upload.ts          └── requirements.txt
         └── Zod domain model ───┘
            Driver / Vehicle / Trailer / Coverage
```

`shared/insurance.ts` is the single source of truth for the domain — both the React form and the Express routes validate against the same Zod schemas.

## Getting started

### Prerequisites

- Node.js 18+
- Python 3.9+ (optional — only needed for the ML features)

### Install

```bash
git clone https://github.com/vasanthkumarpulkam/insurance-rater.git
cd insurance-rater
npm install
```

### Run

```bash
npm run dev          # client + server on http://localhost:8080
```

### Enable the ML pipeline (optional)

```bash
pip install -r ml/requirements.txt
python ml/dataset_generator.py     # generate synthetic training data
python ml/model_trainer.py         # train and persist the models
```

### Build

```bash
npm run build        # client + server bundles
npm run typecheck
npm test
```

## API reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/rater/quote` | Rate a submission and return premiums with factor breakdown |
| `POST` | `/api/rater/risk-matrix` | Compute the driver/vehicle risk matrix |
| `POST` | `/api/rater/validate-submission` | Validate a submission against the Zod schema |
| `POST` | `/api/rater/save-quote` | Persist a quote (auto-versioned per company) |
| `GET` | `/api/rater/quotes` | List saved quotes, newest first |
| `POST` | `/api/upload/csv` | Bulk-import submissions from CSV |
| `GET` | `/api/runtime` | Report whether ML features are available in this environment |
| `POST` | `/api/ml/generate-dataset` | Generate a synthetic training dataset |
| `POST` | `/api/ml/train-models` | Train all model families |
| `GET` | `/api/ml/model-performance` | Retrieve metrics for trained models |
| `POST` | `/api/ml/predict` | Predict risk for a submission |
| `GET` | `/api/ml/dataset-stats` | Dataset summary statistics |

### Example

```bash
curl -X POST http://localhost:8080/api/rater/quote \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Acme Freight",
    "drivers": [{"id":"d1","name":"J. Doe","age":34,"yearsCdl":8,
                 "violations":1,"accidents":0,"priorClaims":0}],
    "vehicles": [{"id":"v1","vehicleType":"Tractor","vehicleAge":3,
                  "gvw":80000,"radiusMiles":500}],
    "trailers": [{"id":"t1","trailerType":"Reefer","trailerAge":2,"refrigerated":true}]
  }'
```

## Project structure

```
insurance-rater/
├── client/            React SPA — pages, components, shadcn/ui library
├── server/            Express API — rating, ML orchestration, uploads, storage
├── shared/            Zod domain model shared by client and server
├── ml/                Python training pipeline and dataset generation
├── netlify/           Serverless function wrapper
└── scripts/           ML environment setup
```

## Roadmap

- [ ] Authentication on the `/api/ml/*` mutation endpoints
- [ ] Persist quotes to a database (currently in-memory)
- [ ] Restrict CORS to configured origins
- [ ] Expand test coverage beyond utility functions
- [ ] Model drift monitoring

## Security notes

The `/api/ml/install-deps` and `/api/ml/train-models` endpoints spawn Python subprocesses and are currently **unauthenticated**. Do not expose this server publicly without adding authentication to those routes.

## License

MIT — see [LICENSE](LICENSE).

## Author

**Vasanth Kumar Pulkam** — [GitHub](https://github.com/vasanthkumarpulkam)
