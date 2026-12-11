import cv2
import mediapipe as mp
import csv
import os

GESTURE_NAME = "HELP"
SAMPLES = 300

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_DIR = os.path.join(BASE_DIR, "dataset")

os.makedirs(DATASET_DIR, exist_ok=True)

file_path = os.path.join(
    DATASET_DIR,
    f"{GESTURE_NAME}.csv"
)

mp_hands = mp.solutions.hands

hands = mp_hands.Hands(
    static_image_mode=False,
    max_num_hands=1,
    min_detection_confidence=0.5,
    min_tracking_confidence=0.5
)

camera = cv2.VideoCapture(0)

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

print("SignTalk AI Dataset Collector")
print("Gesture:", GESTURE_NAME)
print("Samples:", SAMPLES)
print("Press Q to quit")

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

        row = []

        for landmark in hand.landmark:
            row.append(landmark.x)
            row.append(landmark.y)
            row.append(landmark.z)

        row.append(GESTURE_NAME)

        writer.writerow(row)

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
        "SignTalk AI - Dataset Collector",
        frame
    )

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

file.close()
camera.release()
cv2.destroyAllWindows()

print("Dataset collection completed!")
print("Saved to:", file_path)
print("Samples collected:", count)