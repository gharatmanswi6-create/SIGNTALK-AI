import pandas as pd
import glob
import os
import joblib

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report


# --------------------------------
# 1. Find all dataset files
# --------------------------------

files = glob.glob("training/dataset/*.csv")

print("Dataset files found:")
for file in files:
    print("-", file)


# --------------------------------
# 2. Load all datasets
# --------------------------------

dataframes = []

for file in files:
    df = pd.read_csv(file)
    dataframes.append(df)

data = pd.concat(dataframes, ignore_index=True)

print()
print("Total samples:", len(data))
print("Total columns:", len(data.columns))


# --------------------------------
# 3. Separate features and labels
# --------------------------------

X = data.drop("label", axis=1)
y = data["label"]


# --------------------------------
# 4. Split training and testing data
# --------------------------------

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


# --------------------------------
# 5. Create the AI model
# --------------------------------

model = RandomForestClassifier(
    n_estimators=100,
    random_state=42
)


# --------------------------------
# 6. Train the model
# --------------------------------

print()
print("Training model...")

model.fit(X_train, y_train)

print("Training completed!")


# --------------------------------
# 7. Test the model
# --------------------------------

predictions = model.predict(X_test)

accuracy = accuracy_score(
    y_test,
    predictions
)

print()
print("--------------------------------")
print("MODEL ACCURACY:", accuracy * 100, "%")
print("--------------------------------")

print()
print("Classification Report:")
print(
    classification_report(
        y_test,
        predictions
    )
)


# --------------------------------
# 8. Save the trained model
# --------------------------------

os.makedirs("training/model", exist_ok=True)

model_path = "training/model/gesture_model.pkl"

joblib.dump(model, model_path)

print()
print("--------------------------------")
print("Model saved successfully!")
print("Location:", model_path)
print("--------------------------------")
