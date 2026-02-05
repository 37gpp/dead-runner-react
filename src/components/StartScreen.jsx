import "./StartScreen.css";

function StartScreen({ onStart }) {
  return (
    <div className="start-screen">
      <h1 className="game-title">Dead Runner</h1>

      <button className="start-button" onClick={onStart}>
        Start Game
      </button>
    </div>
  );
}

export default StartScreen;
