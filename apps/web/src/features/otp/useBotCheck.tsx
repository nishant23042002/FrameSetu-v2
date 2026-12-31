"use client";

import { Turnstile } from "@marsidev/react-turnstile";
import { useState } from "react";

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export function useBotCheck(action: "customer" | "creator" | "contact" | "enquiry") {
  const [token, setToken] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  function reset() {
    setToken("");
    setFailed(false);
    setAttempt(value => value + 1);
  }
  return {
    ready: !siteKey || !!token,
    take() {
      if (!siteKey) return;
      reset();
      return token;
    },
    widget: siteKey ? (
      <div>
        <Turnstile key={attempt} siteKey={siteKey} options={{ action, theme: "auto", size: "flexible", appearance: "interaction-only" }}
          onSuccess={value => { setToken(value); setFailed(false); }}
          onExpire={() => setToken("")} onError={() => { setToken(""); setFailed(true); }} />
        {failed && <button type="button" onClick={reset}>Retry security check</button>}
      </div>
    ) : null,
  };
}
