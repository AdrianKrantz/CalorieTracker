'use strict';

/* ---------- voice input for meal descriptions ---------- */

let activeVoice = null;

function voiceRecognitionCtor() {
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function setMicState(button, listening) {
  button.classList.toggle('listening', listening);
  button.setAttribute('aria-pressed', listening ? 'true' : 'false');
  const label = button.dataset.voiceLabel || button.getAttribute('aria-label') || 'Dictate';
  button.setAttribute('aria-label', listening ? `${label} — listening` : label);
}

function stopVoiceInput() {
  if (!activeVoice) return;
  const session = activeVoice;
  session.cancelled = true;
  activeVoice = null;
  try {
    session.recognition.stop();
  } catch {
    try {
      session.recognition.abort();
    } catch {
      /* ignore */
    }
  }
  setMicState(session.button, false);
}

function startVoiceInput(button) {
  const Ctor = voiceRecognitionCtor();
  if (!Ctor) {
    toast("Voice input isn't supported in this browser — type instead.");
    return;
  }
  const targetId = button.dataset.voiceTarget;
  const input = targetId ? document.getElementById(targetId) : null;
  if (!input) return;
  if (activeVoice && activeVoice.button === button) {
    stopVoiceInput();
    return;
  }
  stopVoiceInput();
  if (!button.dataset.voiceLabel) {
    button.dataset.voiceLabel = button.getAttribute('aria-label') || 'Dictate';
  }

  const recognition = new Ctor();
  recognition.lang = navigator.language || 'en-US';
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;
  const separator = button.dataset.voiceSeparator !== undefined ? button.dataset.voiceSeparator : ' ';
  const baseValue = input.value;
  const session = { recognition, button, transcript: '', cancelled: false };
  activeVoice = session;
  setMicState(button, true);

  const cleanup = () => {
    if (activeVoice === session) activeVoice = null;
    setMicState(button, false);
  };

  recognition.onresult = (event) => {
    const results = event && event.results ? event.results : [];
    let transcript = '';
    for (let i = 0; i < results.length; i += 1) {
      const result = results[i];
      const alternative = result && (result[0] || result);
      if (alternative && typeof alternative.transcript === 'string') transcript += alternative.transcript;
    }
    transcript = transcript.trim();
    if (!transcript) return;
    session.transcript = transcript;
    const glue = baseValue && !/\s$/.test(baseValue) ? separator : '';
    input.value = `${baseValue}${glue}${transcript}`;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };

  recognition.onerror = (event) => {
    const code = event && event.error;
    if (code === 'not-allowed' || code === 'service-not-allowed') {
      toast('Microphone permission is needed for voice input.');
    } else if (code === 'no-speech') {
      toast("Didn't catch that — try again.");
    } else if (code && code !== 'aborted') {
      toast("Voice input didn't work — try again.");
    }
  };

  recognition.onend = () => {
    const completed = !session.cancelled && Boolean(session.transcript);
    cleanup();
    if (completed) {
      input.dispatchEvent(new CustomEvent('voice:complete', { bubbles: true, detail: { targetId } }));
    }
  };

  try {
    recognition.start();
  } catch {
    cleanup();
    toast("Voice input didn't work — try again.");
  }
}

function setupVoiceInputs() {
  const supported = Boolean(voiceRecognitionCtor());
  document.querySelectorAll('[data-voice-target]').forEach((button) => {
    button.hidden = !supported;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => startVoiceInput(button));
  });
  document.querySelectorAll('dialog').forEach((dialog) => dialog.addEventListener('close', stopVoiceInput));
}
