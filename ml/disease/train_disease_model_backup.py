from pathlib import Path
import json
import time
import copy

import torch
import torch.nn as nn
import torch.optim as optim

from torchvision import datasets, transforms, models
from torch.utils.data import DataLoader


# ============================================================
# KRISHIVEX-AI
# Plant Disease Detection
# 38-Class PlantVillage Model
# ============================================================


# ------------------------------------------------------------
# PROJECT PATHS
# ------------------------------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parents[2]

DATASET_ROOT = (
    PROJECT_ROOT
    / "ml"
    / "github_datasets"
    / "PlantVillage"
    / "PlantVillage"
)

TRAIN_DIR = DATASET_ROOT / "train"
VAL_DIR = DATASET_ROOT / "val"

MODEL_DIR = (
    PROJECT_ROOT
    / "ml"
    / "models"
    / "disease"
)

MODEL_DIR.mkdir(
    parents=True,
    exist_ok=True
)


BEST_MODEL_PATH = (
    MODEL_DIR
    / "plant_disease_resnet18.pth"
)

CLASS_NAMES_PATH = (
    MODEL_DIR
    / "class_names.json"
)

MODEL_INFO_PATH = (
    MODEL_DIR
    / "model_info.json"
)


# ------------------------------------------------------------
# CONFIGURATION
# ------------------------------------------------------------

IMAGE_SIZE = 224

BATCH_SIZE = 32

EPOCHS = 5

LEARNING_RATE = 0.0001

NUM_WORKERS = 0

RANDOM_SEED = 42


# ------------------------------------------------------------
# DEVICE
# ------------------------------------------------------------

torch.manual_seed(RANDOM_SEED)

if torch.cuda.is_available():

    DEVICE = torch.device("cuda")

else:

    DEVICE = torch.device("cpu")


print("=" * 75)
print("KRISHIVEX-AI")
print("PLANT DISEASE DETECTION MODEL")
print("=" * 75)

print()

print("Project root:")
print(PROJECT_ROOT)

print()

print("Dataset:")
print(DATASET_ROOT)

print()

print("Device:")
print(DEVICE)

if DEVICE.type == "cpu":

    print(
        "WARNING: CPU training enabled."
    )

print()


# ------------------------------------------------------------
# DATASET VALIDATION
# ------------------------------------------------------------

if not TRAIN_DIR.exists():

    raise FileNotFoundError(
        f"Training directory not found:\n{TRAIN_DIR}"
    )


if not VAL_DIR.exists():

    raise FileNotFoundError(
        f"Validation directory not found:\n{VAL_DIR}"
    )


# ------------------------------------------------------------
# TRANSFORMS
# ------------------------------------------------------------

train_transforms = transforms.Compose(
    [

        transforms.Resize(
            (IMAGE_SIZE, IMAGE_SIZE)
        ),

        transforms.RandomHorizontalFlip(
            p=0.5
        ),

        transforms.RandomRotation(
            degrees=10
        ),

        transforms.ColorJitter(
            brightness=0.15,
            contrast=0.15,
            saturation=0.15
        ),

        transforms.ToTensor(),

        transforms.Normalize(
            mean=[
                0.485,
                0.456,
                0.406
            ],
            std=[
                0.229,
                0.224,
                0.225
            ]
        ),

    ]
)


val_transforms = transforms.Compose(
    [

        transforms.Resize(
            (IMAGE_SIZE, IMAGE_SIZE)
        ),

        transforms.ToTensor(),

        transforms.Normalize(
            mean=[
                0.485,
                0.456,
                0.406
            ],
            std=[
                0.229,
                0.224,
                0.225
            ]
        ),

    ]
)


# ------------------------------------------------------------
# DATASETS
# ------------------------------------------------------------

print("Loading training dataset...")

train_dataset = datasets.ImageFolder(
    root=str(TRAIN_DIR),
    transform=train_transforms
)


print(
    "Loading validation dataset..."
)

val_dataset = datasets.ImageFolder(
    root=str(VAL_DIR),
    transform=val_transforms
)


