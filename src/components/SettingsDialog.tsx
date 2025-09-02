"use client";

import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';

export default function SettingsDialog() {
	const [open, setOpen] = useState(false);
	const [theme, setTheme] = useState<'light' | 'dark'>('light');

	useEffect(() => {
		const fn = () => setOpen(typeof window !== 'undefined' && window.location.hash === '#settings');
		fn();
		window.addEventListener('hashchange', fn);
		return () => window.removeEventListener('hashchange', fn);
	}, []);

	useEffect(() => {
		const savedTheme = localStorage.getItem('theme') as 'light' | 'dark';
		if (savedTheme) {
			setTheme(savedTheme);
		}
	}, []);

	const toggleTheme = () => {
		const newTheme = theme === 'light' ? 'dark' : 'light';
		setTheme(newTheme);
		localStorage.setItem('theme', newTheme);
		document.documentElement.classList.toggle('dark', newTheme === 'dark');
	};

	return (
		<Dialog.Root open={open} onOpenChange={(o) => { setOpen(o); if (!o && typeof window !== 'undefined' && window.location.hash === '#settings') history.replaceState(null, '', '#'); }}>
			<Dialog.Portal>
				<Dialog.Overlay className="fixed inset-0 bg-black/30" />
				<Dialog.Content className="fixed left-1/2 top-1/2 w-[420px] -translate-x-1/2 -translate-y-1/2 mt-6 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
					<Dialog.Title className="text-lg font-semibold mb-4">設定</Dialog.Title>
					<div className="space-y-4">
						{/* テーマ設定セクション */}
						<div className="p-3 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200 shadow-sm">
							<div className="mb-3">
								<h3 className="text-sm font-semibold text-gray-800 mb-1">テーマ設定</h3>
								<p className="text-xs text-gray-600">アプリケーションの見た目をカスタマイズ</p>
							</div>
							<div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-100">
								<div>
									<p className="text-sm font-medium text-gray-800">ダークモード</p>
									<p className="text-xs text-gray-500 mt-1">画面の色合いを変更します</p>
								</div>
								<button
									onClick={toggleTheme}
									className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
										theme === 'dark' ? 'bg-green-600' : 'bg-gray-200'
									}`}
								>
									<span
										className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
											theme === 'dark' ? 'translate-x-6' : 'translate-x-1'
										}`}
									/>
								</button>
							</div>
						</div>
						{/* ログイン情報セクション */}
						<div className="p-3 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200 shadow-sm">
							<div className="mb-3">
								<h3 className="text-sm font-semibold text-gray-800 mb-1">ログイン情報</h3>
								<p className="text-xs text-gray-600">アカウントのセキュリティ設定</p>
							</div>
							<div className="space-y-2">
								<div className="p-2 bg-white rounded-lg border border-gray-100 shadow-sm">
									<label className="block text-xs font-medium text-gray-700 mb-1">メールアドレス</label>
									<input 
										className="w-full rounded-lg border border-gray-200 px-2 py-1.5 text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50" 
										placeholder="新しいメールアドレスを入力" 
									/>
								</div>
								<div className="p-2 bg-white rounded-lg border border-gray-100 shadow-sm">
									<label className="block text-xs font-medium text-gray-700 mb-1">現在のパスワード</label>
									<input 
										className="w-full rounded-lg border border-gray-200 px-2 py-1.5 text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50" 
										placeholder="現在のパスワードを入力" 
										type="password" 
									/>
								</div>
								<div className="p-2 bg-white rounded-lg border border-gray-100 shadow-sm">
									<label className="block text-xs font-medium text-gray-700 mb-1">新しいパスワード</label>
									<input 
										className="w-full rounded-lg border border-gray-200 px-2 py-1.5 text-sm focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500 focus:ring-opacity-50" 
										placeholder="新しいパスワードを入力" 
										type="password" 
									/>
								</div>
								<button className="w-full rounded-lg bg-primary px-3 py-1.5 text-white hover:opacity-90 transition-colors font-medium shadow-sm text-sm">
									変更を保存
								</button>
								<div className="flex items-center gap-2 p-2 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200">
									<div className="w-4 h-4 bg-yellow-100 rounded-full flex items-center justify-center">
										<span className="text-yellow-600 text-xs font-bold">!</span>
									</div>
									<p className="text-xs text-yellow-800 font-medium">メールアドレス・パスワード変更機能は未実装です</p>
								</div>
							</div>
						</div>
					</div>
					<div className="mt-4 flex justify-end">
						<Dialog.Close asChild>
							<button className="rounded-lg border border-gray-200 px-4 py-2 text-sm hover:bg-gray-50 transition-colors">閉じる</button>
						</Dialog.Close>
					</div>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	);
} 