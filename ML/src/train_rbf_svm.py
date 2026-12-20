
import numpy as np
import os
import time
import joblib

from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    classification_report
)

# 1. Load HOG features
data = np.load("features/fer2013_hog.npz")

X_train = data["X_train"]
y_train = data["y_train"]

X_val = data["X_val"]
y_val = data["y_val"]

print("Original training data:", X_train.shape)

# 2. Select only 15,000 samples
np.random.seed(42)

selected_indices = np.random.choice(
    len(X_train),
    size=15000,
    replace=False
)

# X_train = X_train[selected_indices]
# y_train = y_train[selected_indices]

print("Selected training data:", X_train.shape)

# 3. Create ONE RBF SVM model
model = Pipeline([
    ("scaler", StandardScaler()),
    ("svm", SVC(
        kernel="rbf",
        C=10,
        gamma="scale",
        class_weight="balanced",
        probability=True,
        cache_size=512,
        random_state=42
    ))
])

# 4. Train model
print("\nTraining RBF SVM on 15,000 samples...")

start = time.time()

model.fit(X_train, y_train)

training_time = time.time() - start

print("Training completed!")
print("Training time:", round(training_time, 2), "seconds")

# 5. Validate model
predictions = model.predict(X_val)

accuracy = accuracy_score(y_val, predictions)

macro_f1 = f1_score(
    y_val,
    predictions,
    average="macro"
)

print("\nValidation Accuracy:", round(accuracy * 100, 2), "%")
print("Validation Macro F1:", round(macro_f1, 4))

# 6. Classification report
print("\nClassification Report:")

print(classification_report(
    y_val,
    predictions,
    target_names=[
        "Angry", "Disgust", "Fear", "Happy",
        "Sad", "Surprise", "Neutral"
    ],
    zero_division=0
))

# 7. Save model
os.makedirs("models", exist_ok=True)

joblib.dump(
    model,
    "models/fer2013_rbf_svm.joblib",
    compress=3
)

print("\nModel saved successfully!")
