"use client";

import { useAuth } from '../contexts/AuthContext';
import LoginForm from '../components/LoginForm';
import Header from '../components/Header';
import ProfileCard from '../components/ProfileCard';
import FriendsList from '../components/FriendsList';

export default function Home() {
	const { user, isLoading } = useAuth();

	// 開発時はログインを無効にして直接メイン画面を表示
	const isDevelopment = process.env.NODE_ENV === 'development';
	
	if (isLoading && !isDevelopment) {
		return (
			<div className="flex min-h-screen items-center justify-center bg-gray-50">
				<div className="flex items-center space-x-2">
					<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
					<span className="text-gray-600">読み込み中...</span>
				</div>
			</div>
		);
	}

	if (!user && !isDevelopment) {
		return <LoginForm />;
	}

	return (
		<div className="min-h-screen bg-gray-50">
			<Header />
			<main className="container mx-auto px-4 py-4 sm:py-8">
				<div className="grid grid-cols-1 lg:grid-cols-5 gap-4 lg:gap-8">
					<div className="lg:col-span-2">
						<ProfileCard />
					</div>
					<div className="lg:col-span-3">
						<FriendsList />
					</div>
				</div>
			</main>
		</div>
	);
}
