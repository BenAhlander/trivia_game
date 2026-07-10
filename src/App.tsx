import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import HomeScreen from './screens/HomeScreen';
import GameScreen from './screens/GameScreen';
import ResultsScreen from './screens/ResultsScreen';
import DailyScreen from './screens/DailyScreen';
import BadgesScreen from './screens/BadgesScreen';
import SettingsScreen from './screens/SettingsScreen';
import ToastLayer from './components/ui/Toast';
import { sound } from './audio/soundEngine';
import { useProfileStore } from './stores/profileStore';
import { useReducedMotionPref } from './hooks/useReducedMotionPref';

export default function App() {
  const soundOn = useProfileStore((s) => s.settings.sound);
  const reducedMotion = useReducedMotionPref();

  useEffect(() => {
    sound.setEnabled(soundOn);
  }, [soundOn]);

  // §4.4 — unlock the AudioContext on the first user gesture.
  useEffect(() => {
    const unlock = () => sound.unlock();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <div className={reducedMotion ? 'reduce-motion' : undefined}>
        {/* Ambient background blobs (§4.1) */}
        <div aria-hidden="true">
          <div
            className="blob animate-drift h-72 w-72 bg-[#FF2E93]"
            style={{ top: '-4rem', left: '-4rem' }}
          />
          <div
            className="blob animate-drift h-80 w-80 bg-[#00E5FF]"
            style={{ bottom: '-6rem', right: '-5rem', animationDelay: '-6s' }}
          />
          <div
            className="blob animate-drift h-64 w-64 bg-[#B14CFF]"
            style={{ top: '40%', left: '60%', animationDelay: '-12s' }}
          />
        </div>
        <div className="relative z-10 min-h-screen">
          <Routes>
            <Route path="/" element={<HomeScreen />} />
            <Route path="/play" element={<GameScreen />} />
            <Route path="/results" element={<ResultsScreen />} />
            <Route path="/daily" element={<DailyScreen />} />
            <Route path="/badges" element={<BadgesScreen />} />
            <Route path="/settings" element={<SettingsScreen />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <ToastLayer />
      </div>
    </MotionConfig>
  );
}
