import { useEffect, useState } from "react";

const WORDS = ["discipline", "consistency"];

const TYPING_SPEED = 90;
const DELETING_SPEED = 50;
const HOLD_TIME = 1200;
const PAUSE_TIME = 300;

export default function RotatingWords({ words = WORDS }) {
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState("");
  const [phase, setPhase] = useState("typing");

  useEffect(() => {
    const currentWord = words[wordIndex];
    let timeoutId;

    if (phase === "typing") {
      if (text.length < currentWord.length) {
        timeoutId = setTimeout(() => {
          setText(currentWord.slice(0, text.length + 1));
        }, TYPING_SPEED);
      } else {
        timeoutId = setTimeout(() => setPhase("deleting"), HOLD_TIME);
      }
    } else if (phase === "deleting") {
      if (text.length > 0) {
        timeoutId = setTimeout(() => {
          setText(text.slice(0, -1));
        }, DELETING_SPEED);
      } else {
        timeoutId = setTimeout(() => {
          setWordIndex((i) => (i + 1) % words.length);
          setPhase("typing");
        }, PAUSE_TIME);
      }
    }

    return () => clearTimeout(timeoutId);
  }, [text, phase, wordIndex, words]);

  return (
    <h1 className="login-title">
      <span className="accent rotating-word">
        {text}
        <span className="typing-cursor">|</span>
      </span>
    </h1>
  );
}
