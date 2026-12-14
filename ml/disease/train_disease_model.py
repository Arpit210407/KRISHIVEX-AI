from pathlib import Path
import copy
import json
import random
import time

import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
from torchvision import datasets, models, transforms


# ============================================================
# PATHS
# ============================================================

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

MODEL_PATH = (
    MODEL_DIR
    / "plant_disease_resnet18.pth"
)

BEST_MODEL_PATH = (
    MODEL_DIR
    / "plant_disease_resnet18_best.pth"
)

CHECKPOINT_PATH = (
    MODEL_DIR
    / "disease_training_checkpoint.pth"
)

CLASS_NAMES_PATH = (
    MODEL_DIR
    / "class_names.json"
)

HISTORY_PATH = (
    MODEL_DIR
    / "training_history.json"
)

MODEL_INFO_PATH = (
    MODEL_DIR
    / "model_info.json"
)


# ============================================================
# CONFIGURATION
# ============================================================

IMAGE_SIZE = 224

# CPU-friendly batch size
BATCH_SIZE = 16

# Start with 3 epochs.
# Checkpoint/resume means we can continue later.
EPOCHS = 3

LEARNING_RATE = 0.0001

NUM_WORKERS = 0

RANDOM_SEED = 42

# Stop if validation accuracy doesn't improve
EARLY_STOPPING_PATIENCE = 2


# ============================================================
# REPRODUCIBILITY
# ============================================================

random.seed(RANDOM_SEED)

torch.manual_seed(RANDOM_SEED)

if torch.cuda.is_available():
    torch.cuda.manual_seed_all(RANDOM_SEED)


# ============================================================
# DEVICE
# ============================================================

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


# ============================================================
# DATASET VALIDATION
# ============================================================

if not TRAIN_DIR.exists():

    raise FileNotFoundError(
        f"Training directory not found:\n{TRAIN_DIR}"
    )


if not VAL_DIR.exists():

    raise FileNotFoundError(
        f"Validation directory not found:\n{VAL_DIR}"
    )


# ============================================================
# TRANSFORMS
# ============================================================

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


# ============================================================
# DATASETS
# ============================================================

print("Loading training dataset...")

train_dataset = datasets.ImageFolder(
    TRAIN_DIR,
    transform=train_transforms
)

print("Loading validation dataset...")

val_dataset = datasets.ImageFolder(
    VAL_DIR,
    transform=val_transforms
)


class_names = train_dataset.classes

num_classes = len(class_names)


if train_dataset.class_to_idx != val_dataset.class_to_idx:

    raise RuntimeError(
        "Training and validation class mappings do not match."
    )


print()
print("Number of classes:")
print(num_classes)

print()
print("Training images:")
print(len(train_dataset))

print()
print("Validation images:")
print(len(val_dataset))

print()


# ============================================================
# SAVE CLASS NAMES
# ============================================================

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

print("Class names saved to:")
print(CLASS_NAMES_PATH)

print()


# ============================================================
# DATALOADERS
# ============================================================

train_loader = DataLoader(
    train_dataset,
    batch_size=BATCH_SIZE,
    shuffle=True,
    num_workers=NUM_WORKERS,
    pin_memory=(DEVICE.type == "cuda")
)

val_loader = DataLoader(
    val_dataset,
    batch_size=BATCH_SIZE,
    shuffle=False,
    num_workers=NUM_WORKERS,
    pin_memory=(DEVICE.type == "cuda")
)


# ============================================================
# MODEL
# ============================================================

print("Creating ResNet18 model...")

try:

    weights = models.ResNet18_Weights.DEFAULT

    model = models.resnet18(
        weights=weights
    )

    print(
        "Using pretrained ResNet18 weights."
    )

except Exception as error:

    print(
        "Could not load pretrained weights:"
    )

    print(error)

    print(
        "Creating ResNet18 without pretrained weights."
    )

    model = models.resnet18(
        weights=None
    )


# Replace final layer

model.fc = nn.Linear(
    model.fc.in_features,
    num_classes
)

model = model.to(DEVICE)


# ============================================================
# LOSS + OPTIMIZER
# ============================================================

criterion = nn.CrossEntropyLoss()

optimizer = optim.AdamW(
    model.parameters(),
    lr=LEARNING_RATE
)


# ============================================================
# RESUME VARIABLES
# ============================================================

start_epoch = 0

best_val_accuracy = 0.0

best_model_weights = copy.deepcopy(
    model.state_dict()
)

history = []

patience_counter = 0


# ============================================================
# RESUME CHECKPOINT
# ============================================================

if CHECKPOINT_PATH.exists():

    print()
    print("=" * 75)
    print("CHECKPOINT FOUND")
    print("=" * 75)

    try:

        checkpoint = torch.load(
            CHECKPOINT_PATH,
            map_location=DEVICE
        )

        model.load_state_dict(
            checkpoint["model_state_dict"]
        )

        optimizer.load_state_dict(
            checkpoint["optimizer_state_dict"]
        )

        start_epoch = (
            checkpoint["epoch"] + 1
        )

        best_val_accuracy = checkpoint.get(
            "best_val_accuracy",
            0.0
        )

        history = checkpoint.get(
            "history",
            []
        )

        patience_counter = checkpoint.get(
            "patience_counter",
            0
        )

        best_model_path_exists = (
            BEST_MODEL_PATH.exists()
        )

        if best_model_path_exists:

            best_checkpoint = torch.load(
                BEST_MODEL_PATH,
                map_location=DEVICE
            )

            if (
                "model_state_dict"
                in best_checkpoint
            ):

                best_model_weights = copy.deepcopy(
                    best_checkpoint[
                        "model_state_dict"
                    ]
                )

        print(
            f"Resuming from epoch "
            f"{start_epoch + 1}"
        )

        print(
            f"Previous best validation accuracy: "
            f"{best_val_accuracy * 100:.2f}%"
        )

    except Exception as error:

        print(
            "Checkpoint could not be loaded."
        )

        print(error)

        print(
            "Starting training from epoch 1."
        )

        start_epoch = 0
        history = []
        best_val_accuracy = 0.0


