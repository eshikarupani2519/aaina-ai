
import numpy as np
from skimage.feature import hog
from tqdm import tqdm
import os

from data_loader import load_fer2013


def extract_hog_features(images):

    features = []

    print("\nExtracting HOG features...")

    for image in tqdm(images):

        feature = hog(
            image,
            orientations=9,
            pixels_per_cell=(8, 8),
            cells_per_block=(2, 2),
            block_norm="L2-Hys",
            feature_vector=True
        )

        features.append(feature)

    return np.array(features, dtype=np.float32)


if __name__ == "__main__":

    # Load original dataset
    X_train, y_train, X_val, y_val, X_test, y_test = load_fer2013()

    # Extract HOG features
    train_features = extract_hog_features(X_train)
    val_features = extract_hog_features(X_val)
    test_features = extract_hog_features(X_test)

    # Create folder to store extracted features
    os.makedirs("features", exist_ok=True)

    # Save features and labels
    np.savez(
        "ml/features/fer2013_hog.npz",
        X_train=train_features,
        y_train=y_train,
        X_val=val_features,
        y_val=y_val,
        X_test=test_features,
        y_test=y_test
    )

    print("\n========== HOG EXTRACTION COMPLETE ==========")

    print("Training features:", train_features.shape)
    print("Validation features:", val_features.shape)
    print("Testing features:", test_features.shape)

    print("\nFeatures saved successfully!")
