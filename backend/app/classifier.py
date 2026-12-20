"""Memuat Model 1 (klasifikasi kondisi visual air) dan menjalankan prediksi.

Format file model (dibuat oleh notebook/model1_v2.ipynb):
    torch.save({"arch": "mobilenet_v2" | "efficientnet_b0", "classes": [...],
                "state_dict": ..., "img_size": 224, "mean": [...], "std": [...]}, path)
"""
from __future__ import annotations

import io
import threading
from pathlib import Path

from PIL import Image, ImageOps


class ModelNotAvailable(RuntimeError):
    pass


class WaterClassifier:
    def __init__(self, path: Path):
        import torch
        from torchvision import models, transforms

        if not Path(path).exists():
            raise ModelNotAvailable(f"File model tidak ditemukan: {path}")
        ckpt = torch.load(path, map_location="cpu", weights_only=False)
        self.classes: list[str] = list(ckpt["classes"])
        arch = ckpt["arch"]
        net = getattr(models, arch)(weights=None)
        n = len(self.classes)
        if arch.startswith(("mobilenet", "efficientnet")):
            net.classifier[-1] = torch.nn.Linear(net.classifier[-1].in_features, n)
        else:
            raise ModelNotAvailable(f"Arsitektur tidak didukung: {arch}")
        net.load_state_dict(ckpt["state_dict"])
        net.eval()
        self.net, self.torch = net, torch
        size = ckpt.get("img_size", 224)
        self.tf = transforms.Compose([
            transforms.Resize((size, size)), transforms.ToTensor(),
            transforms.Normalize(ckpt.get("mean", [0.485, 0.456, 0.406]), ckpt.get("std", [0.229, 0.224, 0.225])),
        ])
        self.arch, self.version = arch, ckpt.get("version", "v2")
        self._lock = threading.Lock()

    def predict(self, image: Image.Image) -> dict[str, float]:
        x = self.tf(image.convert("RGB")).unsqueeze(0)
        with self._lock, self.torch.no_grad():
            probs = self.torch.softmax(self.net(x), dim=1)[0].tolist()
        return dict(zip(self.classes, probs))


def load_image(data: bytes) -> Image.Image:
    """Buka gambar dan terapkan orientasi EXIF (foto HP sering tersimpan miring)."""
    img = Image.open(io.BytesIO(data))
    img.load()
    return ImageOps.exif_transpose(img).convert("RGB")