# ------------------------------------------------------------
# CLASS INFORMATION
# ------------------------------------------------------------

class_names = train_dataset.classes

num_classes = len(class_names)

print()

print(
    f"Number of classes: {num_classes}"
)

print(
    f"Training images: {len(train_dataset)}"
)

print(
    f"Validation images: {len(val_dataset)}"
)

print()

if num_classes != 38:

    raise RuntimeError(
        f"Expected 38 classes, found {num_classes}"
    )


if train_dataset.class_to_idx != val_dataset.class_to_idx:

    raise RuntimeError(
        "Training and validation class mappings do not match."
    )


# ------------------------------------------------------------
# SAVE CLASS NAMES
# ------------------------------------------------------------

with open(
    CLASS_NAMES_PATH,
    "w",
    encoding="utf-8"
) as file:

    json.dump(
        class_names,
        file,
        indent=2,
        ensure_ascii=False
    )


print(
    f"Class names saved to:\n{CLASS_NAMES_PATH}"
)

print()


# ------------------------------------------------------------
# DATALOADERS
# ------------------------------------------------------------

train_loader = DataLoader(
    train_dataset,
    batch_size=BATCH_SIZE,
    shuffle=True,
    num_workers=NUM_WORKERS,
    pin_memory=False
)


val_loader = DataLoader(
    val_dataset,
    batch_size=BATCH_SIZE,
    shuffle=False,
    num_workers=NUM_WORKERS,
    pin_memory=False
)


# ------------------------------------------------------------
# MODEL
# ------------------------------------------------------------

print(
    "Creating ResNet18 model..."
)

try:

    model = models.resnet18(
        weights=models.ResNet18_Weights.DEFAULT
    )

    print(
        "Using pretrained ResNet18 weights."
    )

except Exception as error:

    print(
        "Could not load pretrained weights."
    )

    print(
        "Reason:",
        error
    )

    print(
        "Creating ResNet18 without pretrained weights."
    )

    model = models.resnet18(
        weights=None
    )


# ------------------------------------------------------------
# CLASSIFIER
# ------------------------------------------------------------

input_features = model.fc.in_features

model.fc = nn.Linear(
    input_features,
    num_classes
)

model = model.to(DEVICE)


# ------------------------------------------------------------
# LOSS + OPTIMIZER
# ------------------------------------------------------------

criterion = nn.CrossEntropyLoss()

optimizer = optim.AdamW(
    model.parameters(),
    lr=LEARNING_RATE,
    weight_decay=0.0001
)


# ------------------------------------------------------------
# TRAINING STATE
# ------------------------------------------------------------

best_val_accuracy = 0.0

best_model_weights = copy.deepcopy(
    model.state_dict()
)


# ------------------------------------------------------------
# TRAINING LOOP
# ------------------------------------------------------------

