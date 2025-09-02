"use client";

import { useMemo, useState, useRef, useEffect } from 'react';
import { UserPlus, Pin, PinOff, Search, Trash2 } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { StatusBadge, type AvailabilityStatus } from './StatusBadge';
import type { DragEndEvent } from '@dnd-kit/core';
import { useAuth } from '../contexts/AuthContext';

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
		<li ref={setNodeRef} style={style} {...attributes} {...listeners} className={`rounded-lg border border-gray-100 p-2 bg-white shadow-sm ${isPinned ? 'border-l-4 border-l-primary' : ''}`}>
			{children}
		</li>
	);
}

const initialFriends: Friend[] = [
	{ id: '1', nickname: '田中（サンプル）', status: 'available', note: '30分ご対応可能', pinned: true, memo: '', org: '営業部', phone: '03-1234-5678', email: 'tana@example.com' },
	{ id: '2', nickname: '佐藤（サンプル）', status: 'unavailable', note: '会議中', memo: '', org: '開発一課', phone: '090-1111-2222', email: 'sato@example.com' },
	{ id: '3', nickname: '鈴木（サンプル）', status: 'emergency', note: '緊急のみ', memo: '', org: '経理', phone: '', email: '' },
] as const;

const STATUS_FILTERS: { key: AvailabilityStatus; label: string }[] = [
	{ key: 'available', label: '対応可' },
	{ key: 'unavailable', label: '対応不可' },
	{ key: 'emergency', label: '緊急のみ' },
];

