from uuid import uuid4
from fastapi import FastAPI,Request
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException
from fastapi.responses import JSONResponse


def response(request: Request,status: int,message: str,details: list,headers: dict|None=None) -> JSONResponse:
    request_id=getattr(request.state,"request_id",str(uuid4()))
    return JSONResponse(status_code=status,content={"code":f"HTTP_{status}","message":message,"details":details,"request_id":request_id},headers={**(headers or {}),"X-Request-ID":request_id})


def install_errors(app: FastAPI) -> None:
    @app.exception_handler(HTTPException)
    async def http_error(request: Request,exc: HTTPException) -> JSONResponse:
        return response(request,exc.status_code,str(exc.detail),[],exc.headers)

    @app.exception_handler(RequestValidationError)
    async def validation_error(request: Request,exc: RequestValidationError) -> JSONResponse:
        details=[{"loc":list(e["loc"]),"msg":e["msg"]} for e in exc.errors()]
        return response(request,422,"Проверьте введённые значения",details)

    @app.exception_handler(Exception)
    async def internal_error(request: Request,exc: Exception) -> JSONResponse:
        return response(request,500,"Внутренняя ошибка сервера",[])
