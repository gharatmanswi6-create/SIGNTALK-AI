# SignTalk AI – Real-Time Accessible Sign Language Translator

**An AI-powered web application designed to make communication easier between sign language users and hearing individuals.**

## About the Project

SignTalk AI is a real-time sign language translation web application that uses a webcam and machine learning to recognize hand gestures and convert them into readable text and speech.

The project aims to support communication at public service locations such as hospitals, banks, and other customer service counters.

## Problem Statement

People with hearing or speech impairments may face communication barriers when interacting with individuals who do not understand sign language.

SignTalk AI aims to reduce this communication gap through gesture recognition and speech technologies.

## Objectives

- Recognize hand gestures using a webcam.
- Translate recognized gestures into text.
- Convert recognized text into speech.
- Support voice-to-text communication.
- Provide a simple and accessible user interface.
- Explore applications in hospitals and banking environments.

## Key Features

- **Real-Time Hand Detection:** Uses the webcam to detect hand landmarks.
- **Gesture Recognition:** Identifies trained hand gestures using a machine learning model.
- **Text-to-Speech:** Converts recognized gestures into spoken words.
- **Speech-to-Text:** Converts spoken responses into text.
- **Conversation History:** Displays communication history.
- **Public-Service Counter Mode:** Designed around communication scenarios in hospitals and banks.

## Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| JavaScript | Application logic |
| HTML5 | Web structure |
| CSS3 | User interface styling |
| MediaPipe | Hand landmark detection |
| TensorFlow.js | Machine learning integration |
| Web Speech API | Speech recognition and speech synthesis |
| Vite | Development and build tool |
| Git & GitHub | Version control |

## How It Works

1. The user opens the application.
2. The webcam captures hand movements.
3. MediaPipe detects hand landmarks.
4. The gesture recognition model predicts the gesture.
5. The application displays the recognized text.
6. Text-to-speech can convert the result into audio.
7. The other person can respond using speech-to-text.

## Project Structure

```text
SIGNTALK-AI/
├── dataset/
├── public/
├── src/
├── training/
├── package.json
├── package-lock.json
├── README.md
└── vite.config.js
```

## Installation and Execution

**Prerequisites:**
- Node.js
- npm
- A webcam-enabled computer
- Git

**Step 1: Clone the repository**

```bash
git clone https://github.com/gharatmanswi6-create/SIGNTALK-AI.git
```

**Step 2: Open the project folder**

```bash
cd SIGNTALK-AI
```

**Step 3: Install dependencies**

```bash
npm install
```

**Step 4: Start the development server**

```bash
npm run dev
```

**Step 5:** Open the local URL displayed in your terminal and allow webcam access.

## Future Scope

- Expand the gesture vocabulary.
- Improve recognition accuracy in different lighting conditions.
- Support additional sign languages.
- Develop a mobile application.
- Improve accessibility and public-service integration.

## Project Information

**Project Name:** SignTalk AI  
**Project Type:** Artificial Intelligence / Web Development  
**Application:** Real-Time Accessible Sign Language Translator  
**GitHub Repository:** https://github.com/gharatmanswi6-create/SIGNTALK-AI

---

*SignTalk AI – Bridging the communication gap through technology.*