export default function FriendsList() {
	const [mounted, setMounted] = useState(false);
	const { user } = useAuth();
	useEffect(() => setMounted(true), []);
	const [friends, setFriends] = useState<Friend[]>(() => initialFriends.map(f => ({...f})));
	const [query, setQuery] = useState('');
	const [statusFilter, setStatusFilter] = useState<AvailabilityStatus | 'all'>('all');
	const [suggestOpen, setSuggestOpen] = useState(false);
	const searchInputRef = useRef<HTMLInputElement>(null);
	const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
	const [openDetail, setOpenDetail] = useState<Friend | null>(null);
	const [friendExchangeOpen, setFriendExchangeOpen] = useState(false);
	const [friendCodeInput, setFriendCodeInput] = useState('');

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

	// ローディング状態
	if (!user) {
		return (
			<section id="friends" className="relative rounded-xl border border-gray-200 bg-white p-3 sm:p-4 shadow-sm">
				<div className="animate-pulse">
					<div className="h-8 bg-gray-200 rounded w-48 mb-4"></div>
					<div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
					<div className="space-y-2">
						<div className="h-12 bg-gray-200 rounded"></div>
						<div className="h-12 bg-gray-200 rounded"></div>
					</div>
				</div>
			</section>
		);
	}

	return (
		<section id="friends" className="relative rounded-xl border border-gray-100 bg-white p-3 sm:p-4 shadow-sm">
			<div className="mb-3 flex flex-col sm:flex-row items-start sm:items-center gap-2">
				<div className="relative w-full sm:w-72">
					<input
						ref={searchInputRef}
						className="w-full rounded-lg border border-gray-200 pl-8 pr-2 py-1.5 text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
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
					className="rounded-lg border border-gray-200 px-2 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
					onClick={() => {
						setStatusFilter('all');
						setQuery('');
					}}
				>
					リセット
				</button>
				)}
				<button className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2 py-1 text-sm hover:bg-gray-50" onClick={() => setFriendExchangeOpen(true)}>
					<UserPlus size={16} /> フレンド交換
				</button>
			</div>

			{/* 削除確認ダイアログ */}
			<Dialog.Root open={!!pendingDeleteId} onOpenChange={(o) => !o && setPendingDeleteId(null)}>
				<Dialog.Portal>
					<Dialog.Overlay className="fixed inset-0 bg-black/30" />
					<Dialog.Content className="fixed left-1/2 top-1/2 w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
						<div className="flex items-center gap-3 mb-4">
							<div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
								<span className="text-red-600 text-lg">⚠️</span>
							</div>
							<Dialog.Title className="text-lg font-semibold">フレンドを削除</Dialog.Title>
						</div>
						<Dialog.Description className="text-sm text-gray-600 mb-6 leading-relaxed">
							このフレンドを削除しますか？<br />
							この操作は元に戻せません。
						</Dialog.Description>
						<div className="flex justify-end gap-3">
							<button className="rounded-lg border border-gray-200 px-4 py-2 text-sm hover:bg-gray-50 transition-colors" onClick={() => setPendingDeleteId(null)}>キャンセル</button>
							<button className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700 transition-colors font-medium" onClick={() => { if (pendingDeleteId) removeFriend(pendingDeleteId); setPendingDeleteId(null); }}>削除する</button>
						</div>
					</Dialog.Content>
				</Dialog.Portal>
			</Dialog.Root>

			{/* フレンド詳細ダイアログ */}
			<Dialog.Root open={!!openDetail} onOpenChange={(o) => !o && setOpenDetail(null)}>
				<Dialog.Portal>
					<Dialog.Overlay className="fixed inset-0 bg-black/30" />
					<Dialog.Content className="fixed left-1/2 top-1/2 w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
						<Dialog.Title className="text-lg font-semibold mb-4">フレンド情報</Dialog.Title>
						{openDetail && (
							<div className="space-y-4">
								<div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
									<div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white font-semibold text-lg">
										{openDetail.nickname.charAt(0)}
									</div>
									<div>
										<h3 className="font-semibold text-lg">{openDetail.nickname}</h3>
										<p className="text-sm text-gray-600">{openDetail.org || '所属未設定'}</p>
									</div>
								</div>
								
								<div className="grid grid-cols-1 gap-3">
									<div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-100">
										<div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
											<span className="text-green-600 text-sm">📞</span>
										</div>
										<div className="flex-1">
											<p className="text-xs text-gray-500 mb-1">電話番号</p>
											<p className="text-sm font-medium">{openDetail.phone || '未設定'}</p>
										</div>
									</div>
									
									<div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-100">
										<div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
											<span className="text-blue-600 text-sm">✉️</span>
										</div>
										<div className="flex-1">
											<p className="text-xs text-gray-500 mb-1">メールアドレス</p>
											<p className="text-sm font-medium">{openDetail.email || '未設定'}</p>
										</div>
									</div>
								</div>
							</div>
						)}
						<div className="mt-6 flex justify-end">
							<button className="rounded-lg border border-gray-200 px-4 py-2 text-sm hover:bg-gray-50 transition-colors" onClick={() => setOpenDetail(null)}>閉じる</button>
						</div>
					</Dialog.Content>
				</Dialog.Portal>
			</Dialog.Root>

			{/* フレンド交換モーダル */}
			<Dialog.Root open={friendExchangeOpen} onOpenChange={(o) => { setFriendExchangeOpen(o); if (!o && typeof window !== 'undefined' && window.location.hash === '#friend-exchange') history.replaceState(null, '', '#friends'); }}>
				<Dialog.Portal>
					<Dialog.Overlay className="fixed inset-0 bg-black/30" />
					<Dialog.Content className="fixed left-1/2 top-1/2 w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
						<Dialog.Title className="text-lg font-semibold mb-6">フレンド交換</Dialog.Title>
						<div className="space-y-6">
							{/* フレンドコード入力セクション */}
							<div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
								<h3 className="text-sm font-medium text-gray-700 mb-3">フレンドコードを入力</h3>
								<div className="flex gap-3">
									<input 
										className="flex-1 rounded-lg border border-gray-200 px-3 py-2 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50" 
										placeholder="例: ABC123" 
										value={friendCodeInput}
										onChange={(e) => setFriendCodeInput(e.target.value.toUpperCase())}
										maxLength={6}
									/>
									<button 
										className="rounded-lg bg-primary px-4 py-2 text-white hover:opacity-90 disabled:opacity-50 transition-colors font-medium" 
										disabled={friendCodeInput.length !== 6}
										onClick={() => {
											// フレンド申請処理（後で実装）
											alert(`フレンドコード "${friendCodeInput}" に申請を送信しました`);
											setFriendCodeInput('');
										}}
									>
										申請する
									</button>
								</div>
							</div>

							{/* あなたのフレンドコードセクション */}
							<div className="p-4 bg-white rounded-lg border border-gray-100">
								<h3 className="text-sm font-medium text-gray-700 mb-3">あなたのフレンドコード</h3>
								<div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
									<span className="text-xl font-mono font-semibold text-gray-800">{user?.friendCode || 'DEV123'}</span>
									<button 
										className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm hover:bg-gray-50 transition-colors" 
										onClick={() => navigator.clipboard?.writeText(user?.friendCode || 'DEV123')}
									>
										コピー
									</button>
								</div>
							</div>

							{/* 受信した申請セクション */}
							<div>
								<h3 className="text-sm font-medium text-gray-700 mb-3">受信した申請</h3>
								<div className="space-y-3 max-h-48 overflow-auto">
									{['山田', '木村'].map((name) => (
										<div key={name} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-100">
											<div className="flex items-center gap-3">
												<div className="w-8 h-8 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center text-white font-semibold text-sm">
													<svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
														<path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
													</svg>
												</div>
												<span className="font-medium text-gray-800">{name}</span>
											</div>
											<div className="flex items-center gap-2">
												<button className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm hover:bg-gray-50 transition-colors">拒否</button>
												<button className="rounded-lg bg-primary px-3 py-1.5 text-sm text-white hover:opacity-90 transition-colors">承認</button>
											</div>
										</div>
									))}
								</div>
							</div>
						</div>
						<div className="mt-6 flex justify-end">
							<button className="rounded-lg border border-gray-200 px-4 py-2 text-sm hover:bg-gray-50 transition-colors" onClick={() => setFriendExchangeOpen(false)}>閉じる</button>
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
												<div className="w-6 h-6 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
													<svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
														<path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
													</svg>
												</div>
												<span className="font-medium">{f.nickname}</span>
												<StatusBadge status={f.status} label={f.status === 'available' ? '対応可' : f.status === 'emergency' ? '緊急のみ' : '不可'} />
												{f.note && <span className="rounded bg-black/5 px-2 py-0.5 text-xs">{f.note}</span>}
											</div>
											<div className="flex items-center gap-2">
												<button className="rounded p-1 hover:bg-black/5 text-green-600" onClick={(e) => { e.stopPropagation(); togglePin(f.id, false); }}>
													<PinOff size={16} />
												</button>
												<button className="rounded p-1 hover:bg-red-50" onClick={(e) => { e.stopPropagation(); setPendingDeleteId(f.id); }}>
													<Trash2 size={16} className="text-red-600" />
												</button>
											</div>
										</div>
										<input
											className="mt-2 w-full rounded-lg border border-gray-200 px-2 py-1 text-xs focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
											placeholder="メモ"
											value={f.memo ?? ''}
											onChange={(e) => setMemo(f.id, e.target.value.slice(0, 23))}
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
												<div className="w-6 h-6 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
													<svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
														<path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
													</svg>
												</div>
												<span className="font-medium">{f.nickname}</span>
												<StatusBadge status={f.status} label={f.status === 'available' ? '対応可' : f.status === 'emergency' ? '緊急のみ' : '不可'} />
												{f.note && <span className="rounded bg-black/5 px-2 py-0.5 text-xs">{f.note}</span>}
											</div>
											<div className="flex items-center gap-2">
												<button className={`rounded p-1 hover:bg-black/5 ${f.pinned ? 'text-green-600' : ''}`} onClick={(e) => { e.stopPropagation(); togglePin(f.id, true); }}>
													<Pin size={16} />
												</button>
												<button className="rounded p-1 hover:bg-red-50" onClick={(e) => { e.stopPropagation(); setPendingDeleteId(f.id); }}>
													<Trash2 size={16} className="text-red-600" />
												</button>
											</div>
										</div>
								<input
									className="mt-2 w-full rounded-lg border border-gray-200 px-2 py-1 text-xs focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
									placeholder="メモ"
									value={f.memo ?? ''}
									onChange={(e) => setMemo(f.id, e.target.value.slice(0, 23))}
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