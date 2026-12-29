'use client';
import {useEffect, useRef, useState} from 'react';
import {speechTranscript} from '../lib/voice-assistant.mjs';

export function VoiceInput({onInsert, disabled=false}) {
  const recognition = useRef(null);
  const watchdog = useRef(null);
  const [supported, setSupported] = useState(null);
  const [phase, setPhase] = useState('idle');
  const [transcript, setTranscript] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    setSupported(Boolean(window.SpeechRecognition || window.webkitSpeechRecognition));
    return () => {
      clearTimeout(watchdog.current);
      const rec = recognition.current;
      recognition.current = null;
      if (rec) { try { rec.abort(); } catch {} }
    };
  }, []);

  function finish(rec, error='', abort=false) {
    if (recognition.current !== rec) return;
    clearTimeout(watchdog.current);
    recognition.current = null;
    if (abort) { try { rec.abort(); } catch {} }
    if (error) setMessage(error);
    setPhase('review');
  }

  function start() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) { setSupported(false); return; }
    const rec = new Recognition();
    recognition.current = rec;
    rec.lang = 'en-IN';
    rec.interimResults = true;
    rec.continuous = true;
    setTranscript('');
    setMessage('');
    setPhase('starting');
    rec.onstart = () => {
      if (recognition.current === rec) {
        clearTimeout(watchdog.current);
        setPhase('listening');
      }
    };
    rec.onresult = event => {
      if (recognition.current === rec) setTranscript(speechTranscript(event.results));
    };
    rec.onerror = event => {
      if (recognition.current !== rec) return;
      const error = event.error === 'not-allowed' || event.error === 'service-not-allowed'
        ? 'Microphone access was denied. You can type or paste your request instead.'
        : event.error === 'audio-capture'
          ? 'No microphone was available. You can type or paste instead.'
          : 'Voice input stopped. Review any transcript below or type your request.';
      finish(rec, error, true);
    };
    rec.onend = () => {
      if (recognition.current !== rec) return;
      finish(rec);
    };
    watchdog.current = setTimeout(() => finish(rec, 'The microphone did not start. You can type or paste instead.', true), 8000);
    try { rec.start(); }
    catch {
      finish(rec, 'Voice input could not start. You can type or paste instead.', true);
    }
  }

  function stop() {
    const rec = recognition.current;
    if (!rec) return;
    clearTimeout(watchdog.current);
    setPhase('stopping');
    watchdog.current = setTimeout(() => finish(rec, '', true), 2000);
    try { rec.stop(); } catch { finish(rec, '', true); }
  }

  function cancel() {
    clearTimeout(watchdog.current);
    const rec = recognition.current;
    recognition.current = null;
    if (rec) { try { rec.abort(); } catch {} }
    setPhase('idle');
    setTranscript('');
    setMessage('');
  }

  return <div className="voiceControl">
    <button type="button" className="textBtn" disabled={disabled || phase !== 'idle' || supported === false}
      onClick={start} aria-expanded={phase !== 'idle'}>◉ Voice input</button>
    {supported === false && <p className="voiceHelp" role="status">Voice input isn't supported in this browser — try Chrome or Edge, or just type/paste instead.</p>}
    {supported && phase !== 'idle' && <section className="voicePanel" aria-label="Voice transcript">
      <h3>Voice transcript</h3>
      <p className="muted">Your browser may use its speech service to transcribe audio. Review the text before inserting it.</p>
      {(phase === 'starting' || phase === 'listening') && <p className="recording" role="status">● {phase === 'starting' ? 'Starting microphone…' : 'Recording'}</p>}
      {phase === 'stopping' && <p role="status">Finishing transcription…</p>}
      {message && <p role="alert">{message}</p>}
      <label htmlFor="voice-transcript">Live transcription</label>
      <textarea id="voice-transcript" value={transcript} readOnly={phase !== 'review'}
        onChange={event => setTranscript(event.target.value)} placeholder="Your transcript will appear here…"/>
      <div className="voiceActions">
        {(phase === 'starting' || phase === 'listening') && <button type="button" className="ghost" onClick={stop}>Stop recording</button>}
        {phase === 'review' && <button type="button" className="primary" disabled={!transcript.trim()}
          onClick={() => { if (onInsert(transcript)) cancel(); }}>Insert transcript</button>}
        <button type="button" className="textBtn" onClick={cancel}>Cancel</button>
      </div>
    </section>}
  </div>;
}
