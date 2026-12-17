import { BadgesModal } from '@/components/arcade/BadgesModal';
import { ComboMeter } from '@/components/arcade/ComboMeter';
import { FocusBossTimer } from '@/components/arcade/FocusBossTimer';
import { GamificationHUD } from '@/components/arcade/GamificationHUD';
import { SortableQuestList } from '@/components/arcade/SortableQuestList';

export default function ArcadeWorkspace() {
  return (
    <div className="zq-fade-in mt-5 space-y-4">
      <GamificationHUD />
      <ComboMeter />
      <SortableQuestList />
      <BadgesModal />
      <FocusBossTimer />
    </div>
  );
}
