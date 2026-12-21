import { BoardsList } from '../../widgets/boards-list';
import { WeatherWidget } from '../../widgets/weather';

export function MainPage() {
  return (
    <div className='flex flex-col gap-6'>
      <WeatherWidget />
      <BoardsList />
    </div>
  );
}
