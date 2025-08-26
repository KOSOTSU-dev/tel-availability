import type { Metadata } from 'next';
import './globals.css';
import { Header } from '../components/Header';
import { SettingsDialog } from '../components/SettingsDialog';

export const metadata: Metadata = {
	title: '電話アポ',
	description: '自分とフレンドの電話対応可否を共有する',
	manifest: '/manifest.json',
	themeColor: '#34C759',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="ja" className="h-full">
			<head>
				{/* dark mode removed */}
			</head>
			<body className="min-h-full text-neutral-900">
				<Header />
				<main className="mx-auto max-w-screen-2xl p-4">{children}</main>
				<SettingsDialog />
			</body>
		</html>
	);
}
