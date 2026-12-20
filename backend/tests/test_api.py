import io
import json

from fastapi.testclient import TestClient
from PIL import Image

from app.main import app, get_classifier


class FakeClassifier:
    arch, version, classes = "fake", "test", ["Clean", "Cloudy", "Foam", "Polluted"]

    def predict(self, image):
        return {"Clean": 0.05, "Cloudy": 0.85, "Foam": 0.05, "Polluted": 0.05}


app.dependency_overrides[get_classifier] = lambda: FakeClassifier()
client = TestClient(app)
client.__enter__()  # jalankan event startup (buat tabel)
DEV = "device-1234abcd"


def jpeg_bytes():
    buf = io.BytesIO()
    Image.new("RGB", (64, 64), (120, 100, 60)).save(buf, "JPEG")
    return buf.getvalue()


def analyze(device=DEV, **form):
    data = {"device_id": device, "answers": json.dumps({"hujan": "ya"}), **form}
    return client.post("/api/analyze", data=data, files={"image": ("air.jpg", jpeg_bytes(), "image/jpeg")})


def test_analyze_and_history_flow():
    r = analyze(ph="7.2", tds="120")
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["visual"]["label"] == "Cloudy"
    assert body["overall"]["level"] == "perhatian"
    assert {p["name"] for p in body["parameters"]} == {"pH", "TDS"}

    hist = client.get("/api/history", params={"device_id": DEV}).json()
    assert hist[0]["id"] == body["id"]
    assert client.get(f"/api/checks/{body['id']}", params={"device_id": DEV}).json()["id"] == body["id"]
    img = client.get(f"/api/checks/{body['id']}/image", params={"device_id": DEV})
    assert img.status_code == 200 and img.headers["content-type"] == "image/jpeg"


def test_other_device_cannot_read_check():
    cid = analyze().json()["id"]
    assert client.get(f"/api/checks/{cid}", params={"device_id": "other-device-999"}).status_code == 404


def test_delete_check():
    cid = analyze().json()["id"]
    assert client.delete(f"/api/checks/{cid}", params={"device_id": DEV}).status_code == 204
    assert client.get(f"/api/checks/{cid}", params={"device_id": DEV}).status_code == 404


def test_rejects_non_image():
    r = client.post("/api/analyze", data={"device_id": DEV},
                    files={"image": ("x.jpg", b"not an image", "image/jpeg")})
    assert r.status_code == 400


def test_rejects_bad_device_and_bad_ph():
    assert analyze(device="!!").status_code == 400
    assert analyze(ph="20").status_code == 422
