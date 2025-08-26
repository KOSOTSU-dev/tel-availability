"use client";

import { useMemo, useState, useRef, useEffect } from 'react';
import { UserPlus, Pin, PinOff, Search, Trash2 } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { StatusBadge, type AvailabilityStatus } from './StatusBadge';
import type { DragEndEvent } from '@dnd-kit/core';

export type Friend = {
	id: string;
	nickname: string;
	status: AvailabilityStatus;
	note?: string;
	pinned?: boolean;
	memo?: string;
	org?: string;
	phone?: string;
	email?: string;
};

function SortableItem({ id, children, isPinned }: { id: string; children: React.ReactNode; isPinned?: boolean }) {
	const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
	const style = {
		transform: CSS.Transform.toString(transform),
		transition,
	};
	return (
		<li ref={setNodeRef} style={style} {...attributes} {...listeners} className={`rounded border p-2 bg-white ${isPinned ? 'border-l-4 border-l-primary shadow-sm' : ''}`}>
			{children}
		</li>
	);
}

const initialFriends: Friend[] = [
	{ id: '1', nickname: '田中', status: 'available', note: '30分可', pinned: true, memo: '', org: '営業部', phone: '03-1234-5678', email: 'tana@example.com' },
	{ id: '2', nickname: '佐藤', status: 'unavailable', note: '会議中', memo: '', org: '開発一課', phone: '090-1111-2222', email: 'sato@example.com' },
	{ id: '3', nickname: '鈴木', status: 'emergency', note: '緊急のみ', memo: '', org: '経理', phone: '', email: '' },
] as const;

const STATUS_FILTERS: { key: AvailabilityStatus; label: string }[] = [
	{ key: 'available', label: '対応可' },
	{ key: 'unavailable', label: '対応不可' },
	{ key: 'emergency', label: '緊急のみ' },
];

