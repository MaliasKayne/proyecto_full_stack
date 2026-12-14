def test_read_me_authenticated(client, guest_user, guest_headers):
    response = client.get("/users/me", headers=guest_headers)

    assert response.status_code == 200
    assert response.json()["email"] == guest_user.email


def test_read_me_unauthenticated_fails(client):
    response = client.get("/users/me")
    assert response.status_code == 401


def test_admin_only_allows_admin_and_blocks_guest(client, admin_headers, guest_headers):
    ok_res = client.get("/users/admin", headers=admin_headers)
    assert ok_res.status_code == 200

    forbidden_res = client.get("/users/admin", headers=guest_headers)
    assert forbidden_res.status_code == 403


def test_admin_can_list_create_update_and_delete_user(client, admin_headers):
    # Crear usuario
    create_res = client.post(
        "/users/",
        headers=admin_headers,
        json={
            "names": "Carlos",
            "surname": "Ruiz",
            "document_type": "CC",
            "document_number": "40000004",
            "email": "carlos@hotel.com",
            "role": "guest",
            "password": "User123!",
        },
    )
    assert create_res.status_code == 201
    user_id = create_res.json()["id"]

    # Listar usuarios
    list_res = client.get("/users/?page=1&limit=10", headers=admin_headers)
    assert list_res.status_code == 200
    assert any(u["id"] == user_id for u in list_res.json())

    # Obtener por ID
    get_res = client.get(f"/users/{user_id}", headers=admin_headers)
    assert get_res.status_code == 200
    assert get_res.json()["names"] == "Carlos"

    # Actualizar usuario
    update_res = client.put(
        "/users/",
        headers=admin_headers,
        json={"id": user_id, "names": "Carlos Andres"},
    )
    assert update_res.status_code == 200
    assert update_res.json()["names"] == "Carlos Andres"

    # Eliminar usuario
    delete_res = client.delete(f"/users/{user_id}", headers=admin_headers)
    assert delete_res.status_code == 200

    # Verificar 404 tras eliminar
    missing_res = client.get(f"/users/{user_id}", headers=admin_headers)
    assert missing_res.status_code == 404
