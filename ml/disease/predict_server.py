import json
import os
import tempfile
from pathlib import Path

import torch
from PIL import Image
from torchvision import models, transforms

from flask import Flask, jsonify, request


# ============================================================
# PROJECT PATHS
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parents[2]

DISEASE_MODEL_DIR = (
    PROJECT_ROOT
    / "ml"
    / "models"
    / "disease"
)

BEST_MODEL_PATH = (
    DISEASE_MODEL_DIR
    / "plant_disease_resnet18_best.pth"
)

NORMAL_MODEL_PATH = (
    DISEASE_MODEL_DIR
    / "plant_disease_resnet18.pth"
)

CLASS_NAMES_PATH = (
    DISEASE_MODEL_DIR
    / "class_names.json"
)


# ============================================================
# SELECT TRAINED MODEL
# ============================================================

if BEST_MODEL_PATH.exists():
    MODEL_PATH = BEST_MODEL_PATH
elif NORMAL_MODEL_PATH.exists():
    MODEL_PATH = NORMAL_MODEL_PATH
else:
    MODEL_PATH = BEST_MODEL_PATH


# ============================================================
# CONFIGURATION
# ============================================================

HOST = "127.0.0.1"
PORT = 9000

DEVICE = torch.device("cpu")

IMAGE_SIZE = 224

ALLOWED_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
}


# ============================================================
# FLASK
# ============================================================

app = Flask(__name__)


# ============================================================
# CORS
# ============================================================

@app.after_request
def add_cors_headers(response):

    origin = request.headers.get("Origin")

    allowed_origins = {
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    }

    if origin in allowed_origins:
        response.headers[
            "Access-Control-Allow-Origin"
        ] = origin

    response.headers[
        "Access-Control-Allow-Headers"
    ] = "Content-Type, Authorization"

    response.headers[
        "Access-Control-Allow-Methods"
    ] = "GET, POST, OPTIONS"

    return response


# ============================================================
# GLOBAL MODEL
# ============================================================

model = None
class_names = None


# ============================================================
# IMAGE TRANSFORMATION
# ============================================================

transform = transforms.Compose([
    transforms.Resize(
        (IMAGE_SIZE, IMAGE_SIZE)
    ),

    transforms.ToTensor(),

    transforms.Normalize(
        mean=[
            0.485,
            0.456,
            0.406,
        ],
        std=[
            0.229,
            0.224,
            0.225,
        ],
    ),
])


# ============================================================
# LOAD CLASS NAMES
# ============================================================

def load_class_names():

    global class_names

    if not CLASS_NAMES_PATH.exists():

        raise FileNotFoundError(
            f"Class names file not found: "
            f"{CLASS_NAMES_PATH}"
        )

    with open(
        CLASS_NAMES_PATH,
        "r",
        encoding="utf-8",
    ) as file:

        data = json.load(file)

    if isinstance(data, list):

        class_names = data

    elif isinstance(data, dict):

        try:

            class_names = [
                data[str(i)]
                for i in range(len(data))
            ]

        except KeyError:

            class_names = list(
                data.values()
            )

    else:

        raise ValueError(
            "Unsupported class_names.json format."
        )

    if not class_names:

        raise ValueError(
            "No disease classes found."
        )

    return class_names


# ============================================================
# LOAD RESNET18 MODEL
# ============================================================