export function FriendsList() {
	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);
	const [friends, setFriends] = useState<Friend[]>(() => initialFriends.map(f => ({...f})));
	const [query, setQuery] = useState('');
	const [statusFilter, setStatusFilter] = useState<AvailabilityStatus | 'all'>('all');
	const [suggestOpen, setSuggestOpen] = useState(false);
	const searchInputRef = useRef<HTMLInputElement>(null);
	const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
	const [openDetail, setOpenDetail] = useState<Friend | null>(null);
	const [friendExchangeOpen, setFriendExchangeOpen] = useState(false);

	useEffect(() => {
		const openFromHash = () => {
			if (typeof window === 'undefined') return;
			setFriendExchangeOpen(window.location.hash === '#friend-exchange');
		};
		openFromHash();
		window.addEventListener('hashchange', openFromHash);
		return () => window.removeEventListener('hashchange', openFromHash);
	}, []);

	const filtered = useMemo(() => {
		const q = query.trim();
		return friends.filter((f) => {
			const matchesQuery = q ? f.nickname.includes(q) || f.status.includes(q as typeof f.status) : true;
			const matchesStatus = statusFilter === 'all' ? true : f.status === statusFilter;
			return matchesQuery && matchesStatus;
		});
	}, [friends, query, statusFilter]);

	const pinned = filtered.filter((f) => f.pinned);
	const others = filtered.filter((f) => !f.pinned);

	function togglePin(id: string, force?: boolean) {
		setFriends((prev) => prev.map((f) => (f.id === id ? { ...f, pinned: force ?? !f.pinned } : f)));
	}

	function setMemo(id: string, memo: string) {
		setFriends((prev) => prev.map((f) => (f.id === id ? { ...f, memo } : f)));
	}

	function onDragEnd(event: DragEndEvent) {
		const { active, over } = event;
		if (!over || active.id === over.id) return;
		setFriends((prev) => {
			const list = [...prev];
			const activeIndex = list.findIndex((f) => f.id === String(active.id));
			const overIndex = list.findIndex((f) => f.id === String(over.id));
			if (activeIndex === -1 || overIndex === -1) return prev;
			const dragged = list[activeIndex];
			const willUnpin = dragged.pinned && !list[overIndex].pinned;
			if (willUnpin) dragged.pinned = false;
			return arrayMove(list, activeIndex, overIndex);
		});
	}

	const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

	function removeFriend(id: string) {
		setFriends((prev) => prev.filter((f) => f.id !== id));
	}

	if (!mounted) return null;
	return (
		<section id="friends" className="relative rounded-xl border border-black/10 bg-white p-4 shadow-sm">
			<div className="mb-3 flex items-center gap-2">
				<div className="relative w-72">
					<input
						ref={searchInputRef}
						className="w-full rounded border pl-8 pr-2 py-1.5 text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
						placeholder="フレンド検索（名前/状態）"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						onFocus={() => setSuggestOpen(true)}
						onBlur={() => setTimeout(() => setSuggestOpen(false), 100)}
					/>
					<Search className="absolute left-2 top-1/2 -translate-y-1/2 text-black/50" size={16} />
					{suggestOpen && (
						<ul className="absolute left-0 right-0 top-full z-40 mt-1 overflow-hidden rounded border bg-white text-sm shadow">
							<li className="px-2 py-1 text-xs text-gray-500">状態で絞り込み</li>
							{STATUS_FILTERS.map((s) => (
								<li key={s.key}>
									<button
										className="flex w-full items-center justify-between px-2 py-1 hover:bg-gray-100"
										onMouseDown={(e) => e.preventDefault()}
										onClick={() => {
											setStatusFilter(s.key);
											setSuggestOpen(false);
											searchInputRef.current?.blur();
										}}
									>
										<span>{s.label}</span>
										<span className="text-xs text-gray-400">クリックで適用</span>
									</button>
								</li>
							))}
							<li>
								<button
									className="flex w-full items-center justify-between px-2 py-1 hover:bg-gray-100"
									onMouseDown={(e) => e.preventDefault()}
									onClick={() => {
										setStatusFilter('all');
										setSuggestOpen(false);
										searchInputRef.current?.blur();
									}}
								>
									<span>すべて表示</span>
									<span className="text-xs text-gray-400">リセット</span>
								</button>
							</li>
						</ul>
												)}
				</div>
				{statusFilter !== 'all' && (
					<button
						className="rounded border px-2 py-1.5 text-sm text-gray-600 hover:bg-gray-100"
						onClick={() => {
							setStatusFilter('all');
							setQuery('');
						}}
					>
						リセット
					</button>
				)}
				<button className="inline-flex items-center gap-1 rounded border px-2 py-1 text-sm hover:bg-black/5" onClick={() => setFriendExchangeOpen(true)}>
					<UserPlus size={16} /> フレンド交換
				</button>
			</div>

			{/* 削除確認ダイアログ */}
			<Dialog.Root open={!!pendingDeleteId} onOpenChange={(o) => !o && setPendingDeleteId(null)}>
				<Dialog.Portal>
					<Dialog.Overlay className="fixed inset-0 bg-black/30" />
					<Dialog.Content className="fixed left-1/2 top-1/2 w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-white p-4 shadow">
						<Dialog.Title className="text-base font-semibold">フレンドを削除</Dialog.Title>
						<Dialog.Description className="mt-2 text-sm text-black/70">このフレンドを削除しますか？この操作は元に戻せません。</Dialog.Description>
						<div className="mt-4 flex justify-end gap-2">
							<button className="rounded border px-3 py-1.5 text-sm hover:bg-black/5" onClick={() => setPendingDeleteId(null)}>キャンセル</button>
							<button className="rounded bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700" onClick={() => { if (pendingDeleteId) removeFriend(pendingDeleteId); setPendingDeleteId(null); }}>削除する</button>
						</div>
					</Dialog.Content>
				</Dialog.Portal>
			</Dialog.Root>

			{/* フレンド詳細ダイアログ */}
			<Dialog.Root open={!!openDetail} onOpenChange={(o) => !o && setOpenDetail(null)}>
				<Dialog.Portal>
					<Dialog.Overlay className="fixed inset-0 bg-black/30" />
					<Dialog.Content className="fixed left-1/2 top-1/2 w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-white p-4 shadow">
						<Dialog.Title className="text-base font-semibold">フレンド情報</Dialog.Title>
						{openDetail && (
							<div className="mt-3 space-y-2 text-sm">
								<div><span className="mr-2 text-black/60">ニックネーム</span>{openDetail.nickname}</div>
								<div><span className="mr-2 text-black/60">所属名</span>{openDetail.org || '—'}</div>
								<div><span className="mr-2 text-black/60">電話番号</span>{openDetail.phone || '—'}</div>
								<div><span className="mr-2 text-black/60">メール</span>{openDetail.email || '—'}</div>
							</div>
						)}
						<div className="mt-4 flex justify-end">
							<button className="rounded border px-3 py-1.5 text-sm hover:bg-black/5" onClick={() => setOpenDetail(null)}>閉じる</button>
						</div>
					</Dialog.Content>
				</Dialog.Portal>
			</Dialog.Root>

			{/* フレンド交換モーダル */}
			<Dialog.Root open={friendExchangeOpen} onOpenChange={(o) => { setFriendExchangeOpen(o); if (!o && typeof window !== 'undefined' && window.location.hash === '#friend-exchange') history.replaceState(null, '', '#friends'); }}>
				<Dialog.Portal>
					<Dialog.Overlay className="fixed inset-0 bg-black/30" />
					<Dialog.Content className="fixed left-1/2 top-1/2 w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-white p-4 shadow">
						<Dialog.Title className="text-base font-semibold">フレンド交換</Dialog.Title>
						<div className="mt-3 space-y-3 text-sm">
							<div>
								<label className="mb-1 block text-xs text-black/60">フレンドコードを入力</label>
								<div className="flex gap-2">
									<input className="flex-1 rounded border px-2 py-1 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500" placeholder="例: ABC123" />
									<button className="rounded bg-primary px-3 py-1.5 text-white hover:opacity-90">申請する</button>
								</div>
							</div>
							<div className="rounded border p-3">
								<div className="mb-1 text-xs text-black/60">あなたのフレンドコード</div>
								<div className="flex items-center justify-between">
									<span className="text-lg font-semibold tracking-wider">ABC123</span>
									<button className="rounded border px-2 py-1 text-xs hover:bg-black/5" onClick={() => navigator.clipboard?.writeText('ABC123')}>コピー</button>
								</div>
							</div>
							<div>
								<div className="mb-1 text-xs text-black/60">受信した申請</div>
								<ul className="max-h-48 space-y-2 overflow-auto">
									{['山田', '木村'].map((name) => (
										<li key={name} className="flex items-center justify-between rounded border p-2">
											<span>{name}</span>
											<div className="flex items-center gap-2">
												<button className="rounded border px-2 py-1 text-xs hover:bg-black/5">拒否</button>
												<button className="rounded bg-primary px-2 py-1 text-xs text-white hover:opacity-90">承認</button>
											</div>
										</li>
									))}
								</ul>
							</div>
						</div>
						<div className="mt-4 flex justify-end">
							<button className="rounded border px-3 py-1.5 text-sm hover:bg-black/5" onClick={() => setFriendExchangeOpen(false)}>閉じる</button>
						</div>
					</Dialog.Content>
				</Dialog.Portal>
			</Dialog.Root>

			{pinned.length > 0 && (
				<div className="mb-2">
					<h3 className="mb-1 text-xs font-medium text-black/60">ピン留め</h3>
					<DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
						<SortableContext items={pinned} strategy={verticalListSortingStrategy}>
							<ul className="flex flex-col gap-2">
								{pinned.map((f) => (
									<SortableItem key={f.id} id={f.id} isPinned={true}>
																				<div className="flex items-center justify-between">
											<div className="flex flex-1 cursor-pointer items-center gap-2 hover:bg-black/5 rounded px-1 py-0.5" onClick={() => setOpenDetail(f)} onKeyDown={(e) => { if (e.key === 'Enter') setOpenDetail(f); }}>
												<span className="font-medium">{f.nickname}</span>
												<StatusBadge status={f.status} label={f.status === 'available' ? '対応可' : f.status === 'emergency' ? '緊急のみ' : '不可'} />
												{f.note && <span className="rounded bg-black/5 px-2 py-0.5 text-xs">{f.note}</span>}
											</div>
											<div className="flex items-center gap-2">
												<button className="rounded p-1 hover:bg-black/5" onClick={(e) => { e.stopPropagation(); togglePin(f.id, false); }}>
													<PinOff size={16} />
												</button>
												<button className="rounded p-1 hover:bg-red-50" onClick={(e) => { e.stopPropagation(); setPendingDeleteId(f.id); }}>
													<Trash2 size={16} className="text-red-600" />
												</button>
											</div>
										</div>
										<input
											className="mt-2 w-full rounded border px-2 py-1 text-xs focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
											placeholder="メモ（1行）"
											value={f.memo ?? ''}
											onChange={(e) => setMemo(f.id, e.target.value.slice(0, 80))}
										/>
									</SortableItem>
								))}
							</ul>
						</SortableContext>
					</DndContext>
				</div>
			)}

			<div>
				<h3 className="mb-1 text-xs font-medium text-black/60">フレンド</h3>
				<DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
					<SortableContext items={others} strategy={verticalListSortingStrategy}>
						<ul className="flex flex-col gap-2">
							{others.map((f) => (
								<SortableItem key={f.id} id={f.id}>
																			<div className="flex items-center justify-between">
											<div className="flex flex-1 cursor-pointer items-center gap-2 hover:bg-black/5 rounded px-1 py-0.5" onClick={() => setOpenDetail(f)} onKeyDown={(e) => { if (e.key === 'Enter') setOpenDetail(f); }}>
												<span className="font-medium">{f.nickname}</span>
												<StatusBadge status={f.status} label={f.status === 'available' ? '対応可' : f.status === 'emergency' ? '緊急のみ' : '不可'} />
												{f.note && <span className="rounded bg-black/5 px-2 py-0.5 text-xs">{f.note}</span>}
											</div>
											<div className="flex items-center gap-2">
												<button className="rounded p-1 hover:bg-black/5" onClick={(e) => { e.stopPropagation(); togglePin(f.id, true); }}>
													<Pin size={16} />
												</button>
												<button className="rounded p-1 hover:bg-red-50" onClick={(e) => { e.stopPropagation(); setPendingDeleteId(f.id); }}>
													<Trash2 size={16} className="text-red-600" />
												</button>
											</div>
										</div>
								<input
									className="mt-2 w-full rounded border px-2 py-1 text-xs focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
									placeholder="メモ（1行）"
									value={f.memo ?? ''}
									onChange={(e) => setMemo(f.id, e.target.value.slice(0, 80))}
								/>
							</SortableItem>
							))}
						</ul>
					</SortableContext>
				</DndContext>
			</div>
		</section>
	);
} 