# ============================================================
# TRAINING
# ============================================================

if start_epoch >= EPOCHS:

    print()
    print(
        "Requested epochs already completed."
    )

else:

    for epoch in range(
        start_epoch,
        EPOCHS
    ):

        epoch_start = time.time()

        print()
        print("=" * 75)

        print(
            f"EPOCH {epoch + 1}/{EPOCHS}"
        )

        print("=" * 75)

        # ----------------------------------------------------
        # TRAIN
        # ----------------------------------------------------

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

            optimizer.zero_grad(
                set_to_none=True
            )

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
            ) % 100 == 0:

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


        # ----------------------------------------------------
        # VALIDATION
        # ----------------------------------------------------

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


        # ----------------------------------------------------
        # RESULTS
        # ----------------------------------------------------

        print()

        print(
            f"Train Loss      : "
            f"{train_loss:.4f}"
        )

        print(
            f"Train Accuracy  : "
            f"{train_accuracy * 100:.2f}%"
        )

        print(
            f"Validation Loss : "
            f"{val_loss:.4f}"
        )

        print(
            f"Validation Acc. : "
            f"{val_accuracy * 100:.2f}%"
        )

        print(
            f"Epoch Time      : "
            f"{elapsed / 60:.2f} minutes"
        )


        # ----------------------------------------------------
        # HISTORY
        # ----------------------------------------------------

        history.append(
            {
                "epoch": epoch + 1,
                "train_loss": train_loss,
                "train_accuracy": train_accuracy,
                "val_loss": val_loss,
                "val_accuracy": val_accuracy,
                "epoch_time_seconds": elapsed
            }
        )


        # ----------------------------------------------------
        # BEST MODEL
        # ----------------------------------------------------

        if val_accuracy > best_val_accuracy:

            best_val_accuracy = val_accuracy

            best_model_weights = copy.deepcopy(
                model.state_dict()
            )

            patience_counter = 0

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
                        "ResNet18",

                    "validation_accuracy":
                        best_val_accuracy
                },
                BEST_MODEL_PATH
            )

            print()
            print(
                "NEW BEST MODEL SAVED"
            )

            print(
                f"Best validation accuracy: "
                f"{best_val_accuracy * 100:.2f}%"
            )

        else:

            patience_counter += 1


        # ----------------------------------------------------
        # CHECKPOINT
        # ----------------------------------------------------

        torch.save(
            {
                "epoch":
                    epoch,

                "model_state_dict":
                    model.state_dict(),

                "optimizer_state_dict":
                    optimizer.state_dict(),

                "best_val_accuracy":
                    best_val_accuracy,

                "history":
                    history,

                "patience_counter":
                    patience_counter,

                "class_names":
                    class_names,

                "num_classes":
                    num_classes,

                "image_size":
                    IMAGE_SIZE,

                "architecture":
                    "ResNet18"
            },
            CHECKPOINT_PATH
        )


        print()
        print(
            "Checkpoint saved:"
        )

        print(
            CHECKPOINT_PATH
        )


        # ----------------------------------------------------
        # SAVE HISTORY
        # ----------------------------------------------------

        with open(
            HISTORY_PATH,
            "w",
            encoding="utf-8"
        ) as file:

            json.dump(
                history,
                file,
                indent=2
            )


        # ----------------------------------------------------
        # EARLY STOPPING
        # ----------------------------------------------------

        if (
            patience_counter
            >= EARLY_STOPPING_PATIENCE
        ):

            print()
            print(
                "Early stopping triggered."
            )

            break


# ============================================================
# FINAL MODEL
# ============================================================

if best_model_weights is not None:

    model.load_state_dict(
        best_model_weights
    )


torch.save(
    {
        "model_state_dict":
            model.state_dict(),

        "class_names":
            class_names,

        "num_classes":
            num_classes,

        "image_size":
            IMAGE_SIZE,

        "architecture":
            "ResNet18",

        "validation_accuracy":
            best_val_accuracy
    },
    MODEL_PATH
)


# ============================================================
# MODEL INFO
# ============================================================

model_info = {

    "architecture":
        "ResNet18",

    "dataset":
        "PlantVillage",

    "num_classes":
        num_classes,

    "class_names":
        class_names,

    "train_images":
        len(train_dataset),

    "validation_images":
        len(val_dataset),

    "image_size":
        IMAGE_SIZE,

    "batch_size":
        BATCH_SIZE,

    "epochs_requested":
        EPOCHS,

    "best_validation_accuracy":
        best_val_accuracy,

    "device":
        str(DEVICE),

    "model_path":
        str(MODEL_PATH),

    "best_model_path":
        str(BEST_MODEL_PATH)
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
    "Final model:"
)

print(
    MODEL_PATH
)

print()

print(
    "Best model:"
)

print(
    BEST_MODEL_PATH
)

print()

print(
    "Training history:"
)

print(
    HISTORY_PATH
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