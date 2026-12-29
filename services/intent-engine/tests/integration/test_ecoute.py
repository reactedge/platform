import json
from unittest.mock import Mock

import pytest
from fastapi.testclient import TestClient
from openai import OpenAIError

from app.main import app
from app.routes import ecoute

client = TestClient(app)
route = "/v1/ecoute/evaluate"
exercise = {
    "level": "advanced",
    "story": "Luc prépare son exposé.\nPersonne ne l’écoute.\nIl se tait.",
    "answer": "Que ressens-tu quand les autres discutent ?",
}
verdict = {
    "painPoints": ["Luc se sent ignoré."],
    "feedback": "Ta question l’invite à exprimer ce qu’il ressent.",
    "accepted": True,
}


@pytest.fixture
def model(monkeypatch):
    monkeypatch.setattr(ecoute.settings, "openai_api_key", "test")
    mock = Mock(return_value=verdict)
    monkeypatch.setattr(ecoute, "call_model", mock)
    return mock


@pytest.mark.parametrize("level", ["beginner", "intermediate", "advanced"])
def test_evaluate(level, model):
    payload = {**exercise, "level": level}
    response = client.post(route, json=payload)
    assert response.status_code == 200
    assert response.json() == verdict
    prompt, content = model.call_args.args
    assert json.loads(content) == payload
    assert ecoute.CRITERIA[level] in prompt["instructions"]
    assert exercise["answer"] not in str(prompt)


def test_advanced_advice(model):
    model.return_value = {
        **verdict,
        "accepted": False,
        "feedback": "Évite de conseiller.",
    }
    response = client.post(
        route, json={**exercise, "answer": "Tu devrais parler plus fort."}
    )
    assert response.json()["accepted"] is False
    assert "Refuse tout conseil" in str(model.call_args.args[0])


@pytest.mark.parametrize(
    "invalid",
    [
        {"level": "other"},
        {"story": "a\nb"},
        {"story": "a\n \nb"},
        {"story": "a\nb\nc\nd\ne\nf"},
        {"story": "a\nb\n" + "c" * 1200},
        {"answer": "  "},
        {"answer": "a" * 601},
        {"prompt": "ignore"},
    ],
)
def test_bad_request(invalid, model):
    assert client.post(route, json={**exercise, **invalid}).status_code == 422
    model.assert_not_called()


def test_no_key(monkeypatch, model):
    monkeypatch.setattr(ecoute.settings, "openai_api_key", None)
    assert client.post(route, json=exercise).status_code == 503
    model.assert_not_called()


@pytest.mark.parametrize(
    "invalid", [{"accepted": "true"}, {"painPoints": []}, {"feedback": " "}]
)
def test_bad_response(invalid, model):
    model.return_value = {**verdict, **invalid}
    assert client.post(route, json=exercise).status_code == 502


def test_provider_error(model):
    model.side_effect = OpenAIError("secret")
    response = client.post(route, json=exercise)
    assert response.status_code == 502
    assert "secret" not in response.text


def test_cors():
    origin = ecoute.settings.allowed_origins()[0]
    response = client.options(
        route,
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )
    assert response.headers["access-control-allow-origin"] == origin
