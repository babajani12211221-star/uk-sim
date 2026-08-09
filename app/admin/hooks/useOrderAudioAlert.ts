"use client";

import { useState, useCallback } from "react";

export function useOrderAudioAlert() {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceAlertEnabled, setVoiceAlertEnabled] = useState(true);

  // Web Audio API Ring Chime + AI Voice "New Order Received!" Announcement
  const playNotificationChime = useCallback(
    (orderInfo?: { customerName?: string; package?: string }) => {
      try {
        if (soundEnabled) {
          const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
          if (AudioCtx) {
            const ctx = new AudioCtx();
            const now = ctx.currentTime;

            const osc1 = ctx.createOscillator();
            const gain1 = ctx.createGain();
            osc1.type = "sine";
            osc1.frequency.setValueAtTime(1046.5, now);
            osc1.frequency.exponentialRampToValueAtTime(1318.5, now + 0.12);
            gain1.gain.setValueAtTime(0.25, now);
            gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
            osc1.connect(gain1);
            gain1.connect(ctx.destination);
            osc1.start(now);
            osc1.stop(now + 0.6);

            const osc2 = ctx.createOscillator();
            const gain2 = ctx.createGain();
            osc2.type = "triangle";
            osc2.frequency.setValueAtTime(523.25, now + 0.1);
            osc2.frequency.exponentialRampToValueAtTime(1046.5, now + 0.35);
            gain2.gain.setValueAtTime(0.2, now + 0.1);
            gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
            osc2.connect(gain2);
            gain2.connect(ctx.destination);
            osc2.start(now + 0.1);
            osc2.stop(now + 0.7);
          }
        }

        if (voiceAlertEnabled && "speechSynthesis" in window) {
          window.speechSynthesis.cancel();
          const nameStr = orderInfo?.customerName ? ` from ${orderInfo.customerName}` : "";
          const text = `New Vodafone SIM order received${nameStr}! Please check admin console.`;
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.rate = 1.05;
          utterance.pitch = 1.1;
          utterance.volume = 1.0;
          window.speechSynthesis.speak(utterance);
        }
      } catch (err) {
        console.warn("[Audio Engine] Alert error:", err);
      }
    },
    [soundEnabled, voiceAlertEnabled]
  );

  return {
    playNotificationChime,
    soundEnabled,
    setSoundEnabled,
    voiceAlertEnabled,
    setVoiceAlertEnabled,
  };
}
