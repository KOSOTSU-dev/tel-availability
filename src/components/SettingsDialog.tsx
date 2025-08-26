"use client";

import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';

export function SettingsDialog() {
	const [open, setOpen] = useState(false);

	useEffect(() => {
		const fn = () => setOpen(typeof window !== 'undefined' && window.location.hash === '#settings');
		fn();
		window.addEventListener('hashchange', fn);
		return () => window.removeEventListener('hashchange', fn);
	}, []);

	return (
		<Dialog.Root open={open} onOpenChange={(o) => { setOpen(o); if (!o && typeof window !== 'undefined' && window.location.hash === '#settings') history.replaceState(null, '', '#'); }}>
			<Dialog.Portal>
				<Dialog.Overlay className="fixed inset-0 bg-black/30" />
				<Dialog.Content className="fixed left-1/2 top-1/2 w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-white p-4 shadow">
					<Dialog.Title className="text-base font-semibold">設定</Dialog.Title>
					<div className="mt-3 space-y-4 text-sm">
						<div className="rounded border p-3">
							<div className="mb-2 font-medium">ログイン情報</div>
							<div className="grid grid-cols-1 gap-2">
								<input className="rounded border px-2 py-1 text-sm" placeholder="メールアドレス（変更）" />
								<input className="rounded border px-2 py-1 text-sm" placeholder="現在のパスワード" type="password" />
								<input className="rounded border px-2 py-1 text-sm" placeholder="新しいパスワード" type="password" />
								<button className="mt-1 w-max rounded bg-primary px-3 py-1.5 text-white">保存</button>
								<div className="text-xs text-black/60">※ 実装は後でSupabase連携</div>
							</div>
						</div>
					</div>
					<div className="mt-4 flex justify-end">
						<Dialog.Close asChild>
							<button className="rounded border px-3 py-1.5 text-sm hover:bg-black/5">閉じる</button>
						</Dialog.Close>
					</div>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	);
} 