from fastapi import HTTPException, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


def error_body(
    error: str,
    *,
    fields: dict[str, str] | None = None,
    code: str | None = None,
) -> dict:
    body: dict = {"error": error}
    if fields:
        body["fields"] = fields
    if code:
        body["code"] = code
    return body


def raise_api_error(
    status_code: int,
    error: str,
    *,
    fields: dict[str, str] | None = None,
    code: str | None = None,
) -> None:
    raise HTTPException(
        status_code=status_code,
        detail=error_body(error, fields=fields, code=code),
    )


def _normalize_detail(detail: object) -> dict:
    if isinstance(detail, dict) and "error" in detail:
        body: dict = {"error": str(detail["error"])}
        if isinstance(detail.get("fields"), dict):
            body["fields"] = {str(k): str(v) for k, v in detail["fields"].items()}
        if detail.get("code"):
            body["code"] = str(detail["code"])
        return body

    if isinstance(detail, dict) and "fields" in detail:
        return error_body(
            str(detail.get("error") or "Request failed"),
            fields={str(k): str(v) for k, v in detail["fields"].items()},
            code=str(detail["code"]) if detail.get("code") else None,
        )

    if isinstance(detail, str):
        return error_body(detail)

    return error_body("Request failed")


async def http_exception_handler(_: Request, exc: HTTPException) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content=_normalize_detail(exc.detail))


async def validation_exception_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
    fields: dict[str, str] = {}
    for err in exc.errors():
        loc = err.get("loc", ())
        key = ".".join(str(part) for part in loc if part != "body")
        if key and key not in fields:
            fields[key] = str(err.get("msg") or "Invalid value")

    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content=error_body(
            "Validation failed.",
            fields=fields or None,
            code="VALIDATION_ERROR",
        ),
    )
