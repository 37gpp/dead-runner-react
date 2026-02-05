import "./GamePage.css";
import { useState, useEffect } from "react";
import shade1 from "../assets/shade1.png";
import shade2 from "../assets/shade2.png";
import shade3 from "../assets/shade3.png";
import shade4 from "../assets/shade4.png";
import shade5 from "../assets/shade5.png";
import shade6 from "../assets/shade6.png";
import shade7 from "../assets/shade7.png";
import manChar from "../assets/man-char.gif";
import monster from "../assets/monster.png";
import audio from "../assets/audio.mp3";
import jumpButton from "../assets/triangle.png";
import coin from "../assets/reward-Photoroom.png";
import coinSound from "../assets/coin-sound.mp3";
import gameOverSound from "../assets/fail-sound.mp3";
import life from "../assets/life.png";
import diamond from "../assets/diamond.png";

const backgrounds = [
  shade1,
  shade2,
  shade3,
  shade4,
  shade5,
  shade6,
  shade7,
  shade3,
  shade4,
  shade5,
];

function GamePage() {
  const [gameStarted, setGameStarted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [monsterPos, setMonsterPos] = useState(100); // Percentage from left
  const [isJumping, setIsJumping] = useState(false);
  const [coinPos, setCoinPos] = useState(100); // Percentage from left
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [lives, setLives] = useState(3);
  const [status, setStatus] = useState("PRESS START");
  const [diamondPos, setDiamondPos] = useState(100); // Percentage from left
  const [lifePos, setLifePos] = useState(100); // Percentage from left
  const [highScore, setHighScore] = useState(0);

  const triggerJump = () => {
    if (!isJumping && gameStarted && !isPaused) {
      setIsJumping(true);
      setTimeout(() => setIsJumping(false), 600); // Must match your CSS animation duration
    }
  };
  // Handle Jumping
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === "Space") triggerJump();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isJumping, gameStarted, isPaused]); // triggerJump uses these values

  // Monster Movement Logic
  // Monster Movement Logic
  useEffect(() => {
    if (gameStarted && !isPaused) {
      const interval = setInterval(() => {
        setMonsterPos((prev) => {
          if (prev < -10) return 110;
          return prev - 1.5;
        });
      }, 50);
      return () => clearInterval(interval);
    }
  }, [gameStarted, isPaused]);

  // Coin Movement Logic
  useEffect(() => {
    if (gameStarted && !isPaused) {
      const interval = setInterval(() => {
        setCoinPos((prev) => {
          if (prev < -10) return 110;
          return prev - 1.5;
        });
      }, 100);
      return () => clearInterval(interval);
    }
  }, [gameStarted, isPaused]);

  function stopGame() {
    setGameStarted(false);
    setIsPaused(false);
  }
  // Diamond Movement
  useEffect(() => {
    if (gameStarted && !isPaused) {
      const interval = setInterval(() => {
        setDiamondPos((prev) => {
          // If it's off-screen (resetting phase)
          if (prev < -10) {
            // Check if it's in the "decision zone"
            if (prev < -50 && prev > -55) {
              return Math.random() < 0.15 ? 110 : -150;
            }
            return prev + 1.5; // Keep moving toward decision zone
          }
          return prev - 1.5; // Moving down the screen
        });
      }, 50);
      return () => clearInterval(interval);
    }
  }, [gameStarted, isPaused]);

  // Life Movement
  useEffect(() => {
    if (gameStarted && !isPaused) {
      const interval = setInterval(() => {
        setLifePos((prev) => {
          if (prev < -10) {
            // Offset the decision zone from the Diamond's zone
            if (prev < -100 && prev > -105) {
              return Math.random() < 0.05 ? 110 : -300;
            }
            return prev + 1.5;
          }
          return prev - 1.5;
        });
      }, 50);
      return () => clearInterval(interval);
    }
  }, [gameStarted, isPaused]);

  // Collision Detection - FIXED
  useEffect(() => {
    if (!gameStarted || isPaused) return;

    const checkCollision = setInterval(() => {
      if (monsterPos > 5 && monsterPos < 15 && !isJumping) {
        const failSound = new Audio(gameOverSound);
        failSound.play();
        setMonsterPos(110);
        setLives((prev) => {
          const newLives = prev - 1;
          if (newLives <= 0) {
            if (score > highScore) {
              setHighScore(score);
            }
            localStorage.setItem("highScore", JSON.stringify(highScore));
            stopGame();
            setStatus(`Game Over! Score: ${score}`);
          }
          return newLives;
        });
      }

      // Coin Collection
      if (coinPos > 5 && coinPos < 15) {
        setCoinPos(110);
        setCoins((prev) => prev + 1);
        const coinSoundEffect = new Audio(coinSound);
        coinSoundEffect.play();
      }

      setScore((prev) => prev + 1);
    }, 50);

    return () => clearInterval(checkCollision);
  }, [monsterPos, coinPos, isJumping, gameStarted, isPaused]);
  function startGame() {
    console.log("Game started!");
    setGameStarted(true);
    setIsPaused(false);
  }

  function restartGame() {
    setGameStarted(false);
    setIsPaused(false);
    setTimeout(() => setGameStarted(true), 50);
  }

  function pauseGame() {
    setIsPaused(!isPaused);
  }

  return (
    <>
      {gameStarted && <audio src={audio} autoPlay loop />}

      <div className="scoreboard">
        <h2>
          Score: <span id="score">{score}</span>
        </h2>
        <h2>
          Coins: <span id="coins">{coins}</span>
        </h2>
        <h2>
          Lives: <span id="lives">{lives}</span>
        </h2>
        <div className="controls">
          <button onClick={startGame}>Start</button>
          <button onClick={restartGame}>Restart</button>
          <button onClick={pauseGame}>{isPaused ? "Resume" : "Pause"}</button>
          <button onClick={stopGame}>Stop</button>
        </div>
      </div>

      <div className="container">
        {!gameStarted ? (
          <div className="screen">
            <h1>{status}</h1>
          </div>
        ) : (
          <>
            <h2 id="score">{highScore}</h2>
            <div className={`bg-track ${isPaused ? "paused" : ""}`}>
              {backgrounds.map((bg, index) => (
                <div
                  key={index}
                  className="bg-image"
                  style={{ backgroundImage: `url(${bg})` }}
                />
              ))}

              {backgrounds.map((bg, index) => (
                <div
                  key={`dup-${index}`}
                  className="bg-image"
                  style={{ backgroundImage: `url(${bg})` }}
                />
              ))}
            </div>

            <img
              src={manChar}
              alt="main character running"
              className={`main-char ${isJumping ? "jump-animation" : ""}`}
            />
            <img
              src={monster}
              alt="monster"
              className="monster"
              style={{ left: `${monsterPos}%` }}
            />
            <img
              src={coin}
              alt="coin"
              className="coin"
              style={{ left: `${coinPos}%` }}
            />
            <img
              src={life}
              alt="life"
              className="life"
              style={{ left: `${lifePos}%` }}
            />
            <img
              src={diamond}
              alt="diamond"
              className="diamond"
              style={{ left: `${diamondPos}%` }}
            />

            <button className="jump-btn" onClick={triggerJump}>
              <img
                src={jumpButton}
                alt="jump button"
                className="jump-btn-img"
              />
            </button>
          </>
        )}
      </div>
    </>
  );
}

export default GamePage;
