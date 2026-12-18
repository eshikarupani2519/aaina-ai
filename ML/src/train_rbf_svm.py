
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

# Load HOG features
data = np.load("features/fer2013_hog.npz")

X_train = data["X_train"]
y_train = data["y_train"]

X_val = data["X_val"]
y_val = data["y_val"]

print("Training data:", X_train.shape)
print("Validation data:", X_val.shape)

# Hyperparameter combinations
C_VALUES = [ 10, 100]
GAMMA_VALUES = ["scale", 0.0001, 0.001, 0.01]

best_model = None
best_score = -1
best_params = None

results = []

print("\nStarting RBF SVM training on FULL dataset...")

for c in C_VALUES:
    for gamma in GAMMA_VALUES:

        print(f"\nTraining RBF SVM: C={c}, gamma={gamma}")

        model = Pipeline([
            ("scaler", StandardScaler()),
            ("svm", SVC(
                kernel="rbf",
                C=c,
                gamma=gamma,
                class_weight="balanced",
                cache_size=512
            ))
        ])

        start = time.time()

        model.fit(X_train, y_train)

        training_time = time.time() - start

        # Validation
        predictions = model.predict(X_val)

        accuracy = accuracy_score(y_val, predictions)

        macro_f1 = f1_score(
            y_val,
            predictions,
            average="macro"
        )

        print(f"Accuracy: {accuracy:.4f}")
        print(f"Macro F1: {macro_f1:.4f}")
        print(f"Training time: {training_time:.2f} seconds")

        results.append({
            "C": c,
            "Gamma": gamma,
            "Accuracy": accuracy,
            "Macro F1": macro_f1,
            "Training Time": training_time
        })

        # Select best model using macro F1
        if macro_f1 > best_score:

            best_score = macro_f1
            best_model = model

            best_params = {
                "C": c,
                "gamma": gamma
            }

        else:
            # Release the model if it is not the best
            del model

# Display all results
print("\n========== ALL MODEL RESULTS ==========")

for result in results:
    print(result)

# Best model
print("\n========== BEST RBF MODEL ==========")

print("Best parameters:", best_params)
print("Best validation macro F1:", best_score)

# Detailed validation report
predictions = best_model.predict(X_val)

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

# Save best model
os.makedirs("models", exist_ok=True)

joblib.dump(
    best_model,
    "models/fer2013_rbf_svm.joblib",
    compress=3
)

print("\nRBF model saved successfully!")
