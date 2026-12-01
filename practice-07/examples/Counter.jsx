import React, { useState } from "react";

export default function Counter({ step = 1 }) {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(previous => previous + step)}>{count}</button>;
}
