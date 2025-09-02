"use client";

import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, User, Phone, MessageSquare } from 'lucide-react';

export default function LoginForm() {
	const [isSignup, setIsSignup] = useState(false);
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [nickname, setNickname] = useState('');
	const [phone, setPhone] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState('');
	const [authMethod, setAuthMethod] = useState<'email' | 'phone' | 'social'>('email');

	const { login, signup, loginWithGoogle, loginWithApple, loginWithTwitter, loginWithPhone } = useAuth();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		console.log('=== LOGIN FORM SUBMITTED ===');
		console.log('Form submitted:', { isSignup, email, authMethod });
		setIsLoading(true);
		setError('');

		try {
			let result;
			
			if (authMethod === 'phone') {
				if (!phone) {
					setError('電話番号を入力してください');
					return;
				}
				result = await loginWithPhone(phone);
			} else if (authMethod === 'social') {
				// ソーシャルログインは別のボタンで処理
				return;
			} else {
				if (isSignup) {
					console.log('Attempting signup...');
					result = await signup(email, password, nickname);
				} else {
					console.log('Attempting login...');
					result = await login(email, password);
				}
			}

			console.log('Auth result:', result);

			if (!result.success) {
				console.log('Auth failed, setting error');
				setError(result.error || 'エラーが発生しました');
				setIsLoading(false);
			} else {
				console.log('Auth successful, waiting for AuthContext to update...');
			}
		} catch (err) {
			console.error('Auth error:', err);
			setError('エラーが発生しました');
			setIsLoading(false);
		}
	};

	const handleSocialLogin = async (provider: 'google' | 'apple' | 'twitter') => {
		setIsLoading(true);
		setError('');

		try {
			let result;
			switch (provider) {
				case 'google':
					result = await loginWithGoogle();
					break;
				case 'apple':
					result = await loginWithApple();
					break;
				case 'twitter':
					result = await loginWithTwitter();
					break;
				default:
					setError('サポートされていないプロバイダーです');
					setIsLoading(false);
					return;
			}

			if (!result.success) {
				setError(result.error || 'ソーシャルログインに失敗しました');
				setIsLoading(false);
			}
		} catch (err) {
			console.error('Social login error:', err);
			setError('ソーシャルログインに失敗しました');
			setIsLoading(false);
		}
	};

	return (
		<div className="flex min-h-screen items-center justify-center bg-gray-50">
			<div className="w-full max-w-md space-y-8 rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
				<div className="text-center">
					<h1 className="text-2xl font-bold text-gray-900">電話アポ</h1>
					<p className="mt-2 text-sm text-gray-600">
						{isSignup ? 'アカウントを作成してフレンドと連絡を取り合いましょう' : 'ログインしてフレンドと連絡を取り合いましょう'}
					</p>
				</div>

				{/* 認証方法選択 */}
				<div className="flex space-x-2">
					<button
						type="button"
						onClick={() => setAuthMethod('email')}
						className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
							authMethod === 'email'
								? 'bg-green-100 text-green-700'
								: 'bg-gray-100 text-gray-700 hover:bg-gray-200'
						}`}
					>
						<Mail className="mr-2 inline h-4 w-4" />
						メール
					</button>
					<button
						type="button"
						onClick={() => setAuthMethod('phone')}
						className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
							authMethod === 'phone'
								? 'bg-green-100 text-green-700'
								: 'bg-gray-100 text-gray-700 hover:bg-gray-200'
						}`}
					>
						<Phone className="mr-2 inline h-4 w-4" />
						電話
					</button>
					<button
						type="button"
						onClick={() => setAuthMethod('social')}
						className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
							authMethod === 'social'
								? 'bg-green-100 text-green-700'
								: 'bg-gray-100 text-gray-700 hover:bg-gray-200'
						}`}
					>
						<MessageSquare className="mr-2 inline h-4 w-4" />
						ソーシャル
					</button>
				</div>

				{/* ソーシャルログインボタン */}
				{authMethod === 'social' && (
					<div className="space-y-3">
						<button
							type="button"
							onClick={() => handleSocialLogin('google')}
							disabled={isLoading}
							className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
						>
							<svg className="h-5 w-5" viewBox="0 0 24 24">
								<path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
								<path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
								<path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
								<path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
							</svg>
							Googleでログイン
						</button>
						<button
							type="button"
							onClick={() => handleSocialLogin('apple')}
							disabled={isLoading}
							className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 bg-black px-4 py-3 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
						>
							<svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
								<path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
							</svg>
							Appleでログイン
						</button>
						<button
							type="button"
							onClick={() => handleSocialLogin('twitter')}
							disabled={isLoading}
							className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 bg-blue-500 px-4 py-3 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
						>
							<svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
								<path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
							</svg>
							Twitterでログイン
						</button>
					</div>
				)}

				{/* メール/電話ログインフォーム */}
				{(authMethod === 'email' || authMethod === 'phone') && (
					<form className="mt-8 space-y-6" onSubmit={handleSubmit}>
						<div className="space-y-4">
							{isSignup && authMethod === 'email' && (
								<div>
									<label htmlFor="nickname" className="block text-sm font-medium text-gray-700">
										ニックネーム
									</label>
									<div className="mt-1 relative">
										<User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
										<input
											id="nickname"
											name="nickname"
											type="text"
											required
											className="block w-full rounded-md border border-gray-300 pl-10 pr-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
											placeholder="ニックネームを入力"
											value={nickname}
											onChange={(e) => setNickname(e.target.value)}
											maxLength={10}
										/>
									</div>
								</div>
							)}

							{authMethod === 'email' ? (
								<div>
									<label htmlFor="email" className="block text-sm font-medium text-gray-700">
										メールアドレス
									</label>
									<div className="mt-1 relative">
										<Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
										<input
											id="email"
											name="email"
											type="email"
											required
											className="block w-full rounded-md border border-gray-300 pl-10 pr-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
											placeholder="example@email.com"
											value={email}
											onChange={(e) => setEmail(e.target.value)}
										/>
									</div>
								</div>
							) : (
								<div>
									<label htmlFor="phone" className="block text-sm font-medium text-gray-700">
										電話番号
									</label>
									<div className="mt-1 relative">
										<Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
										<input
											id="phone"
											name="phone"
											type="tel"
											required
											className="block w-full rounded-md border border-gray-300 pl-10 pr-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
											placeholder="090-1234-5678"
											value={phone}
											onChange={(e) => setPhone(e.target.value)}
										/>
									</div>
								</div>
							)}

							{authMethod === 'email' && (
								<div>
									<label htmlFor="password" className="block text-sm font-medium text-gray-700">
										パスワード
									</label>
									<div className="mt-1 relative">
										<Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
										<input
											id="password"
											name="password"
											type="password"
											required
											className="block w-full rounded-md border border-gray-300 pl-10 pr-3 py-2 text-sm focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
											placeholder="パスワードを入力"
											value={password}
											onChange={(e) => setPassword(e.target.value)}
											minLength={6}
										/>
									</div>
								</div>
							)}
						</div>

						{error && (
							<div className="rounded-md bg-red-50 p-3">
								<p className="text-sm text-red-600">{error}</p>
							</div>
						)}

						<button
							type="submit"
							disabled={isLoading}
							className="group relative flex w-full justify-center rounded-md border border-transparent bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50"
						>
							{isLoading ? (
								<div className="flex items-center">
									<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
									処理中...
								</div>
							) : (
								isSignup ? 'アカウント作成' : 'ログイン'
							)}
						</button>

						<div className="text-center">
							<button
								type="button"
								onClick={() => setIsSignup(!isSignup)}
								className="text-sm text-green-600 hover:text-green-500"
							>
								{isSignup ? '既にアカウントをお持ちですか？ログイン' : 'アカウントをお持ちでない方は新規作成'}
							</button>
						</div>
					</form>
				)}
			</div>
		</div>
	);
}