for epoch in range(EPOCHS):

    epoch_start = time.time()

    print()
    print("=" * 75)

    print(
        f"EPOCH {epoch + 1}/{EPOCHS}"
    )

    print("=" * 75)

    # --------------------------------------------------------
    # TRAIN
    # --------------------------------------------------------

    model.train()

    running_loss = 0.0

    running_correct = 0

    running_total = 0

    for batch_index, (
        images,
        labels
    ) in enumerate(train_loader):

        images = images.to(
            DEVICE
        )

        labels = labels.to(
            DEVICE
        )

        optimizer.zero_grad()

        outputs = model(
            images
        )

        loss = criterion(
            outputs,
            labels
        )

        loss.backward()

        optimizer.step()

        running_loss += (
            loss.item()
            * images.size(0)
        )

        predictions = (
            outputs.argmax(
                dim=1
            )
        )

        running_correct += (
            predictions == labels
        ).sum().item()

        running_total += (
            labels.size(0)
        )

        if (
            batch_index + 1
        ) % 50 == 0:

            print(
                f"Train batch "
                f"{batch_index + 1}/"
                f"{len(train_loader)}"
            )

    train_loss = (
        running_loss
        / running_total
    )

    train_accuracy = (
        running_correct
        / running_total
    )


    # --------------------------------------------------------
    # VALIDATION
    # --------------------------------------------------------

    model.eval()

    val_loss_total = 0.0

    val_correct = 0

    val_total = 0


    with torch.no_grad():

        for images, labels in val_loader:

            images = images.to(
                DEVICE
            )

            labels = labels.to(
                DEVICE
            )

            outputs = model(
                images
            )

            loss = criterion(
                outputs,
                labels
            )

            val_loss_total += (
                loss.item()
                * images.size(0)
            )

            predictions = (
                outputs.argmax(
                    dim=1
                )
            )

            val_correct += (
                predictions == labels
            ).sum().item()

            val_total += (
                labels.size(0)
            )


    val_loss = (
        val_loss_total
        / val_total
    )

    val_accuracy = (
        val_correct
        / val_total
    )


    elapsed = (
        time.time()
        - epoch_start
    )


    # --------------------------------------------------------
    # RESULTS
    # --------------------------------------------------------

    print()

    print(
        f"Train Loss      : {train_loss:.4f}"
    )

    print(
        f"Train Accuracy  : {train_accuracy * 100:.2f}%"
    )

    print(
        f"Validation Loss : {val_loss:.4f}"
    )

    print(
        f"Validation Acc. : {val_accuracy * 100:.2f}%"
    )

    print(
        f"Epoch Time      : {elapsed / 60:.2f} minutes"
    )


    # --------------------------------------------------------
    # SAVE BEST MODEL
    # --------------------------------------------------------

    if val_accuracy > best_val_accuracy:

        best_val_accuracy = val_accuracy

        best_model_weights = copy.deepcopy(
            model.state_dict()
        )

        torch.save(
            {
                "model_state_dict":
                    best_model_weights,

                "class_names":
                    class_names,

                "num_classes":
                    num_classes,

                "image_size":
                    IMAGE_SIZE,

                "architecture":
                    "resnet18",

                "validation_accuracy":
                    best_val_accuracy,

            },
            BEST_MODEL_PATH
        )

        print()

        print(
            "NEW BEST MODEL SAVED"
        )

        print(
            f"Accuracy: "
            f"{best_val_accuracy * 100:.2f}%"
        )


# ------------------------------------------------------------
# RESTORE BEST MODEL
# ------------------------------------------------------------

model.load_state_dict(
    best_model_weights
)


# ------------------------------------------------------------
# MODEL INFORMATION
# ------------------------------------------------------------

model_info = {

    "project":
        "KRISHIVEX-AI",

    "task":
        "Plant disease classification",

    "dataset":
        "PlantVillage",

    "classes":
        num_classes,

    "train_images":
        len(train_dataset),

    "validation_images":
        len(val_dataset),

    "architecture":
        "ResNet18",

    "image_size":
        IMAGE_SIZE,

    "epochs":
        EPOCHS,

    "batch_size":
        BATCH_SIZE,

    "learning_rate":
        LEARNING_RATE,

    "device":
        str(DEVICE),

    "best_validation_accuracy":
        best_val_accuracy,

    "model_file":
        str(BEST_MODEL_PATH),

}


with open(
    MODEL_INFO_PATH,
    "w",
    encoding="utf-8"
) as file:

    json.dump(
        model_info,
        file,
        indent=2
    )


# ------------------------------------------------------------
# FINAL OUTPUT
# ------------------------------------------------------------

print()
print("=" * 75)
print("TRAINING COMPLETE")
print("=" * 75)

print()

print(
    f"Best validation accuracy: "
    f"{best_val_accuracy * 100:.2f}%"
)

print()

print(
    "Model:"
)

print(
    BEST_MODEL_PATH
)

print()

print(
    "Classes:"
)

print(
    CLASS_NAMES_PATH
)

print()

print(
    "Model information:"
)

print(
    MODEL_INFO_PATH
)

print()

print("=" * 75)