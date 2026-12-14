import io
import pytest
from fastapi import HTTPException, UploadFile
from starlette.datastructures import Headers

from services import media_service


def _make_upload(filename: str, content: bytes, content_type: str) -> UploadFile:
    return UploadFile(
        file=io.BytesIO(content),
        filename=filename,
        headers=Headers({"content-type": content_type}),
    )


def test_media_service_save_and_delete_image(temp_upload_dir):
    upload = _make_upload("foto.jpg", b"fake-jpeg-bytes", "image/jpeg")
    url = media_service.save_image(upload)

    assert url.startswith("/static/images/")
    assert url.endswith(".jpg")
    saved_files = list(temp_upload_dir.iterdir())
    assert len(saved_files) == 1

    assert media_service.delete_image(url) is True
    assert media_service.delete_image(url) is False


def test_media_service_rejects_invalid_mime_type(temp_upload_dir):
    upload = _make_upload("doc.pdf", b"%PDF-1.4", "application/pdf")

    with pytest.raises(HTTPException) as exc_info:
        media_service.save_image(upload)

    assert exc_info.value.status_code == 400


def test_media_service_rejects_oversized_file(temp_upload_dir):
    oversized = b"x" * (media_service.MAX_FILE_SIZE + 1)
    upload = _make_upload("grande.png", oversized, "image/png")

    with pytest.raises(HTTPException) as exc_info:
        media_service.save_image(upload)

    assert exc_info.value.status_code == 400


def test_gallery_endpoints_upload_list_and_delete(client, admin_headers, guest_headers):
    # Guest no puede subir
    guest_res = client.post(
        "/gallery/",
        headers=guest_headers,
        files={"file": ("piscina.png", io.BytesIO(b"png-bytes"), "image/png")},
        data={"title": "Piscina"},
    )
    assert guest_res.status_code == 403

    # Admin sube imagen a galeria
    upload_res = client.post(
        "/gallery/",
        headers=admin_headers,
        files={"file": ("piscina.png", io.BytesIO(b"png-bytes"), "image/png")},
        data={"title": "Piscina principal"},
    )
    assert upload_res.status_code == 201
    image_id = upload_res.json()["id"]
    assert upload_res.json()["title"] == "Piscina principal"

    # Listado publico de galeria
    list_res = client.get("/gallery/")
    assert list_res.status_code == 200
    assert len(list_res.json()) == 1

    # Subida multiple de assets
    multi_res = client.post(
        "/gallery/upload-multiple",
        headers=admin_headers,
        files=[
            ("files", ("a.jpg", io.BytesIO(b"jpg-a"), "image/jpeg")),
            ("files", ("b.webp", io.BytesIO(b"webp-b"), "image/webp")),
        ],
    )
    assert multi_res.status_code == 201
    assert len(multi_res.json()["urls"]) == 2

    # Eliminar imagen de galeria
    del_res = client.delete(f"/gallery/{image_id}", headers=admin_headers)
    assert del_res.status_code == 200
    assert client.get("/gallery/").json() == []
