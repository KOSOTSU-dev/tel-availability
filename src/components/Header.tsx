"use client";

// using native anchors for hash navigation to ensure hashchange fires

import { User, Users, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Header() {
	const { user, logout } = useAuth();

	return (
		<header className="sticky top-0 z-40 w-full border-b border-black/5 bg-primary text-white">
			<div className="mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-3 sm:px-4">
				<div className="flex items-center gap-3">
					<span className="text-sm sm:text-base font-semibold tracking-wide">電話アポ</span>
				</div>
				{user && (
					<nav className="flex items-center gap-2 sm:gap-6 text-xs sm:text-sm">
						<a href="#friend-exchange" className="inline-flex items-center gap-1 rounded-lg px-2 py-1 transition-colors hover:bg-white/10">
							<Users size={16} className="sm:w-[18px] sm:h-[18px]" />
							<span className="hidden sm:inline">フレンド</span>
						</a>
						<a href="#settings" className="inline-flex items-center gap-1 rounded-lg px-2 py-1 transition-colors hover:bg-white/10">
							<Settings size={16} className="sm:w-[18px] sm:h-[18px]" />
							<span className="hidden sm:inline">設定</span>
						</a>
						<button 
							onClick={logout}
							className="inline-flex items-center gap-1 rounded-lg px-2 py-1 transition-colors hover:bg-white/10"
							title="ログアウト"
						>
							<LogOut size={16} className="sm:w-[18px] sm:h-[18px]" />
							<span className="hidden sm:inline">ログアウト</span>
						</button>
					</nav>
				)}
			</div>
		</header>
	);
} 