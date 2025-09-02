"use client";

import { useEffect, useRef, useState } from 'react';
import { Pencil, ChevronDown, Check, X, Upload, Image } from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Dialog from '@radix-ui/react-dialog';
import { StatusBadge, type AvailabilityStatus } from './StatusBadge';
import { useAuth } from '../contexts/AuthContext';

const PRESETS = ['15分', '30分', '1時間', '今日まで'];

export default function ProfileCard() {
	const { user, updateUser } = useAuth();
	const [editingNickname, setEditingNickname] = useState(false);
	const [status, setStatus] = useState<AvailabilityStatus>('available');
	const [note, setNote] = useState('30分ご対応可能');
	const [editingNote, setEditingNote] = useState(false);
	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [previewUrl, setPreviewUrl] = useState<string | null>(null);

	// ニックネーム更新時の処理
	const updateNickname = (newNickname: string) => {
		if (!user || !newNickname.trim()) return;
		updateUser({ nickname: newNickname });
	};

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

	// アイコン編集機能
	const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (file && file.type.startsWith('image/')) {
			setSelectedFile(file);
			const url = URL.createObjectURL(file);
			setPreviewUrl(url);
			// ここでアイコン画像を保存する処理を実装
			console.log('アイコン画像を保存:', file);
			// 実際の実装では、ファイルをアップロードしてURLを取得し、ユーザー情報を更新
		}
	};



	if (!user) {
		return (
			<>
				<section id="profile" className="rounded-xl border border-gray-200 bg-white p-3 sm:p-4 shadow-sm">
					<div className="animate-pulse">
						<div className="h-6 bg-gray-200 rounded w-32 mb-2"></div>
						<div className="h-4 bg-gray-200 rounded w-24"></div>
					</div>
				</section>


			</>
		);
	}

	return (
		<>
			<section id="profile" className="rounded-xl border border-gray-200 bg-white p-3 sm:p-4 shadow-sm">
			{!editingNote ? (
				<div className="space-y-4">
					{/* アイコンと名前エリア */}
					<div className="flex items-start gap-3 mb-3">
						{/* アイコンエリア */}
						<div className="relative group cursor-pointer">
							<div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center shadow-sm">
								{previewUrl ? (
									<img src={previewUrl} alt="アイコン" className="w-full h-full rounded-lg object-cover" />
								) : (
									<svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
										<path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
									</svg>
								)}
							</div>
							
							{/* ホバー時の薄暗い幕とペンアイコン */}
							<div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 rounded-lg transition-all duration-200 flex items-center justify-center pointer-events-none">
								<div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
									<Pencil size={20} className="text-white drop-shadow" />
								</div>
							</div>
							
							{/* 隠れたファイル入力 */}
							<input
								type="file"
								accept="image/*"
								onChange={handleFileSelect}
								className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
							/>
						</div>
						
						{/* アイコンの右側に2行で配置 */}
						<div className="flex-1 flex flex-col gap-1">
							{/* 1行目: 名前とフレンドコード */}
							<div className="flex items-center justify-between pt-1">
								<div className="flex items-center gap-1">
									{editingNickname ? (
										<input
											className="w-48 rounded-lg border border-gray-200 px-2 py-1 text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
											value={user.nickname}
											onChange={(e) => {
												const newNickname = e.target.value.slice(0, 10);
												updateUser({ nickname: newNickname });
											}}
											onBlur={() => {
												if (user.nickname.trim()) {
													updateNickname(user.nickname);
													setEditingNickname(false);
												}
											}}
											onKeyDown={(e) => {
												if (e.key === 'Enter' && user.nickname.trim()) {
													updateNickname(user.nickname);
													setEditingNickname(false);
												}
											}}
											maxLength={10}
											placeholder="ニックネーム（必須）"
											autoFocus
										/>
									) : (
										<>
											<h2 className="text-lg font-semibold text-gray-800">{user.nickname}</h2>
											<button aria-label="ニックネーム編集" className="rounded p-1 hover:bg-black/5" onClick={() => setEditingNickname((v) => !v)}>
												<Pencil size={16} />
											</button>
										</>
									)}
								</div>
								<p className="text-sm text-gray-500 font-mono">{user.friendCode}</p>
							</div>
							
							{/* 2行目: 対応状況選択ボタンと状況コメント */}
							<div className="flex items-center gap-3">
								{/* 対応状況選択ボタン */}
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
												<DropdownMenu.Content className="min-w-[140px] rounded-lg border border-gray-100 bg-white p-1 shadow-sm z-50">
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

								{/* コメントエリア */}
								<div className="inline-flex items-center gap-2 rounded-lg bg-gray-50 border border-gray-100 px-2 py-1">
									{note && <span className="text-xs text-gray-700">{note}</span>}
									<button className="rounded p-1 hover:bg-gray-100" onClick={() => setEditingNote(true)}>
										<Pencil size={14} />
									</button>
								</div>
							</div>
						</div>
					</div>
				</div>
			) : (
				<div ref={noteAreaRef} className="flex flex-col gap-2">
					<div className="flex items-center gap-2">
						<input
							className="flex-1 rounded-lg border border-gray-200 px-2 py-1 text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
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
							<button key={p} className="rounded-full border border-gray-200 px-2 py-1 text-xs hover:bg-gray-50" onClick={() => setNote(`${p}ご対応可能`)}>
								{p}
							</button>
						))}
						<button className="rounded-full border border-gray-200 px-2 py-1 text-xs hover:bg-gray-50" onClick={() => setNote('会議中')}>
							会議中
						</button>
						<button className="rounded-full border border-gray-200 px-2 py-1 text-xs hover:bg-gray-50" onClick={() => setNote('外出中')}>
							外出中
						</button>
					</div>
				</div>
			)}

			<div className="mt-4 flex flex-col gap-2 text-sm text-black/70">
				<p className="-mt-1 text-xs text-black/50">入力した所属名・電話番号・メールはフレンドに公開されます。</p>
				<label className="flex items-center gap-2">
					<span className="w-20 shrink-0">所属名</span>
					<input className="flex-1 rounded-lg border border-gray-200 px-2 py-1 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50" placeholder="任意" />
				</label>
				<label className="flex items-center gap-2">
					<span className="w-20 shrink-0">電話番号</span>
					<input className="flex-1 rounded-lg border border-gray-200 px-2 py-1 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50" placeholder="任意" />
				</label>
				<label className="flex items-center gap-2">
					<span className="w-20 shrink-0">メール</span>
					<input className="flex-1 rounded-lg border border-gray-200 px-2 py-1 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50" placeholder="任意" />
				</label>
			</div>
		</section>


		</>
	);
} 