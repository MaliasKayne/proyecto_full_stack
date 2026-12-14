def test_list_rooms_public_with_filters_and_limit(client, sample_room, admin_headers):
    # Crear una segunda habitacion ocupada
    client.post(
        "/rooms/",
        headers=admin_headers,
        json={
            "room_number": "102",
            "type": "Doble",
            "description": "Habitacion doble",
            "price_per_night": 120000,
            "capacity": 2,
            "amenities": ["WiFi"],
            "status": "ocupada",
            "images": [],
        },
    )

    all_res = client.get("/rooms/?skip=0&limit=10")
    assert all_res.status_code == 200
    assert len(all_res.json()) == 2

    only_available = client.get("/rooms/?status_filter=disponible")
    assert only_available.status_code == 200
    assert len(only_available.json()) == 1
    assert only_available.json()[0]["room_number"] == sample_room.room_number

    only_doble = client.get("/rooms/?type_filter=Doble")
    assert only_doble.status_code == 200
    assert len(only_doble.json()) == 1
    assert only_doble.json()[0]["room_number"] == "102"


def test_get_room_by_id_and_404(client, sample_room):
    res = client.get(f"/rooms/{sample_room.id}")
    assert res.status_code == 200
    assert res.json()["room_number"] == "101"

    missing = client.get("/rooms/99999")
    assert missing.status_code == 404


def test_create_room_requires_admin_and_rejects_duplicate_number(
    client, sample_room, admin_headers, guest_headers
):
    payload = {
        "room_number": "201",
        "type": "Familiar",
        "description": "Amplia habitacion familiar",
        "price_per_night": 300000,
        "capacity": 4,
        "amenities": ["WiFi", "TV"],
        "status": "disponible",
        "images": [],
    }

    # Guest no puede crear
    guest_res = client.post("/rooms/", headers=guest_headers, json=payload)
    assert guest_res.status_code == 403

    # Admin si puede crear
    admin_res = client.post("/rooms/", headers=admin_headers, json=payload)
    assert admin_res.status_code == 201
    assert admin_res.json()["room_number"] == "201"

    # Numero duplicado falla
    dup_res = client.post("/rooms/", headers=admin_headers, json=payload)
    assert dup_res.status_code == 400


def test_update_and_delete_room(client, sample_room, admin_headers):
    update_res = client.put(
        f"/rooms/{sample_room.id}",
        headers=admin_headers,
        json={"price_per_night": 280000, "status": "ocupada"},
    )
    assert update_res.status_code == 200
    assert float(update_res.json()["price_per_night"]) == 280000.0
    assert update_res.json()["status"] == "ocupada"

    delete_res = client.delete(f"/rooms/{sample_room.id}", headers=admin_headers)
    assert delete_res.status_code == 200

    after_delete = client.get(f"/rooms/{sample_room.id}")
    assert after_delete.status_code == 404