def load_model():

    global model

    if model is not None:
        return model

    if not MODEL_PATH.exists():

        raise FileNotFoundError(
            f"Disease model not found: "
            f"{MODEL_PATH}"
        )

    if class_names is None:
        load_class_names()

    number_of_classes = len(
        class_names
    )

    print()
    print(
        f"Loading ResNet18 with "
        f"{number_of_classes} classes..."
    )

    print(
        f"Model path: {MODEL_PATH}"
    )

    model = models.resnet18(
        weights=None
    )

    model.fc = torch.nn.Linear(
        model.fc.in_features,
        number_of_classes,
    )

    checkpoint = torch.load(
        MODEL_PATH,
        map_location=DEVICE,
        weights_only=False,
    )

    # --------------------------------------------------------
    # SUPPORT DIFFERENT CHECKPOINT FORMATS
    # --------------------------------------------------------

    if isinstance(
        checkpoint,
        dict,
    ):

        if "model_state_dict" in checkpoint:

            state_dict = checkpoint[
                "model_state_dict"
            ]

        elif "state_dict" in checkpoint:

            state_dict = checkpoint[
                "state_dict"
            ]

        elif "model" in checkpoint:

            state_dict = checkpoint[
                "model"
            ]

        else:

            state_dict = checkpoint

    else:

        state_dict = checkpoint

    # --------------------------------------------------------
    # REMOVE DATA PARALLEL PREFIX
    # --------------------------------------------------------

    cleaned_state_dict = {}

    for key, value in state_dict.items():

        if key.startswith("module."):

            key = key[
                len("module.") :
            ]

        cleaned_state_dict[key] = value

    # --------------------------------------------------------
    # LOAD TRAINED WEIGHTS
    # --------------------------------------------------------

    model.load_state_dict(
        cleaned_state_dict,
        strict=True,
    )

    model.to(
        DEVICE
    )

    model.eval()

    print(
        "Disease ResNet18 model loaded successfully."
    )

    print(
        f"Classes loaded: {number_of_classes}"
    )

    return model


# ============================================================
# REAL ML PREDICTION
# ============================================================

def predict_image(image_path):

    global model

    if model is None:
        load_model()

    if not os.path.exists(
        image_path
    ):

        raise FileNotFoundError(
            f"Image not found: "
            f"{image_path}"
        )

    # --------------------------------------------------------
    # OPEN IMAGE
    # --------------------------------------------------------

    image = Image.open(
        image_path
    ).convert("RGB")

    # --------------------------------------------------------
    # PREPROCESS
    # --------------------------------------------------------

    tensor = transform(
        image
    )

    tensor = tensor.unsqueeze(
        0
    )

    tensor = tensor.to(
        DEVICE
    )

    # --------------------------------------------------------
    # NEURAL NETWORK INFERENCE
    # --------------------------------------------------------

    with torch.no_grad():

        outputs = model(
            tensor
        )

        probabilities = torch.softmax(
            outputs,
            dim=1,
        )

        confidence, predicted_index = torch.max(
            probabilities,
            dim=1,
        )

    # --------------------------------------------------------
    # PREDICTED CLASS
    # --------------------------------------------------------

    index = int(
        predicted_index.item()
    )

    confidence_value = float(
        confidence.item()
    )

    predicted_class = class_names[
        index
    ]

    # --------------------------------------------------------
    # TOP 5
    # --------------------------------------------------------

    top_count = min(
        5,
        len(class_names),
    )

    top_probabilities, top_indices = (
        torch.topk(
            probabilities[0],
            top_count,
        )
    )

    top_predictions = []

    for probability, idx in zip(
        top_probabilities,
        top_indices,
    ):

        class_index = int(
            idx.item()
        )

        top_predictions.append({

            "className":
                class_names[class_index],

            "confidence":
                round(
                    float(
                        probability.item()
                    ) * 100,
                    2,
                ),

            "classIndex":
                class_index,
        })

    return {

        "className":
            predicted_class,

        "confidence":
            round(
                confidence_value * 100,
                2,
            ),

        "confidenceDecimal":
            round(
                confidence_value,
                6,
            ),

        "classIndex":
            index,

        "topPredictions":
            top_predictions,

        "model":
            "ResNet18",

        "modelPath":
            str(MODEL_PATH),
    }


# ============================================================
# HEALTH
# ============================================================

@app.route(
    "/health",
    methods=["GET", "OPTIONS"],
)
def health():

    if request.method == "OPTIONS":
        return "", 204

    return jsonify({

        "success":
            True,

        "message":
            "Disease ML service is healthy.",

        "data": {

            "modelLoaded":
                model is not None,

            "modelExists":
                MODEL_PATH.exists(),

            "modelPath":
                str(MODEL_PATH),

            "classNamesLoaded":
                class_names is not None,

            "classCount":
                len(class_names)
                if class_names
                else 0,

            "device":
                str(DEVICE),
        },
    })


