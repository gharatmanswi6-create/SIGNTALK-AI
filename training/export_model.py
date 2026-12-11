import joblib
import json
import os

model = joblib.load("training/model/gesture_model.pkl")

exported_model = {
    "classes": model.classes_.tolist(),
    "n_features": model.n_features_in_,
    "n_estimators": len(model.estimators_),
    "trees": []
}

for tree in model.estimators_:
    exported_model["trees"].append({
        "children_left": tree.tree_.children_left.tolist(),
        "children_right": tree.tree_.children_right.tolist(),
        "feature": tree.tree_.feature.tolist(),
        "threshold": tree.tree_.threshold.tolist(),
        "value": tree.tree_.value.tolist()
    })

output_path = "training/model/gesture_model.json"

with open(output_path, "w") as file:
    json.dump(exported_model, file)

print("Model exported successfully!")
print("Saved to:", output_path)