"use client";

import { useEffect, useRef, useState } from 'react';
import { Pencil, ChevronDown, Check, X } from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { StatusBadge, type AvailabilityStatus } from './StatusBadge';

const PRESETS = ['15分', '30分', '1時間', '今日まで'];

export function ProfileCard() {
	const [nickname, setNickname] = useState('あなた');
	const [editingNickname, setEditingNickname] = useState(false);
	const [status, setStatus] = useState<AvailabilityStatus>('available');
	const [note, setNote] = useState('30分ご対応可能');
	const [editingNote, setEditingNote] = useState(false);
	const friendCode = 'ABC123'; // 後でSupabaseから取得

	const statusLabel = status === 'available' ? '対応可' : status === 'emergency' ? '緊急のみ' : '対応不可';

	const noteAreaRef = useRef<HTMLDivElement | null>(null);
	useEffect(() => {
		function onDocClick(e: MouseEvent) {
			if (!editingNote) return;
			const target = e.target as Node;
			if (noteAreaRef.current && !noteAreaRef.current.contains(target)) {
				setEditingNote(false);
			}
		}
		document.addEventListener('mousedown', onDocClick);
		return () => document.removeEventListener('mousedown', onDocClick);
	}, [editingNote]);

	return (
		<section id="profile" className="rounded-xl border border-black/10 bg-white p-4 shadow-sm">
			{!editingNote ? (
				<div className="flex items-start gap-2">
					{/* 左側: ニックネーム＆コード */}
					<div className="min-w-[8rem]">
						<div>
							{editingNickname ? (
								<input
									className="w-48 rounded border border-green-500 px-2 py-1 text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
									value={nickname}
									onChange={(e) => setNickname(e.target.value.slice(0, 10))}
									onBlur={() => {
										if (nickname.trim()) setEditingNickname(false);
									}}
									onKeyDown={(e) => {
										if (e.key === 'Enter' && nickname.trim()) setEditingNickname(false);
									}}
									maxLength={10}
									placeholder="ニックネーム（必須）"
									autoFocus
								/>
							) : (
								<div className="flex items-center gap-2">
									<h2 className="text-lg font-semibold">{nickname}</h2>
									<button aria-label="ニックネーム編集" className="rounded p-1 hover:bg-black/5" onClick={() => setEditingNickname((v) => !v)}>
										<Pencil size={16} />
									</button>
								</div>
							)}
						</div>

						<p className="text-sm text-gray-500">フレンドコード: {friendCode}</p>
					</div>

					{/* 右側: ステータスと付随情報 */}
					<div className="flex flex-1 flex-col gap-2">
						<div className="flex items-center gap-2">
							{/* ステータスピル */}
							{(() => {
								const color = status === 'available' ? 'bg-green-500' : status === 'emergency' ? 'bg-orange-500' : 'bg-gray-400';
								return (
									<div className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm text-white ${color}`}>
										<span className="h-2.5 w-2.5 rounded-full bg-white/85" />
										{statusLabel}
										<DropdownMenu.Root>
											<DropdownMenu.Trigger asChild>
												<button aria-label="ステータス選択" className="ml-0.5 hover:bg-white/10 rounded p-0.5 focus:outline-none">
													<ChevronDown size={14} />
												</button>
											</DropdownMenu.Trigger>
											<DropdownMenu.Content className="min-w-[140px] rounded border bg-white p-1 shadow z-50">
												{([
													{ key: 'available', label: '対応可' },
													{ key: 'unavailable', label: '対応不可' },
													{ key: 'emergency', label: '緊急のみ' },
												] as { key: AvailabilityStatus; label: string }[]).map((s) => (
													<DropdownMenu.Item key={s.key} className="flex cursor-pointer items-center justify-between rounded px-2 py-1 text-sm text-black hover:bg-green-100 hover:border hover:border-green-300 focus:outline-none" onSelect={() => setStatus(s.key)}>
														<span>{s.label}</span>
														{status === s.key && <Check size={14} className="text-black" />}
													</DropdownMenu.Item>
												))}
											</DropdownMenu.Content>
										</DropdownMenu.Root>
									</div>
								);
							})()}
						</div>

						{/* 付随情報エリア（通常時） */}
						<div className="inline-flex items-center gap-2 rounded bg-black/5 px-2 py-0.5">
							{note && <span className="text-xs text-black/80">{note}</span>}
							<button className="rounded p-1 hover:bg-black/10" onClick={() => setEditingNote(true)}>
								<Pencil size={14} />
							</button>
						</div>
					</div>
				</div>
			) : (
				<div ref={noteAreaRef} className="flex flex-col gap-2">
					<div className="flex items-center gap-2">
						<input
							className="flex-1 rounded border border-green-500 px-2 py-1 text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
							placeholder="付随情報（自由入力）"
							value={note}
							onChange={(e) => setNote(e.target.value.slice(0, 10))}
							onKeyDown={(e) => {
								if (e.key === 'Enter') setEditingNote(false);
							}}
							maxLength={10}
							autoFocus
						/>
						<button className="rounded p-1 hover:bg-black/5" onClick={() => setEditingNote(false)}>
							<Check size={16} />
						</button>
						<button className="rounded p-1 hover:bg-black/5" onClick={() => setEditingNote(false)}>
							<X size={16} />
						</button>
					</div>
					<div className="flex flex-wrap items-center gap-2">
						<span className="text-xs text-black/60">プリセット:</span>
						{PRESETS.map((p) => (
							<button key={p} className="rounded-full border px-2 py-1 text-xs hover:bg-black/5" onClick={() => setNote(`${p}ご対応可能`)}>
								{p}
							</button>
						))}
						<button className="rounded-full border px-2 py-1 text-xs hover:bg-black/5" onClick={() => setNote('会議中')}>
							会議中
						</button>
						<button className="rounded-full border px-2 py-1 text-xs hover:bg-black/5" onClick={() => setNote('外出中')}>
							外出中
						</button>
					</div>
				</div>
			)}

			<div className="mt-4 flex flex-col gap-2 text-sm text-black/70">
				<p className="-mt-1 text-xs text-black/50">入力した所属名・電話番号・メールはフレンドに公開されます。</p>
				<label className="flex items-center gap-2">
					<span className="w-20 shrink-0">所属名</span>
					<input className="flex-1 rounded border px-2 py-1 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50" placeholder="任意" />
				</label>
				<label className="flex items-center gap-2">
					<span className="w-20 shrink-0">電話番号</span>
					<input className="flex-1 rounded border px-2 py-1 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50" placeholder="任意" />
				</label>
				<label className="flex items-center gap-2">
					<span className="w-20 shrink-0">メール</span>
					<input className="flex-1 rounded border px-2 py-1 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50" placeholder="任意" />
				</label>
			</div>
		</section>
	);
} 