from pathlib import Path
import kagglehub
import shutil
import os


# ============================================================
# KRISHIVEX-AI
# PlantVillage Kaggle Dataset Downloader
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parents[2]

OUTPUT_DIR = (
    PROJECT_ROOT
    / "ml"
    / "github_datasets"
    / "PlantVillage"
)

OUTPUT_DIR.mkdir(
    parents=True,
    exist_ok=True
)


DATASET = "mohitsingh1804/plantvillage"


def main():

    print("=" * 70)
    print("KRISHIVEX-AI")
    print("PLANTVILLAGE KAGGLE DATASET")
    print("=" * 70)

    print()
    print("Dataset:")
    print(DATASET)

    print()
    print("Download location:")
    print(OUTPUT_DIR)

    print()
    print("Starting Kaggle download...")
    print("This may take some time.")
    print()

    downloaded_path = kagglehub.dataset_download(
        DATASET,
        output_dir=str(OUTPUT_DIR)
    )

    print()
    print("=" * 70)
    print("KAGGLE DOWNLOAD COMPLETE")
    print("=" * 70)

    print()
    print("Downloaded path:")
    print(downloaded_path)

    print()
    print("Inspecting downloaded files...")

    downloaded_path = Path(downloaded_path)

    if downloaded_path.exists():

        print()
        print("Top-level contents:")

        for item in sorted(
            downloaded_path.iterdir(),
            key=lambda x: x.name.lower()
        ):
            print(
                "  ",
                item.name
            )

    print()
    print("=" * 70)
    print("SEARCHING FOR IMAGE CLASSES")
    print("=" * 70)

    image_extensions = {
        ".jpg",
        ".jpeg",
        ".png",
        ".webp"
    }

    class_directories = []

    for directory in downloaded_path.rglob("*"):

        if not directory.is_dir():
            continue

        image_count = 0

        try:

            for file in directory.iterdir():

                if (
                    file.is_file()
                    and file.suffix.lower()
                    in image_extensions
                ):
                    image_count += 1

        except PermissionError:
            continue

        if image_count > 0:

            class_directories.append(
                (
                    directory,
                    image_count
                )
            )

    if not class_directories:

        print()
        print(
            "No class directories found automatically."
        )

        print()
        print(
            "Dataset location:"
        )

        print(
            downloaded_path
        )

        return

    print()

    total_images = 0

    for directory, count in sorted(
        class_directories,
        key=lambda x: x[0].name.lower()
    ):

        print(
            f"{directory.name:<55} {count:>6}"
        )

        total_images += count

    print()
    print("-" * 70)

    print(
        f"Class directories: {len(class_directories)}"
    )

    print(
        f"Total images found: {total_images}"
    )

    print()

    print("=" * 70)
    print("DATASET READY")
    print("=" * 70)

    print()
    print(
        "Use this directory for model training:"
    )

    print(
        downloaded_path
    )


if __name__ == "__main__":
    main()
