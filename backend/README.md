# AI 法务系统 - 后端（FastAPI + Camel AI + MiroFish 适配）

本目录为配套后端服务，提供前端原型所需的企业级接口（案件/文档/尽调/看板/通知/AI 推理等）。

## 运行

1) 创建虚拟环境并安装依赖（Windows PowerShell 示例）：

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

2) 启动：

```powershell
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

3) 打开接口文档：

- Swagger UI：`http://localhost:8000/docs`
- OpenAPI JSON：`http://localhost:8000/openapi.json`

## 配置（可选）

后端支持可选的 Camel AI / 外部舆情引擎接入；未安装或未配置时会自动降级为可重复的 mock 结果，保证前端可联调。

你可以通过环境变量配置：

- `CORS_ALLOW_ORIGINS`: 允许的前端源（逗号分隔），默认包含 `http://localhost:5173`

