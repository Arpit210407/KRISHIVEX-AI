import pandas as pd
import numpy as np
import joblib

from pathlib import Path

from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.pipeline import Pipeline

from sklearn.ensemble import RandomForestClassifier, ExtraTreesClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix
)

import matplotlib.pyplot as plt
import seaborn as sns


# ============================================================
# KRISHIVEX AI - CROP RECOMMENDATION MODEL TRAINING
# ============================================================

print("=" * 70)
print("KRISHIVEX AI - CROP RECOMMENDATION MODEL TRAINING")
print("=" * 70)


# ============================================================
# 1. PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent

DATASET_PATH = BASE_DIR / "datasets" / "Crop_recommendation.csv"

MODEL_DIR = Path(__file__).resolve().parent

MODEL_PATH = MODEL_DIR / "crop_model.pkl"

CONFUSION_MATRIX_PATH = MODEL_DIR / "confusion_matrix.png"

FEATURE_IMPORTANCE_PATH = MODEL_DIR / "feature_importance.png"


# ============================================================
# 2. LOAD DATASET
# ============================================================

print("\n[1/9] Loading real dataset...")

df = pd.read_csv(DATASET_PATH)

print(f"Dataset loaded successfully.")
print(f"Rows: {df.shape[0]}")
print(f"Columns: {df.shape[1]}")


# ============================================================
# 3. DEFINE FEATURES AND TARGET
# ============================================================

print("\n[2/9] Preparing features and target...")

FEATURES = [
    "N",
    "P",
    "K",
    "temperature",
    "humidity",
    "ph",
    "rainfall"
]

TARGET = "label"

X = df[FEATURES]
y = df[TARGET]


print("\nFeatures:")
print(FEATURES)

print("\nTarget:")
print(TARGET)

print("\nNumber of classes:")
print(y.nunique())


# ============================================================
# 4. ENCODE TARGET
# ============================================================

print("\n[3/9] Encoding crop labels...")

label_encoder = LabelEncoder()

y_encoded = label_encoder.fit_transform(y)

print("\nCrop classes:")
print(list(label_encoder.classes_))


# ============================================================
# 5. TRAIN / TEST SPLIT
# ============================================================

print("\n[4/9] Creating train/test split...")

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y_encoded,
    test_size=0.20,
    random_state=42,
    stratify=y_encoded
)

print(f"Training samples: {len(X_train)}")
print(f"Testing samples: {len(X_test)}")


# ============================================================
# 6. DEFINE MODELS
# ============================================================

print("\n[5/9] Creating ML models...")

models = {

    "Random Forest": RandomForestClassifier(
        n_estimators=300,
        random_state=42,
        n_jobs=-1
    ),

    "Extra Trees": ExtraTreesClassifier(
        n_estimators=300,
        random_state=42,
        n_jobs=-1
    ),

    "Decision Tree": DecisionTreeClassifier(
        random_state=42
    ),

    "KNN": Pipeline([
        ("scaler", StandardScaler()),
        ("classifier", KNeighborsClassifier(
            n_neighbors=5
        ))
    ]),

    "SVM": Pipeline([
        ("scaler", StandardScaler()),
        ("classifier", SVC(
            kernel="rbf",
            probability=True,
            random_state=42
        ))
    ])
}


# ============================================================
# 7. TRAIN AND EVALUATE
# ============================================================

print("\n[6/9] Training models...")
print("=" * 70)

results = {}

best_model_name = None
best_model = None
best_f1 = -1


for name, model in models.items():

    print(f"\nTraining: {name}")

    # Train
    model.fit(X_train, y_train)

    # Prediction
    predictions = model.predict(X_test)

    # Metrics
    accuracy = accuracy_score(y_test, predictions)

    precision = precision_score(
        y_test,
        predictions,
        average="macro",
        zero_division=0
    )

    recall = recall_score(
        y_test,
        predictions,
        average="macro",
        zero_division=0
    )

    f1 = f1_score(
        y_test,
        predictions,
        average="macro",
        zero_division=0
    )

    results[name] = {
        "accuracy": accuracy,
        "precision": precision,
        "recall": recall,
        "f1": f1
    }

    print(f"Accuracy : {accuracy:.4f}")
    print(f"Precision: {precision:.4f}")
    print(f"Recall   : {recall:.4f}")
    print(f"F1 Score : {f1:.4f}")

    # Select best model using macro F1
    if f1 > best_f1:

        best_f1 = f1
        best_model_name = name
        best_model = model


# ============================================================
# 8. CROSS-VALIDATION FOR BEST MODEL
# ============================================================

print("\n[7/9] Running 5-fold cross-validation...")

