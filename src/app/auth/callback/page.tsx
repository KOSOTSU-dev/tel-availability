"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient';

export default function AuthCallback() {
	const router = useRouter();
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const handleAuthCallback = async () => {
			try {
				const { data, error } = await supabase.auth.getSession();
				
				if (error) {
					console.error('Auth callback error:', error);
					setError('認証に失敗しました');
					return;
				}

				if (data.session) {
					console.log('Auth callback successful, redirecting...');
					router.push('/');
				} else {
					console.log('No session found, redirecting to login...');
					router.push('/');
				}
			} catch (err) {
				console.error('Auth callback error:', err);
				setError('認証に失敗しました');
			}
		};

		handleAuthCallback();
	}, [router]);

	if (error) {
		return (
			<div className="flex min-h-screen items-center justify-center">
				<div className="text-center">
					<div className="text-red-600 mb-4">{error}</div>
					<button
						onClick={() => router.push('/')}
						className="text-green-600 hover:text-green-500"
					>
						ホームに戻る
					</button>
				</div>
			</div>
		);
	}

	return (
		<div className="flex min-h-screen items-center justify-center">
			<div className="text-center">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
				<div className="text-gray-600">認証中...</div>
			</div>
		</div>
	);
}