# ============================================================
# CORS PREFLIGHT
# ============================================================

@app.route(
    "/predict",
    methods=["OPTIONS"],
)
def predict_options():

    return jsonify({
        "success": True
    }), 200


# ============================================================
# REAL IMAGE UPLOAD + ML PREDICTION
# ============================================================

@app.route(
    "/predict",
    methods=["POST"],
)
def predict():

    temporary_file = None

    try:

        # ----------------------------------------------------
        # CHECK IMAGE
        # ----------------------------------------------------

        if "image" not in request.files:

            return jsonify({

                "success":
                    False,

                "message":
                    "No image uploaded. "
                    "Use FormData field 'image'.",

            }), 400

        image_file = request.files[
            "image"
        ]

        if not image_file.filename:

            return jsonify({

                "success":
                    False,

                "message":
                    "Image filename is missing.",

            }), 400

        # ----------------------------------------------------
        # CHECK EXTENSION
        # ----------------------------------------------------

        extension = Path(
            image_file.filename
        ).suffix.lower()

        if extension not in ALLOWED_EXTENSIONS:

            return jsonify({

                "success":
                    False,

                "message":
                    "Unsupported image format. "
                    "Use JPG, JPEG, PNG or WEBP.",

            }), 400

        # ----------------------------------------------------
        # TEMPORARY FILE
        # ----------------------------------------------------

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=extension,
        ) as temp_file:

            temporary_file = temp_file.name

        image_file.save(
            temporary_file
        )

        # ----------------------------------------------------
        # LOAD TRAINED MODEL
        # ----------------------------------------------------

        load_model()

        # ----------------------------------------------------
        # REAL ML PREDICTION
        # ----------------------------------------------------

        prediction = predict_image(
            temporary_file
        )

        # ----------------------------------------------------
        # RESPONSE
        # ----------------------------------------------------

        return jsonify({

            "success":
                True,

            "message":
                "Disease prediction generated "
                "by the trained ResNet18 ML model.",

            "data": {

                "prediction":
                    prediction,
            },

        }), 200

    except FileNotFoundError as error:

        print(
            "Disease ML File Error:",
            str(error),
        )

        return jsonify({

            "success":
                False,

            "message":
                str(error),

        }), 404

    except Exception as error:

        print(
            "Disease ML Prediction Error:",
            str(error),
        )

        return jsonify({

            "success":
                False,

            "message":
                "Disease prediction failed.",

            "error":
                str(error),

        }), 500

    finally:

        # ----------------------------------------------------
        # DELETE TEMPORARY FILE
        # ----------------------------------------------------

        if temporary_file:

            try:

                if os.path.exists(
                    temporary_file
                ):

                    os.remove(
                        temporary_file
                    )

            except Exception:

                pass


# ============================================================
# START SERVER
# ============================================================

if __name__ == "__main__":

    print()
    print("=" * 70)
    print(
        "KRISHIVEX-AI"
    )
    print(
        "PLANT DISEASE ML INFERENCE SERVICE"
    )
    print("=" * 70)

    print(
        f"Project root: {PROJECT_ROOT}"
    )

    print(
        f"Disease model directory: "
        f"{DISEASE_MODEL_DIR}"
    )

    print(
        f"Selected model: {MODEL_PATH}"
    )

    print(
        f"Class names: {CLASS_NAMES_PATH}"
    )

    print(
        f"Device: {DEVICE}"
    )

    print("=" * 70)

    # --------------------------------------------------------
    # LOAD CLASSES
    # --------------------------------------------------------

    try:

        load_class_names()

        print(
            f"Loaded {len(class_names)} "
            f"disease classes."
        )

    except Exception as error:

        print(
            "Class loading error:",
            str(error),
        )

    print()

    print(
        f"Starting Disease ML API at "
        f"http://{HOST}:{PORT}"
    )

    print(
        f"Health: "
        f"http://{HOST}:{PORT}/health"
    )

    print(
        f"Prediction: "
        f"http://{HOST}:{PORT}/predict"
    )

    print("=" * 70)

    app.run(
        host=HOST,
        port=PORT,
        debug=False,
    )