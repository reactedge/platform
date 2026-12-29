# ReactEdge Intent Engine

## Run with Docker Compose

From the repository root:

```bash
OPENAI_API_KEY=... docker compose -f services/intent-engine/compose.yaml up --build
```

The API listens on `http://localhost:8000`. Without an OpenAI key, quote recommendations use the local text-match fallback. For a deployed widget, set `INTENT_API_BASE_URL` in the environment configuration to the externally reachable service URL.

Run the focused quote API test in Docker:

```bash
docker compose -f services/intent-engine/compose.yaml run --rm --entrypoint pytest intent-engine -q tests/unit/test_quote_recommendations.py
```

Quote sends `POST /v1/intent/recommend` with `intentText`, an empty `filters` object, and candidate products. The response contains ordered `suggestions` with product SKUs.

API documentation is available at `http://localhost:8000/docs`.

## Run Intent Service API
```bash
curl -X GET http://127.0.0.1:8000/api/health
curl -X POST http://127.0.0.1:8000/api/intent/interpret   -H "Content-Type: application/json"   -d '{"intent":"light jacket for cold runs"}'
```

## Launch Python docker service
Local environment in dev mode
```bash
cd intent-engine
docker build \
  -t intent-service \
  -f docker/Dockerfile \
  .
docker run -p 8000:8000 -v $(pwd):/app intent-service

docker run \
  --network observability \
  -p 8000:8000 \
  -v $(pwd):/app \
  intent-service
docker run -d \
  --network observability \
  --name jaeger \
  -e COLLECTOR_OTLP_ENABLED=true \
  -p 16686:16686 \
  -p 4317:4317 \
  -p 4318:4318 \
  jaegertracing/all-in-one:latest
docker network create observability
```
## Access the Jaeger service
```bash
http://localhost:16686
```

```bash
docker build -f docker/Dockerfile -t intent-service .
docker run -p 8000:8000 -v $(pwd):/app intent-service
```

## Test sentences
Light jacket for running in cold mornings
Something warm but not too heavy for outside
Lightweight jacket for hiking in cold windy weather
Waterproof jacket for hiking in heavy rain but still breathable
Warm insulated jacket for winter hiking but not too bulky
Something light and breathable for hot summer runs

```bash
docker run -it -v $(pwd):/app -w /app intent-service bash -c "pytest -s"
```

```bash
docker run -it \
-v $(pwd):/app -w /app intent-service bash -c "pytest tests/test_interpret.py::test_explicit_product_type -s"
```

## Empty Cache
```bash
sudo rm .cache/*
```

```bash
curl -X POST http://localhost:8000/v1/intent/interpret \
  -H "Content-Type: application/json" \
  -d '{
    "intent": {
      "text": "Warm insulated jacket for winter hiking but not too bulky",
      "signals": {}
    },
    "attributes": [
      {
        "code": "climate",
        "options": [
          { "label": "Cold", "value": "202" },
          { "label": "Wintry", "value": "210" },
          { "label": "Windy", "value": "209" }
        ]
      },
      {
        "code": "style_general",
        "options": [
          { "label": "Jacket", "value": "117" },
          { "label": "Insulated", "value": "116" },
          { "label": "Lightweight", "value": "119" }
        ]
      },
      {
        "code": "material",
        "options": [
          { "label": "Fleece", "value": "144" },
          { "label": "HeatTec", "value": "151" }
        ]
      }
    ]
  }'
```

```bash
curl -X POST http://localhost:8000/v1/intent/interpret \
    -H "Content-Type: application/json" \
    -d '{
        "intent": {
            "text": "Waterproof jacket for rainy and windy conditions",
            "signals": {}
        },
        "attributes": [
            {
                "code": "climate",
                "options": [
                    { "label": "Cold", "value": "202" },
                    { "label": "Wintry", "value": "210" },
                    { "label": "Windy", "value": "209" },
                    { "label": "Rainy", "value": "211" }
                ]
            },
            {
            "code": "style_general",
                "options": [
                    { "label": "Jacket", "value": "117" },
                    { "label": "Insulated", "value": "116" }
            ]
        }
    ]
}'
```

```bash
curl -X POST http://localhost:8000/v1/intent/interpret \
  -H "Content-Type: application/json" \
  -d '{
    "intent": {
      "text": "I need a lightweight jacket for running in cold weather",
      "signals": {}
    },
    "attributes": [
      {
        "code": "climate",
        "options": [
          { "label": "Cold", "value": "202" },
          { "label": "Wintry", "value": "210" },
          { "label": "Windy", "value": "209" },
          { "label": "Rainy", "value": "211" }
        ]
      },
      {
        "code": "style_general",
        "options": [
          { "label": "Jacket", "value": "117" },
          { "label": "Insulated", "value": "116" }
        ]
      },
      {
        "code": "weight",
        "options": [
          { "label": "Lightweight", "value": "119" },
          { "label": "Midweight", "value": "120" },
          { "label": "Heavyweight", "value": "121" }
        ]
      },
      {
        "code": "material",
        "options": [
          { "label": "Fleece", "value": "144" },
          { "label": "Synthetic", "value": "150" },
          { "label": "Down", "value": "151" }
        ]
      }
    ]
  }'
```

