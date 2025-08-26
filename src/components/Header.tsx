"use client";

// using native anchors for hash navigation to ensure hashchange fires

import { User, Users, Settings } from 'lucide-react';

export function Header() {
	return (
		<header className="sticky top-0 z-40 w-full border-b border-black/5 bg-primary text-white">
			<div className="mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-4">
				<div className="flex items-center gap-3">
					<span className="text-base font-semibold tracking-wide">電話アポ</span>
				</div>
				<nav className="flex items-center gap-6 text-sm">
					<a href="#friend-exchange" className="inline-flex items-center gap-1 opacity-95 hover:opacity-100">
						<Users size={18} />
						<span>フレンド</span>
					</a>
					<a href="#settings" className="inline-flex items-center gap-1 opacity-95 hover:opacity-100">
						<Settings size={18} />
						<span>設定</span>
					</a>
				</nav>
			</div>
		</header>
	);
} 