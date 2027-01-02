"""Rebuild all Cartagena layers including the bare tower and pose strips."""
from pathlib import Path
import sys

sys.path.insert(0,str(Path(__file__).resolve().parent))
sys.dont_write_bytecode=True
from ambient import render

render(['sail','bay','flag','gull'])
