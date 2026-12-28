#!/bin/bash
exec env -u UV_NATIVE_TLS uv run -q --no-project --with opencv-contrib-python-headless --with numpy --with openexr --with pillow python "$@"
