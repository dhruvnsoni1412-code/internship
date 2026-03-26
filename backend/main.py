"""
Entry point for uvicorn.

The `app/` package shadows `app.py` during Python import resolution,
so we use importlib to load `app.py` explicitly and re-export `app`.
"""

import importlib.util, sys, os

# Load app.py by file path so the `app/` package doesn't shadow it
_spec = importlib.util.spec_from_file_location(
    "_app_module",
    os.path.join(os.path.dirname(__file__), "app.py"),
)
_module = importlib.util.module_from_spec(_spec)
sys.modules["_app_module"] = _module
_spec.loader.exec_module(_module)

# Re-export as `app` so uvicorn can find it via `main:app`
app = _module.app

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
