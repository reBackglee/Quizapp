import { useState, useEffect, useCallback } from "react";
import { questions } from "./questions";
import "./App.css";

function App() {
  const [gameState, setGameState] = useState("start");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(30);
  const [showOptions, setShowOptions] = useState(false);

  const currentQuestion = questions[currentQuestionIndex] || questions[0];

  const handleAnswer = useCallback((selectedOption) => {
    
    const isCorrect = selectedOption === currentQuestion.answer;
    const isEmpty = selectedOption === null;

    const answerRecord = {
      questionId: currentQuestion.id,
      
      questionText: currentQuestion.question,
      userAnswer: selectedOption,
      
      correctAnswer: currentQuestion.answer,
      isCorrect,
      isEmpty,
    };

    setUserAnswers((prev) => [...prev, answerRecord]);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setTimeLeft(30);
      setShowOptions(false);
    } else {
      setGameState("result");
    }
  }, [currentQuestion, currentQuestionIndex]);

  useEffect(() => {
    if (gameState !== "quiz") return;

    const optionsTimer = setTimeout(() => {
      setShowOptions(true);
    }, 4000);

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleAnswer(null);
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearTimeout(optionsTimer);
      clearInterval(timer);
    };
  }, [gameState, currentQuestionIndex, handleAnswer]);

  const startTest = () => {
    setGameState("quiz");
    setCurrentQuestionIndex(0);
    setUserAnswers([]);
    setTimeLeft(30);
    setShowOptions(false);
  };

  const calculateResults = () => {
    const correct = userAnswers.filter((a) => a.isCorrect).length;
    const empty = userAnswers.filter((a) => a.isEmpty).length;
    const wrong = userAnswers.length - correct - empty;
    return { correct, wrong, empty };
  };

  return (
    <div className="container">
      {gameState === "start" && (
        <div className="card start-screen">
          <h1>Bilgi Yarışması</h1>
          <p>
            Bu test 10 sorudan oluşmaktadır. Her soru için 30 saniyeniz vardır.
            Şıklar ilk 4 saniye gizli kalacaktır. Başarılar!
          </p>
          <button onClick={startTest} className="btn-primary">
            Teste Başla
          </button>
        </div>
      )}

      {gameState === "quiz" && (
        <div className="card quiz-screen">
          <div className="header">
            <span>
              Soru {currentQuestionIndex + 1}/{questions.length}
            </span>
            <span className={`timer ${timeLeft <= 5 ? "danger" : ""}`}>
              {timeLeft} sn
            </span>
          </div>
          <div className="question-area">
            {}
            {currentQuestion.media && (
              <img
                src={`/${currentQuestion.media}`}
                alt="Soru Görseli"
                className="q-image"
              />
            )}
            {}
            <h2>{currentQuestion.question}</h2>
          </div>
          <div className="options-area">
            {!showOptions ? (
              <p className="waiting-text">Şıklar yükleniyor...</p>
            ) : (
              currentQuestion.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleAnswer(opt)}
                  className="btn-option"
                >
                  {opt}
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {gameState === "result" && (
        <div className="card result-screen">
          <h1>Sonuçlar</h1>
          <div className="score-summary">
            <div className="score-box correct">
              <span>Doğru</span>
              <strong>{calculateResults().correct}</strong>
            </div>
            <div className="score-box wrong">
              <span>Yanlış</span>
              <strong>{calculateResults().wrong}</strong>
            </div>
            <div className="score-box empty">
              <span>Boş</span>
              <strong>{calculateResults().empty}</strong>
            </div>
          </div>
          <button onClick={() => window.location.reload()} className="btn-primary">
            Tekrarla
          </button>
        </div>
      )}
    </div>
  );
}

export default App;