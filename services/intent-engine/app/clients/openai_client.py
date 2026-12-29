import json

from openai import OpenAI

from app.config import settings


def call_model(prompt: dict, intent: str, *, timeout: float | None = None) -> dict:
    instructions = "\n".join(prompt["instructions"])

    client = OpenAI(api_key=settings.openai_api_key)
    if timeout is not None:
        client = client.with_options(timeout=timeout, max_retries=0)
    response = client.chat.completions.create(
        model=settings.openai_model,
        temperature=settings.openai_performance,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": instructions},
            {"role": "user", "content": intent},
        ],
    )

    content = response.choices[0].message.content

    try:
        return json.loads(content)
    except (json.JSONDecodeError, TypeError):
        return {}
