import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { dateSeed, todayKey } from '../engine/rng';
import { useGameStore } from '../stores/gameStore';
import { useProfileStore } from '../stores/profileStore';

/** §5.1 — /daily is shareable: it kicks off today's mix and joins the game flow. */
export default function DailyScreen() {
  const navigate = useNavigate();

  useEffect(() => {
    const dateKey = todayKey();
    void useGameStore.getState().prepareRun({
      categoryId: 'all',
      durationSec: 60,
      mode: 'daily',
      seed: dateSeed(dateKey),
      dateKey,
      practice: useProfileStore.getState().hasPlayedDailyToday(),
    });
    navigate('/play', { replace: true });
  }, [navigate]);

  return null;
}
