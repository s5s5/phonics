import { useEffect, useRef } from "react";

const PREFERRED_VOICES = ["samantha", "google us"];

const useVoiceSelector = (setVoice: (voice: SpeechSynthesisVoice) => void) => {
  const isAutoSet = useRef(false);

  useEffect(() => {
    const synth = window.speechSynthesis;

    const select = () => {
      if (isAutoSet.current) {
        return;
      }
      const voices = synth.getVoices();
      if (voices.length === 0) {
        return;
      }
      const index = voices.findIndex(({ name }) =>
        PREFERRED_VOICES.some((voice) => name.toLowerCase().includes(voice)),
      );

      isAutoSet.current = true;
      setVoice(voices[index === -1 ? 0 : index]);
    };

    select();
    // Voices often load asynchronously; retry when the list becomes available
    synth.addEventListener?.("voiceschanged", select);
    return () => synth.removeEventListener?.("voiceschanged", select);
  }, [setVoice]);
};

export default useVoiceSelector;
