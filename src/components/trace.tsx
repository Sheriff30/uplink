import { cn } from '@/lib/cn';
import { answerOf } from '@/lib/beat';

type Props = {
  url: string;
  /** The number of the last beat. */ beat: number;
  isDown: boolean;
  isPaused: boolean;
  className?: string;
};
const [COUNT, WIDTH, HEIGHT] = [28, 280, 56];
/** The last beats of a monitor: the taller, the longer it took to answer. Flat when it doesn't. */
export const Trace = ({ url, beat, isDown, isPaused, className }: Props) => {
  const step = WIDTH / COUNT;
  const base = HEIGHT - 12;
  const path = Array.from({ length: COUNT }, (_, index) => {
    const x = index * step;
    const isFlat = isPaused || (isDown && index > COUNT - 9);
    const high = isFlat ? 0 : Math.min(base - 4, 8 + answerOf(url, beat - COUNT + index + 1) / 9);
    return `h${step * 0.3}l${step * 0.16} ${-high}l${step * 0.2} ${high * 1.22}l${step * 0.12} ${-high * 0.22}H${(x + step).toFixed(1)}`;
  }).join('');
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn(
        'block h-14 w-full',
        isPaused ? 'text-fg-muted' : isDown ? 'text-danger' : 'text-accent',
        className,
      )}
    >
      <path
        d={`M0 ${base}${path}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
};
