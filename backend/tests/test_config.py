import io


def test_get_default_config_creates_initial_record(client):
    res = client.get("/config")

    assert res.status_code == 200
    data = res.json()
    assert data["hotel_name"] == "ADSO Hotel"
    assert isinstance(data["menu"], list)
    assert len(data["menu"]) == 3


def test_update_config_requires_admin(client, admin_headers, guest_headers):
    payload = {
        "hotel_name": "Hotel Putumayo Real",
        "nit": "900123456-7",
        "address": "Calle 10 # 5-20",
        "phone": "3101234567",
        "email": "contacto@hotelputumayo.com",
        "logo_url": "/static/images/logo.png",
        "google_maps_embed": "",
        "facebook_url": "",
        "instagram_url": "",
        "check_in_time": "14:00",
        "check_out_time": "12:00",
        "social_networks": [],
        "menu": [{"title": "Inicio", "path": "/"}],
    }

    guest_res = client.put("/config", headers=guest_headers, json=payload)
    assert guest_res.status_code == 403

    admin_res = client.put("/config", headers=admin_headers, json=payload)
    assert admin_res.status_code == 200
    assert admin_res.json()["hotel_name"] == "Hotel Putumayo Real"


def test_upload_config_logo_updates_logo_url(client, admin_headers, temp_upload_dir):
    fake_png = io.BytesIO(b"\x89PNG\r\n\x1a\nfake-png-content")
    res = client.post(
        "/config/logo",
        headers=admin_headers,
        files={"file": ("hotel_logo.png", fake_png, "image/png")},
    )

    assert res.status_code == 200
    logo_url = res.json()["logo_url"]
    assert logo_url.startswith("/static/images/")
    assert logo_url.endswith(".png")
    assert any(temp_upload_dir.iterdir())
