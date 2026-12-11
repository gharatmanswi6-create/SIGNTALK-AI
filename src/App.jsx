import { useRef, useState } from "react";
import "./App.css";
import { createHandDetector } from "./handDetector";
import { predictGesture } from "./modelPredictor";

function App() {
  const videoRef = useRef(null);
  const predictionHistory = useRef([]);

  const [cameraStarted, setCameraStarted] = useState(false);
  const [handDetected, setHandDetected] = useState(false);
  const [landmarkCount, setLandmarkCount] = useState(0);

  const [detectedGesture, setDetectedGesture] =
    useState("Waiting...");

  const [confidence, setConfidence] = useState(0);

  const [staffResponse, setStaffResponse] = useState(
    "Staff response will appear here..."
  );

  const [listening, setListening] = useState(false);

  const [conversation, setConversation] = useState([]);

  // ==============================
  // SPEAK DETECTED GESTURE
  // ==============================

  const speakGesture = () => {
    if (
      !detectedGesture ||
      detectedGesture === "Waiting..." ||
      detectedGesture === "Waiting for hand..."
    ) {
      return;
    }

    const speech = new SpeechSynthesisUtterance(
      detectedGesture.replace("_", " ")
    );

    speech.lang = "en-IN";
    speech.rate = 0.9;
    speech.pitch = 1;

    setConversation((previous) => [
      ...previous,
      {
        sender: "User",
        message: detectedGesture,
      },
    ]);

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
  };

  // ==============================
  // START CAMERA + AI
  // ==============================

  const startCamera = async () => {
    try {
      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: true,
        });

      videoRef.current.srcObject = stream;

      await videoRef.current.play();

      setCameraStarted(true);

      console.log("Camera started");

      // Load MediaPipe
      const detector = await createHandDetector();

      console.log("MediaPipe loaded");

      // Load normalized Random Forest model
      const response = await fetch(
        "/models/gesture_model_normalized.json"
      );

      const loadedModel = await response.json();

      console.log("Gesture model loaded");

      let lastVideoTime = -1;

      const detectHand = () => {
        const video = videoRef.current;

        if (!video) {
          requestAnimationFrame(detectHand);
          return;
        }

        if (
          video.readyState >= 2 &&
          video.currentTime !== lastVideoTime
        ) {
          lastVideoTime = video.currentTime;

          try {
            const results =
              detector.detectForVideo(
                video,
                performance.now()
              );

            // ==============================
            // HAND DETECTED
            // ==============================

            if (
              results.landmarks &&
              results.landmarks.length > 0
            ) {
              setHandDetected(true);

              const landmarks =
                results.landmarks[0];

              setLandmarkCount(
                landmarks.length
              );

              // ==============================
              // NORMALIZE LANDMARKS
              // ==============================

              const features = [];

              const wrist = landmarks[0];

              let maxDistance = 0;

              for (const landmark of landmarks) {
                const dx =
                  landmark.x - wrist.x;

                const dy =
                  landmark.y - wrist.y;

                const dz =
                  landmark.z - wrist.z;

                const distance =
                  Math.sqrt(
                    dx * dx +
                      dy * dy +
                      dz * dz
                  );

                if (
                  distance > maxDistance
                ) {
                  maxDistance = distance;
                }
              }

              if (maxDistance > 0) {
                for (const landmark of landmarks) {
                  const x =
                    (landmark.x - wrist.x) /
                    maxDistance;

                  const y =
                    (landmark.y - wrist.y) /
                    maxDistance;

                  const z =
                    (landmark.z - wrist.z) /
                    maxDistance;

                  features.push(x);
                  features.push(y);
                  features.push(z);
                }
              }

              // ==============================
              // AI PREDICTION
              // ==============================

              const prediction =
                predictGesture(
                  loadedModel,
                  features
                );

              // ==============================
              // TEMPORAL SMOOTHING
              // ==============================

              predictionHistory.current.push(
                prediction.gesture
              );

              if (
                predictionHistory.current.length >
                5
              ) {
                predictionHistory.current.shift();
              }

              const counts = {};

              for (
                const gesture of
                predictionHistory.current
              ) {
                counts[gesture] =
                  (counts[gesture] || 0) + 1;
              }

              let stableGesture =
                prediction.gesture;

              let highestCount = 0;

              for (
                const gesture in counts
              ) {
                if (
                  counts[gesture] >
                  highestCount
                ) {
                  highestCount =
                    counts[gesture];

                  stableGesture =
                    gesture;
                }
              }

              if (highestCount >= 3) {
                setDetectedGesture(
                  stableGesture
                );

                setConfidence(
                  prediction.confidence
                );
              }

              console.log(
                "Prediction:",
                prediction.gesture,
                "Confidence:",
                prediction.confidence
              );
            }

            // ==============================
            // NO HAND
            // ==============================

            else {
              setHandDetected(false);

              setLandmarkCount(0);

              setDetectedGesture(
                "Waiting for hand..."
              );

              setConfidence(0);

              predictionHistory.current = [];
            }
          } catch (error) {
            console.error(
              "Hand detection error:",
              error
            );
          }
        }

        requestAnimationFrame(
          detectHand
        );
      };

      detectHand();
    } catch (error) {
      console.error(
        "Camera or MediaPipe error:",
        error
      );

      alert(
        "Could not start the camera or hand detection."
      );
    }
  };

  // ==============================
  // STAFF VOICE → TEXT
  // ==============================

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(
        "Speech recognition is not supported. Please use Google Chrome."
      );

      return;
    }

    const recognition =
      new SpeechRecognition();

    recognition.lang = "en-IN";

    recognition.continuous = false;

    recognition.interimResults = false;

    recognition.onstart = () => {
      setListening(true);

      setStaffResponse(
        "Listening..."
      );

      console.log(
        "Listening started"
      );
    };

    recognition.onresult = (event) => {
      const transcript =
        event.results[0][0]
          .transcript;

      setStaffResponse(
        transcript
      );

      setConversation(
        (previous) => [
          ...previous,
          {
            sender: "Staff",
            message: transcript,
          },
        ]
      );

      console.log(
        "Staff said:",
        transcript
      );
    };

    recognition.onerror = (event) => {
      console.error(
        "Speech recognition error:",
        event.error
      );

      setStaffResponse(
        "Could not understand the speech."
      );
    };

    recognition.onend = () => {
      setListening(false);

      console.log(
        "Listening ended"
      );
    };

    recognition.start();
  };

  // ==============================
  // USER INTERFACE
  // ==============================

  return (
    <div className="app">

      {/* ==========================
          HEADER
      ========================== */}

      <header className="header">

        <div className="header-content">

          <div className="logo-area">

            <div className="logo-icon">
              🤝
            </div>

            <div>
              <h1>
                SignTalk AI
              </h1>

              <p>
                Communication made easier
                for everyone
              </p>
            </div>

          </div>

          <div className="system-status">

            <span
              className={`status-dot ${
                cameraStarted
                  ? "active"
                  : ""
              }`}
            ></span>

            {cameraStarted
              ? "System Ready"
              : "Ready to Start"}

          </div>

        </div>

      </header>


      <main className="main-content">

        {/* ==========================
            WELCOME SECTION
        ========================== */}

        <section className="welcome-section">

          <div>

            <span className="welcome-label">
              WELCOME TO SIGNTALK AI
            </span>

            <h2>
              Let's communicate
              <br />

              <span>
                without barriers.
              </span>
            </h2>

            <p>
              Show a gesture to the camera
              and SignTalk AI will recognize
              it and speak it aloud.
            </p>

          </div>

          <div className="welcome-icon">
            💬
          </div>

        </section>


        {/* ==========================
            CAMERA + DETECTION
        ========================== */}

        <div className="communication-grid">

          {/* CAMERA */}

          <section className="card camera-section">

            <div className="card-header">

              <div>

                <span className="section-label">
                  STEP 01
                </span>

                <h2>
                  Show your sign
                </h2>

              </div>

              <div
                className={`live-status ${
                  handDetected
                    ? "detected"
                    : ""
                }`}
              >

                <span></span>

                {handDetected
                  ? "Hand detected"
                  : "Waiting"}

              </div>

            </div>


            <div className="camera-box">

              {!cameraStarted && (

                <div className="camera-placeholder">

                  <div className="camera-placeholder-icon">
                    📷
                  </div>

                  <h3>
                    Camera is ready
                  </h3>

                  <p>
                    Start the camera and
                    show your hand in
                    front of it.
                  </p>

                </div>

              )}

              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="camera-video"
              />

              {cameraStarted &&
                handDetected && (

                  <div className="camera-overlay">

                    <span>
                      ✓ Hand detected
                    </span>

                  </div>

                )}

            </div>


            <button
              className="primary-button camera-button"
              onClick={startCamera}
            >
              {cameraStarted
                ? "✓ Camera Running"
                : "▶ Start Camera"}
            </button>

          </section>


          {/* DETECTED SIGN */}

          <section className="card translation-section">

            <div className="card-header">

              <div>

                <span className="section-label">
                  STEP 02
                </span>

                <h2>
                  Detected sign
                </h2>

              </div>

              <div className="ai-badge">
                AI
              </div>

            </div>


            <div className="gesture-result">

              <span className="result-small-label">
                I SEE
              </span>

              <div className="result-text">

                {handDetected
                  ? detectedGesture
                  : "—"}

              </div>

              {!handDetected && (

                <p className="result-hint">
                  Show your hand to begin
                </p>

              )}

            </div>


            {/* CONFIDENCE */}

            <div className="confidence-area">

              <div className="confidence-header">

                <span>
                  Recognition confidence
                </span>

                <strong>
                  {(
                    confidence * 100
                  ).toFixed(1)}
                  %
                </strong>

              </div>

              <div className="confidence-bar">

                <div
                  className="confidence-fill"
                  style={{
                    width: `${
                      confidence * 100
                    }%`,
                  }}
                ></div>

              </div>

            </div>


            {/* LANDMARK COUNT */}

            <div className="landmark-info">

              <span>
                Hand landmarks
              </span>

              <strong>
                {landmarkCount}/21
              </strong>

            </div>


            {/* SPEAK BUTTON */}

            <button
              className="speak-button"
              onClick={speakGesture}
              disabled={!handDetected}
            >

              <span>
                🔊
              </span>

              Speak this sign

            </button>

          </section>

        </div>


        {/* ==========================
            STAFF RESPONSE
        ========================== */}

        <section className="card staff-section">

          <div className="card-header">

            <div>

              <span className="section-label">
                STEP 03
              </span>

              <h2>
                Staff response
              </h2>

            </div>

            <div className="voice-icon">
              🎤
            </div>

          </div>


          <div
            className={`response-box ${
              listening
                ? "listening"
                : ""
            }`}
          >

            <div className="response-avatar">

              {listening
                ? "🎙️"
                : "👨‍💼"}

            </div>

            <div className="response-content">

              <span>

                {listening
                  ? "LISTENING..."
                  : "STAFF MESSAGE"}

              </span>

              <p>
                {staffResponse}
              </p>

            </div>

          </div>


          <button
            className="listen-button"
            onClick={startListening}
          >

            {listening
              ? "🎤 Listening..."
              : "🎤 Listen to Staff"}

          </button>

        </section>


        {/* ==========================
            CONVERSATION
        ========================== */}

        <section className="card conversation-section">

          <div className="card-header">

            <div>

              <span className="section-label">
                CONVERSATION
              </span>

              <h2>
                Communication history
              </h2>

            </div>

            <div className="message-count">
              {conversation.length}
            </div>

          </div>


          <div className="conversation-box">

            {conversation.length === 0 ? (

              <div className="empty-conversation">

                <div>
                  💬
                </div>

                <h3>
                  No messages yet
                </h3>

                <p>
                  Your conversation will
                  appear here.
                </p>

              </div>

            ) : (

              conversation.map(
                (item, index) => (

                  <div
                    key={index}
                    className={`conversation-message ${
                      item.sender ===
                      "User"
                        ? "user-message"
                        : "staff-message"
                    }`}
                  >

                    <div className="message-avatar">

                      {item.sender ===
                      "User"
                        ? "🧑"
                        : "👨‍💼"}

                    </div>

                    <div className="message-content">

                      <span>

                        {item.sender ===
                        "User"
                          ? "You"
                          : "Staff"}

                      </span>

                      <p>
                        {item.message}
                      </p>

                    </div>

                  </div>

                )
              )

            )}

          </div>

        </section>


        {/* ==========================
            GESTURE GUIDE
        ========================== */}

        <section className="gesture-guide">

          <div className="guide-heading">

            <div>

              <span className="section-label">
                QUICK GUIDE
              </span>

              <h2>
                Gestures you can try
              </h2>

            </div>

            <p>
              Try holding each gesture
              clearly in front of the
              camera.
            </p>

          </div>


          <div className="gesture-cards">

            <div className="gesture-card">

              <div className="gesture-emoji">
                👋
              </div>

              <strong>
                HELLO
              </strong>

              <span>
                Greeting
              </span>

            </div>


            <div className="gesture-card">

              <div className="gesture-emoji">
                👍
              </div>

              <strong>
                YES
              </strong>

              <span>
                Agreement
              </span>

            </div>


            <div className="gesture-card">

              <div className="gesture-emoji">
                👎
              </div>

              <strong>
                NO
              </strong>

              <span>
                Disagreement
              </span>

            </div>


            <div className="gesture-card">

              <div className="gesture-emoji">
                🫰
              </div>

              <strong>
                LOVE
              </strong>

              <span>
                Custom gesture
              </span>

            </div>

          </div>

        </section>


        {/* ==========================
            HOW IT WORKS
        ========================== */}

        <section className="how-section">

          <div className="how-item">

            <div className="how-number">
              1
            </div>

            <div>

              <strong>
                Show a gesture
              </strong>

              <p>
                The camera captures
                your hand.
              </p>

            </div>

          </div>


          <div className="how-arrow">
            →
          </div>


          <div className="how-item">

            <div className="how-number">
              2
            </div>

            <div>

              <strong>
                AI recognizes it
              </strong>

              <p>
                Hand landmarks are
                analyzed locally.
              </p>

            </div>

          </div>


          <div className="how-arrow">
            →
          </div>


          <div className="how-item">

            <div className="how-number">
              3
            </div>

            <div>

              <strong>
                Communication
              </strong>

              <p>
                The result becomes
                speech.
              </p>

            </div>

          </div>

        </section>

      </main>


      {/* ==========================
          FOOTER
      ========================== */}

      <footer className="footer">

        <p>

          SignTalk AI

          <span>
            •
          </span>

          Accessible Communication
          Technology

        </p>

        <p>
          Built with React, MediaPipe & AI
        </p>

      </footer>

    </div>
  );
}

export default App;