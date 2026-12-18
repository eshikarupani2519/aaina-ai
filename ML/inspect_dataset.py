
import os
import cv2

BASE_DIR = "dataset/fer2013"

for split in ["train", "test"]:

    split_path = os.path.join(BASE_DIR, split)

    print(f"\n{'='*40}")
    print(f"{split.upper()} DATASET")
    print(f"{'='*40}")

    total = 0

    for emotion in sorted(os.listdir(split_path)):

        emotion_path = os.path.join(split_path, emotion)

        if not os.path.isdir(emotion_path):
            continue

        files = os.listdir(emotion_path)
        image_count = 0
        image_size = None

        for file in files:
            path = os.path.join(emotion_path, file)

            image = cv2.imread(path)

            if image is not None:
                image_count += 1
                image_size = image.shape

        total += image_count

        print(
            f"{emotion:12} : "
            f"{image_count:6} images | "
            f"Sample dimensions: {image_size}"
        )

    print("Total images:", total)