cv = StratifiedKFold(
    n_splits=5,
    shuffle=True,
    random_state=42
)

cv_scores = cross_val_score(
    best_model,
    X_train,
    y_train,
    cv=cv,
    scoring="f1_macro",
    n_jobs=-1
)

print("\nCross-validation F1 scores:")

for i, score in enumerate(cv_scores, start=1):

    print(f"Fold {i}: {score:.4f}")

print(f"\nMean CV F1: {cv_scores.mean():.4f}")
print(f"CV Std Dev : {cv_scores.std():.4f}")


# ============================================================
# 9. BEST MODEL REPORT
# ============================================================

print("\n[8/9] Best model:")
print("=" * 70)

print(f"Best Model: {best_model_name}")
print(f"Test Accuracy: {results[best_model_name]['accuracy']:.4f}")
print(f"Test Precision: {results[best_model_name]['precision']:.4f}")
print(f"Test Recall: {results[best_model_name]['recall']:.4f}")
print(f"Test F1: {results[best_model_name]['f1']:.4f}")


# ============================================================
# CLASSIFICATION REPORT
# ============================================================

best_predictions = best_model.predict(X_test)

print("\nClassification Report:")
print("=" * 70)

print(
    classification_report(
        y_test,
        best_predictions,
        target_names=label_encoder.classes_,
        zero_division=0
    )
)


# ============================================================
# CONFUSION MATRIX
# ============================================================

print("\nCreating confusion matrix...")

cm = confusion_matrix(
    y_test,
    best_predictions
)

plt.figure(figsize=(14, 12))

sns.heatmap(
    cm,
    annot=True,
    fmt="d",
    cmap="Blues",
    xticklabels=label_encoder.classes_,
    yticklabels=label_encoder.classes_
)

plt.title(
    f"Krishivex AI - {best_model_name} Confusion Matrix"
)

plt.xlabel("Predicted Crop")
plt.ylabel("Actual Crop")

plt.xticks(rotation=45)
plt.yticks(rotation=0)

plt.tight_layout()

plt.savefig(
    CONFUSION_MATRIX_PATH,
    dpi=300
)

plt.close()


# ============================================================
# FEATURE IMPORTANCE
# ============================================================

print("\nCreating feature importance chart...")

if hasattr(best_model, "feature_importances_"):

    importance = best_model.feature_importances_

    feature_importance = pd.DataFrame({
        "Feature": FEATURES,
        "Importance": importance
    }).sort_values(
        "Importance",
        ascending=False
    )

    print("\nFeature Importance:")
    print(feature_importance)

    plt.figure(figsize=(10, 6))

    sns.barplot(
        data=feature_importance,
        x="Importance",
        y="Feature"
    )

    plt.title(
        f"Krishivex AI - {best_model_name} Feature Importance"
    )

    plt.tight_layout()

    plt.savefig(
        FEATURE_IMPORTANCE_PATH,
        dpi=300
    )

    plt.close()

else:

    print(
        "Feature importance is not directly available "
        "for this model."
    )


# ============================================================
# SAVE MODEL
# ============================================================

print("\n[9/9] Saving trained model...")

model_package = {

    "model": best_model,

    "label_encoder": label_encoder,

    "features": FEATURES,

    "model_name": best_model_name,

    "test_accuracy": results[best_model_name]["accuracy"],

    "test_precision": results[best_model_name]["precision"],

    "test_recall": results[best_model_name]["recall"],

    "test_f1": results[best_model_name]["f1"],

    "cv_f1_mean": cv_scores.mean(),

    "cv_f1_std": cv_scores.std()
}


joblib.dump(
    model_package,
    MODEL_PATH
)


print("\nModel saved successfully:")
print(MODEL_PATH)


# ============================================================
# FINAL SUMMARY
# ============================================================

print("\n" + "=" * 70)
print("KRISHIVEX AI MODEL TRAINING COMPLETED")
print("=" * 70)

print(f"Best Model      : {best_model_name}")
print(f"Test Accuracy   : {results[best_model_name]['accuracy']:.4f}")
print(f"Test Precision  : {results[best_model_name]['precision']:.4f}")
print(f"Test Recall     : {results[best_model_name]['recall']:.4f}")
print(f"Test F1         : {results[best_model_name]['f1']:.4f}")
print(f"Mean CV F1      : {cv_scores.mean():.4f}")

print("\nGenerated files:")

print(f"1. {MODEL_PATH}")
print(f"2. {CONFUSION_MATRIX_PATH}")

if FEATURE_IMPORTANCE_PATH.exists():

    print(f"3. {FEATURE_IMPORTANCE_PATH}")

print("=" * 70)