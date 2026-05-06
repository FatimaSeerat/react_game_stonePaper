import { useState, useEffect, useRef } from "react";
import "./App.css";

const CHOICES = [
  { id: "rock", label: "Rock", emoji: "🪨", beats: "scissors" },
  { id: "paper", label: "Paper", emoji: "📄", beats: "rock" },
  { id: "scissors", label: "Scissors", emoji: "✂️", beats: "paper" },
];

const getResult = (player, computer) => {
  if (player === computer) return "tie";
  const choice = CHOICES.find((c) => c.id === player);
  return choice.beats === computer ? "win" : "lose";
};

const getRandomChoice = () => CHOICES[Math.floor(Math.random() * 3)];

export default function App() {
  const [screen, setScreen] = useState("name");
  const [playerName, setPlayerName] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [nameError, setNameError] = useState(false);
  const [playerScore, setPlayerScore] = useState(0);
  const [compScore, setCompScore] = useState(0);
  const [playerChoice, setPlayerChoice] = useState(null);
  const [compChoice, setCompChoice] = useState(null);
  const [roundResult, setRoundResult] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [shake, setShake] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (screen === "name" && inputRef.current) inputRef.current.focus();
  }, [screen]);

  const handleNameSubmit = () => {
    if (!nameInput.trim()) {
      setNameError(true);
      setShake(true);
      setTimeout(() => { setNameError(false); setShake(false); }, 1500);
      return;
    }
    setPlayerName(nameInput.trim());
    setScreen("game");
  };

  const handleKeyDown = (e) => { if (e.key === "Enter") handleNameSubmit(); };

  const handleChoice = (choice) => {
    if (isAnimating) return;
    setIsAnimating(true);
    setRoundResult(null);
    const comp = getRandomChoice();
    setPlayerChoice(choice);
    setCompChoice(comp);
    setTimeout(() => {
      const result = getResult(choice.id, comp.id);
      setRoundResult(result);
      if (result === "win") setPlayerScore((s) => s + 1);
      else if (result === "lose") setCompScore((s) => s + 1);
      setTimeout(() => {
        setIsAnimating(false);
        setPlayerChoice(null);
        setCompChoice(null);
        setRoundResult(null);
      }, 1800);
    }, 700);
  };

  const handleReplay = () => {
    setPlayerScore(0); setCompScore(0);
    setPlayerChoice(null); setCompChoice(null);
    setRoundResult(null); setNameInput(""); setPlayerName("");
    setScreen("name");
  };

  const finalResult = () => {
    if (playerScore > compScore) return { text: "You Win! 🏆", cls: "final-win" };
    if (playerScore < compScore) return { text: "You Lose! 💀", cls: "final-lose" };
    return { text: "It's a Tie! 🤝", cls: "final-tie" };
  };

  const displayPlayerChoice = playerChoice || { emoji: "🪨", label: "Rock" };
  const displayCompChoice = compChoice || { emoji: "🪨", label: "Rock" };

  return (
    <div className="app-bg">
      <div className="stars" aria-hidden="true">
        {[...Array(60)].map((_, i) => (
          <span key={i} className="star" style={{
            left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 4}s`,
            width: `${Math.random() * 3 + 1}px`, height: `${Math.random() * 3 + 1}px`,
          }} />
        ))}
      </div>

      {screen === "name" && (
        <div className="overlay">
          <div className={`modal ${shake ? "shake" : ""}`}>
            <div className="modal-header">
              <span className="modal-icon">🎮</span>
              <h2>Welcome, Player!</h2>
              <p>Enter your name to begin</p>
            </div>
            <div className="modal-body">
              <input ref={inputRef} type="text" className={`name-input ${nameError ? "input-error" : ""}`}
                placeholder="Your name..." value={nameInput}
                onChange={(e) => setNameInput(e.target.value)} onKeyDown={handleKeyDown} maxLength={16} />
              {nameError && <p className="error-msg">⚠️ Name cannot be empty!</p>}
              <button className="btn-primary" onClick={handleNameSubmit}>Let's Play!</button>
            </div>
          </div>
        </div>
      )}

      {screen === "quit" && (
        <div className="overlay">
          <div className="modal">
            <div className="modal-header quit-header">
              <span className="modal-icon">❓</span>
              <h2>Quit Game?</h2>
              <p>Are you sure you want to end?</p>
            </div>
            <div className="modal-body btn-row">
              <button className="btn-danger" onClick={() => setScreen("result")}>Yes, Quit</button>
              <button className="btn-secondary" onClick={() => setScreen("game")}>Keep Playing</button>
            </div>
          </div>
        </div>
      )}

      {screen === "result" && (
        <div className="overlay">
          <div className={`modal result-modal ${finalResult().cls}`}>
            <div className="modal-header">
              <h2 className="result-title">{finalResult().text}</h2>
            </div>
            <div className="modal-body">
              <div className="final-scores">
                <div className="final-score-item">
                  <span className="fs-label">{playerName}</span>
                  <span className="fs-value player-color">{playerScore}</span>
                </div>
                <div className="vs-divider">VS</div>
                <div className="final-score-item">
                  <span className="fs-label">Computer</span>
                  <span className="fs-value comp-color">{compScore}</span>
                </div>
              </div>
              <button className="btn-primary replay-btn" onClick={handleReplay}>🔄 Play Again</button>
            </div>
          </div>
        </div>
      )}

      <div className="game-wrapper">
        <header className="game-header">
          <div className="header-title">
            <h1>Rock Paper Scissors</h1>
            <p className="subtitle">Challenge the Computer</p>
          </div>
          <button className="quit-btn" onClick={() => setScreen("quit")} title="Quit Game">✕</button>
        </header>

        <div className="scoreboard">
          <div className="score-card player-card">
            <span className="score-name">{playerName || "Player"}</span>
            <span className="score-num player-color">{playerScore}</span>
          </div>
          <div className="score-divider">
            <span className={`status-badge ${roundResult ? `status-${roundResult}` : ""}`}>
              {roundResult === "win" && "🎉 You Win!"}
              {roundResult === "lose" && "😢 You Lose!"}
              {roundResult === "tie" && "🤝 Tie!"}
              {!roundResult && "VS"}
            </span>
          </div>
          <div className="score-card comp-card">
            <span className="score-name">Computer</span>
            <span className="score-num comp-color">{compScore}</span>
          </div>
        </div>

        <div className="arena">
          <div className={`fighter fighter-left ${isAnimating ? "bounce-left" : ""}`}>
            <div className={`choice-display ${playerChoice ? "chosen" : ""}`}>
              <span className="choice-emoji">{displayPlayerChoice.emoji}</span>
            </div>
            <span className="fighter-label">{playerName || "Player"}</span>
          </div>
          <div className="arena-vs">⚔️</div>
          <div className={`fighter fighter-right ${isAnimating ? "bounce-right" : ""}`}>
            <div className={`choice-display comp-choice ${compChoice ? "chosen" : ""}`}>
              <span className="choice-emoji">{displayCompChoice.emoji}</span>
            </div>
            <span className="fighter-label">Computer</span>
          </div>
        </div>

        <div className="choices-section">
          <p className="pick-label">Choose your weapon</p>
          <div className="choices-row">
            {CHOICES.map((choice) => (
              <button key={choice.id}
                className={`choice-btn ${isAnimating ? "disabled" : ""} ${playerChoice?.id === choice.id ? "selected" : ""}`}
                onClick={() => handleChoice(choice)} disabled={isAnimating} title={choice.label}>
                <span className="choice-btn-emoji">{choice.emoji}</span>
                <span className="choice-btn-label">{choice.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
