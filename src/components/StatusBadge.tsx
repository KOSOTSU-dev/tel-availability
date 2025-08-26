import { clsx } from 'clsx';

export type AvailabilityStatus = 'available' | 'unavailable' | 'emergency';

export function StatusBadge({ status, label }: { status: AvailabilityStatus; label?: string }) {
	const color =
		status === 'available' ? 'bg-green-500' : status === 'emergency' ? 'bg-orange-500' : 'bg-gray-400';
	return (
		<span className={clsx('inline-flex items-center gap-2 rounded-full px-2 py-0.5 text-xs text-white', color)}>
			<span className="h-2 w-2 rounded-full bg-white/90" />
			{label}
		</span>
	);
} 