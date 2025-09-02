import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// 環境変数が設定されているかチェック
const isSupabaseConfigured = () => {
	return !!(supabaseUrl && supabaseAnonKey);
};

// グローバル変数でシングルトンインスタンスを管理
declare global {
	var __supabase: any;
	var __typedSupabase: any;
}

// シングルトンインスタンスの取得
const getSupabaseInstance = () => {
	if (!isSupabaseConfigured()) {
		console.warn('Supabase environment variables not found. Using demo mode.');
		// ダミークライアント（開発用）
		return {
			auth: {
				signUp: async () => ({ data: { user: { id: 'demo-user' } }, error: null }),
				signInWithPassword: async () => ({ data: { user: { id: 'demo-user' } }, error: null }),
				signInWithOAuth: async () => ({ data: { url: null }, error: null }),
				signInWithOtp: async () => ({ data: {}, error: null }),
				signOut: async () => ({ error: null }),
				getSession: async () => ({ data: { session: null }, error: null }),
				onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
			},
			from: () => ({
				select: () => ({ eq: () => ({ single: async () => ({ data: null, error: null }) }) }),
				insert: async () => ({ error: null }),
				update: () => ({ eq: async () => ({ error: null }) }),
			}),
		};
	}

	try {
		// 開発環境でのホットリロード対策
		if (typeof window !== 'undefined') {
			// クライアントサイド
			if (!globalThis.__supabase) {
				globalThis.__supabase = createClient(supabaseUrl!, supabaseAnonKey!, {
					auth: {
						persistSession: true,
						storageKey: 'tenwa-auth',
						autoRefreshToken: true,
						detectSessionInUrl: true,
					},
				});
			}
			return globalThis.__supabase;
		} else {
			// サーバーサイド
			return createClient(supabaseUrl!, supabaseAnonKey!, {
				auth: {
					persistSession: true,
					storageKey: 'tenwa-auth',
					autoRefreshToken: true,
					detectSessionInUrl: true,
				},
			});
		}
	} catch (error) {
		console.error('Error creating Supabase client:', error);
		// エラーが発生した場合はダミークライアントを返す
		return {
			auth: {
				signUp: async () => ({ data: { user: { id: 'demo-user' } }, error: null }),
				signInWithPassword: async () => ({ data: { user: { id: 'demo-user' } }, error: null }),
				signInWithOAuth: async () => ({ data: { url: null }, error: null }),
				signInWithOtp: async () => ({ data: {}, error: null }),
				signOut: async () => ({ error: null }),
				getSession: async () => ({ data: { session: null }, error: null }),
				onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
			},
			from: () => ({
				select: () => ({ eq: () => ({ single: async () => ({ data: null, error: null }) }) }),
				insert: async () => ({ error: null }),
				update: () => ({ eq: async () => ({ error: null }) }),
			}),
		};
	}
};

const getTypedSupabaseInstance = () => {
	if (!isSupabaseConfigured()) {
		return getSupabaseInstance();
	}

	try {
		// 開発環境でのホットリロード対策
		if (typeof window !== 'undefined') {
			// クライアントサイド
			if (!globalThis.__typedSupabase) {
				globalThis.__typedSupabase = createClient<Database>(supabaseUrl!, supabaseAnonKey!, {
					auth: {
						persistSession: true,
						storageKey: 'tenwa-auth',
						autoRefreshToken: true,
						detectSessionInUrl: true,
					},
				});
			}
			return globalThis.__typedSupabase;
		} else {
			// サーバーサイド
			return createClient<Database>(supabaseUrl!, supabaseAnonKey!, {
				auth: {
					persistSession: true,
					storageKey: 'tenwa-auth',
					autoRefreshToken: true,
					detectSessionInUrl: true,
				},
			});
		}
	} catch (error) {
		console.error('Error creating typed Supabase client:', error);
		return getSupabaseInstance();
	}
};

export const supabase = getSupabaseInstance();
export const typedSupabase = getTypedSupabaseInstance(); 