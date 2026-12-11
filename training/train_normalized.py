import pandas as pd
import glob
import os
import joblib

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report


# Find normalized datasets
files = glob.glob("training/dataset_normalized/*.csv")

print("Dataset files found:")

for file in files:
    print("-", file)


# Load datasets
dataframes = []

for file in files:
    df = pd.read_csv(file)
    dataframes.append(df)

data = pd.concat(
    dataframes,
    ignore_index=True
)

print()
print("Total samples:", len(data))
print("Total columns:", len(data.columns))


# Features and labels
X = data.drop("label", axis=1)
y = data["label"]


# Split dataset
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

print()
print("Training samples:", len(X_train))
print("Testing samples:", len(X_test))


# Create model
model = RandomForestClassifier(
    n_estimators=150,
    random_state=42,
    n_jobs=-1
)


# Train
print()
print("Training normalized model...")

model.fit(X_train, y_train)

print("Training completed!")


# Test
predictions = model.predict(X_test)

accuracy = accuracy_score(
    y_test,
    predictions
)

print()
print("--------------------------------")
print(
    "MODEL ACCURACY:",
    round(accuracy * 100, 2),
    "%"
)
print("--------------------------------")

print()
print("Classification Report:")

print(
    classification_report(
        y_test,
        predictions
    )
)


# Save model
os.makedirs(
    "training/model_normalized",
    exist_ok=True
)

model_path = (
    "training/model_normalized/"
    "gesture_model_normalized.pkl"
)

joblib.dump(
    model,
    model_path
)

print()
print("--------------------------------")
print("Model saved successfully!")
print("Location:", model_path)
print("--------------------------------")