```bash
curl -X POST http://localhost:8000/v1/intent/interpret \
  -H "Content-Type: application/json" \
  -d '{
    "intent": {
      "text": "I need a jacket for hiking on Mars",
      "signals": {}
    },
    "attributes": [
      {
        "code": "climate",
        "options": [
          { "label": "Cold", "value": "202" },
          { "label": "Wintry", "value": "210" },
          { "label": "Windy", "value": "209" },
          { "label": "Rainy", "value": "211" }
        ]
      },
      {
        "code": "style_general",
        "options": [
          { "label": "Jacket", "value": "117" },
          { "label": "Insulated", "value": "116" }
        ]
      },
      {
        "code": "weight",
        "options": [
          { "label": "Lightweight", "value": "119" },
          { "label": "Midweight", "value": "120" },
          { "label": "Heavyweight", "value": "121" }
        ]
      },
      {
        "code": "material",
        "options": [
          { "label": "Fleece", "value": "144" },
          { "label": "Synthetic", "value": "150" },
          { "label": "Down", "value": "151" },
          { "label": "EverCool™", "value": "401" },
          { "label": "CoolTech™", "value": "402" }
        ]
      }
    ]
  }'
```

### Recommendations
```bash
curl -X POST "http://localhost:8000/v1/intent/suggest" \
    -H "Content-Type: application/json" \
    -H "X-Store: en" \
    -H "X-Correlation-Id: 95cbd364-883c-4868-ad7a-dc8778f599cd" \
    -d '{
            "intent": {
                "signals": {
                "climate": {
                    "Cold": 1.0,
                    "Wintry": 1.0
                }
          }
        },
        "products": [
            {
                "sku": "MJ11",
                "title": "Typhon Performance Fleece-lined Jacket",
                "shortDescription": "Ironmen and couch warriors both reach for the Typhon Performance Fleece-lined Jacket.",
                "attributes": {
                    "climate": ["All-Weather", "Spring", "Windy"]
                }
            },
            {
                "sku": "MJ08",
                "title": "Lando Gym Jacket",
                "shortDescription": "The Lando Gym Jacket offers strategic ventilation at perspiration-prone areas, while moisture-wicking technology helps you stay dry.",
                "attributes": {
                    "climate": ["Cool", "Windy", "Mild"]
                }
            },
            {
                "sku": "MJ04",
                "title": "Kenobi Trail Jacket",
                "shortDescription": "Kenobi Trail Jacket – Aside from sealed seams to keep moisture out and body heat in, the Kenobi Trail Vest is all about media convenience.",
                "attributes": {
                    "climate": ["Cold", "Cool", "Spring", "Windy", "Wintry"]
                }
        }
    ]
}'
```

```bash
curl -X POST "http://localhost:8000/v1/intent/suggest" \
    -H "Content-Type: application/json" \
    -H "X-Store: en" \
    -d '{
        "intent": {
        "signals": {
        "climate": {
        "Cold": 1.0,
        "Wintry": 1.0,
        "Windy": 0.5
    }
    }
    },
    "products": [
        {
            "sku": "MJ11",
            "title": "Typhon Performance Jacket",
            "shortDescription": "Lightweight protection for changing weather.",
            "attributes": {
            "climate": ["All-Weather", "Spring", "Windy"]
        }
        },
        {
            "sku": "MJ08",
            "title": "Lando Gym Jacket",
            "shortDescription": "Breathable and flexible for training.",
            "attributes": {
            "climate": ["Cool", "Windy", "Mild"]
        }
        },
        {
            "sku": "MJ04",
            "title": "Kenobi Trail Jacket",
            "shortDescription": "Built for cold and harsh conditions.",
            "attributes": {
            "climate": ["Cold", "Cool", "Windy", "Wintry"]
        }
        },
        {
            "sku": "MJ07",
            "title": "Hoth Expedition Parka",
            "shortDescription": "Extreme protection for freezing climates.",
            "attributes": {
            "climate": ["Cold", "Wintry"]
        }
        }
    ]
}'
```

## Écoute active

`POST /v1/ecoute/evaluate` evaluates one French story and learner response together.
Set `OPENAI_API_KEY` on the server and set `FRONTEND_URL` to a comma-separated
list of allowed browser origins, including the port (for example
`http://localhost:5173`). Start with `docker compose up --build` and set
`integrations.intentApi.baseUrl` to `http://localhost:8000` for local development.
The existing `OPENAI_MODEL` and `OPENAI_PERFORMANCE` settings apply. The model
must support JSON mode. The service sends the story and answer to the provider.
Avoid entering personal information. Apply request limits at the gateway before
exposing this paid endpoint publicly.

```json
{
  "level": "advanced",
  "story": "Luc prépare son exposé.\nPersonne ne l’écoute.\nIl se tait.",
  "answer": "Que ressens-tu quand les autres discutent ?"
}
```

Use `beginner` for the text of the chosen difficulty, `intermediate` for a free
description or `advanced` for an exploratory response without advice. A story
must have 3–5 nonempty lines and at most 1200 characters. Answers are limited
to 600 characters. A successful response includes `painPoints` (1–3 French
strings), `feedback` (French text) and `accepted` (boolean). Invalid input returns
422, a missing API key returns 503 and provider or output errors return 502.
Run `python -m pytest -q tests/integration/test_ecoute.py` for offline checks.
