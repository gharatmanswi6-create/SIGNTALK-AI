import cv2
import mediapipe as mp
import csv
import os
import math

GESTURE_NAME = input(
    "Enter gesture name (THANK_YOU / A / B / C / D / E / F ): "
).strip().upper()

SAMPLES = 500

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_DIR = os.path.join(BASE_DIR, "dataset_normalized")

os.makedirs(DATASET_DIR, exist_ok=True)

file_path = os.path.join(
    DATASET_DIR,
    f"{GESTURE_NAME}.csv"
)

mp_hands = mp.solutions.hands

hands = mp_hands.Hands(
    static_image_mode=False,
    max_num_hands=1,
    min_detection_confidence=0.6,
    min_tracking_confidence=0.6
)

camera = cv2.VideoCapture(0)

if os.path.exists(file_path):
    print("Dataset already exists:", file_path)
    print("Choose another gesture name to avoid overwriting it.")
    raise SystemExit

file = open(file_path, "w", newline="")
writer = csv.writer(file)

header = []

for i in range(21):
    header.append(f"x{i}")
    header.append(f"y{i}")
    header.append(f"z{i}")

header.append("label")

writer.writerow(header)

count = 0

print("================================")
print("SignTalk AI Normalized Dataset")
print("================================")
print("Gesture:", GESTURE_NAME)
print("Samples:", SAMPLES)
print("Press Q to quit")
print()

while count < SAMPLES:

    success, frame = camera.read()

    if not success:
        print("Could not access camera.")
        break

    frame = cv2.flip(frame, 1)

    rgb_frame = cv2.cvtColor(
        frame,
        cv2.COLOR_BGR2RGB
    )

    results = hands.process(rgb_frame)

    if results.multi_hand_landmarks:

        hand = results.multi_hand_landmarks[0]

        landmarks = hand.landmark

        # Wrist = landmark 0
        wrist = landmarks[0]

        normalized = []

        # Find maximum distance from wrist
        max_distance = 0

        for landmark in landmarks:

            dx = landmark.x - wrist.x
            dy = landmark.y - wrist.y
            dz = landmark.z - wrist.z

            distance = math.sqrt(
                dx * dx +
                dy * dy +
                dz * dz
            )

            if distance > max_distance:
                max_distance = distance

        if max_distance > 0:

            for landmark in landmarks:

                x = (landmark.x - wrist.x) / max_distance
                y = (landmark.y - wrist.y) / max_distance
                z = (landmark.z - wrist.z) / max_distance

                normalized.append(x)
                normalized.append(y)
                normalized.append(z)

            normalized.append(GESTURE_NAME)

            writer.writerow(normalized)

            count += 1

        mp.solutions.drawing_utils.draw_landmarks(
            frame,
            hand,
            mp_hands.HAND_CONNECTIONS
        )

    cv2.putText(
        frame,
        f"Gesture: {GESTURE_NAME}",
        (20, 40),
        cv2.FONT_HERSHEY_SIMPLEX,
        1,
        (0, 255, 0),
        2
    )

    cv2.putText(
        frame,
        f"Samples: {count}/{SAMPLES}",
        (20, 80),
        cv2.FONT_HERSHEY_SIMPLEX,
        1,
        (0, 255, 0),
        2
    )

    cv2.imshow(
        "SignTalk AI - Normalized Dataset",
        frame
    )

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

file.close()
camera.release()
cv2.destroyAllWindows()

print()
print("================================")
print("Collection completed!")
print("Saved to:", file_path)
print("Samples:", count)
print("================================")