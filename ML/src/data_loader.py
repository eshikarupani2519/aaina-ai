
import pandas as pd
import numpy as np

CSV_PATH = "dataset/fer2013/fer2013.csv"

EMOTION_LABELS = {
    0: "Angry",
    1: "Disgust",
    2: "Fear",
    3: "Happy",
    4: "Sad",
    5: "Surprise",
    6: "Neutral"
}


def load_fer2013():

    print("Loading FER2013 dataset...")

    df = pd.read_csv(CSV_PATH)

    # Convert pixel strings into NumPy arrays
    X = np.stack([
        np.fromstring(pixels, sep=" ", dtype=np.uint8)
        for pixels in df["pixels"]
    ])

    # Convert labels into NumPy array
    y = df["emotion"].to_numpy(dtype=np.int64)

    # Separate the original dataset splits
    usage = df["Usage"].to_numpy()

    X_train = X[usage == "Training"]
    y_train = y[usage == "Training"]

    X_val = X[usage == "PublicTest"]
    y_val = y[usage == "PublicTest"]

    X_test = X[usage == "PrivateTest"]
    y_test = y[usage == "PrivateTest"]

    # Reshape flat pixel arrays into 48x48 images
    X_train = X_train.reshape(-1, 48, 48)
    X_val = X_val.reshape(-1, 48, 48)
    X_test = X_test.reshape(-1, 48, 48)

    print("\nDataset loaded successfully!")

    print("\nTraining:", X_train.shape, y_train.shape)
    print("Validation:", X_val.shape, y_val.shape)
    print("Testing:", X_test.shape, y_test.shape)

    print("\nPixel value range:", X.min(), "to", X.max())

    return X_train, y_train, X_val, y_val, X_test, y_test


if __name__ == "__main__":
    load_fer2013()
