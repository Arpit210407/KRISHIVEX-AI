import sys
import json
import os

import torch
from torchvision import models, transforms
from PIL import Image


PROJECT_ROOT = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..")
)

MODEL_PATH = os.path.join(
    PROJECT_ROOT,
    "ml",
    "models",
    "disease",
    "plant_disease_resnet18.pth",
)

CLASS_NAMES_PATH = os.path.join(
    PROJECT_ROOT,
    "ml",
    "models",
    "disease",
    "class_names.json",
)


DEVICE = torch.device("cpu")


IMAGE_TRANSFORM = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225],
    ),
])


def load_class_names():
    if not os.path.exists(CLASS_NAMES_PATH):
        raise FileNotFoundError(
            f"class_names.json not found: {CLASS_NAMES_PATH}"
        )

    with open(CLASS_NAMES_PATH, "r", encoding="utf-8") as file:
        data = json.load(file)

    if isinstance(data, list):
        return data

    if isinstance(data, dict):
        if "classes" in data:
            return data["classes"]

        # Handles {"0": "Apple___Apple_scab", ...}
        try:
            return [
                data[str(i)]
                for i in range(len(data))
            ]
        except Exception:
            pass

    raise ValueError(
        "Unsupported class_names.json format."
    )


def load_model(num_classes):
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            f"Disease model not found: {MODEL_PATH}"
        )

    model = models.resnet18(weights=None)

    model.fc = torch.nn.Linear(
        model.fc.in_features,
        num_classes,
    )

    checkpoint = torch.load(
        MODEL_PATH,
        map_location=DEVICE,
    )

    # Support different training-script checkpoint formats.
    if isinstance(checkpoint, dict):
        if "model_state_dict" in checkpoint:
            state_dict = checkpoint["model_state_dict"]
        elif "state_dict" in checkpoint:
            state_dict = checkpoint["state_dict"]
        else:
            state_dict = checkpoint
    else:
        state_dict = checkpoint

    # Remove DataParallel prefix if present.
    cleaned_state_dict = {}

    for key, value in state_dict.items():
        if key.startswith("module."):
            key = key[7:]

        cleaned_state_dict[key] = value

    model.load_state_dict(
        cleaned_state_dict,
        strict=True,
    )

    model.to(DEVICE)
    model.eval()

    return model


def predict(image_path):
    if not os.path.exists(image_path):
        raise FileNotFoundError(
            f"Image not found: {image_path}"
        )

    class_names = load_class_names()
    model = load_model(len(class_names))

    image = Image.open(image_path).convert("RGB")

    tensor = IMAGE_TRANSFORM(image)
    tensor = tensor.unsqueeze(0)
    tensor = tensor.to(DEVICE)

    with torch.no_grad():
        outputs = model(tensor)

        probabilities = torch.softmax(
            outputs,
            dim=1,
        )

        confidence, predicted_index = torch.max(
            probabilities,
            dim=1,
        )

    index = int(predicted_index.item())
    confidence_value = float(
        confidence.item() * 100
    )

    disease_class = class_names[index]

    # Top 3 predictions.
    top_count = min(3, len(class_names))

    top_probabilities, top_indices = torch.topk(
        probabilities[0],
        top_count,
    )

    top_predictions = []

    for probability, class_index in zip(
        top_probabilities,
        top_indices,
    ):
        idx = int(class_index.item())

        top_predictions.append({
            "class": class_names[idx],
            "confidence": round(
                float(probability.item() * 100),
                2,
            ),
        })

    return {
        "class": disease_class,
        "confidence": round(
            confidence_value,
            2,
        ),
        "topPredictions": top_predictions,
        "model": "resnet18",
        "device": "cpu",
    }


def main():
    try:
        if len(sys.argv) < 2:
            raise ValueError(
                "Image path is required."
            )

        image_path = sys.argv[1]

        result = predict(image_path)

        print(
            json.dumps(
                {
                    "success": True,
                    "result": result,
                },
                ensure_ascii=False,
            )
        )

    except Exception as error:
        print(
            json.dumps(
                {
                    "success": False,
                    "error": str(error),
                },
                ensure_ascii=False,
            )
        )

        sys.exit(1)


if __name__ == "__main__":
    main()