"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User as SupabaseUser, Session } from '@supabase/supabase-js';
import { supabase, typedSupabase } from '../lib/supabaseClient';
import { generateFriendCode } from '../lib/friendCode';

interface User {
	id: string;
	email: string;
	nickname: string;
	friendCode: string;
	org?: string;
	phone?: string;
	email_public?: string;
}

interface AuthContextType {
	user: User | null;
	session: Session | null;
	isLoggedIn: boolean;
	isLoading: boolean;
	login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
	signup: (email: string, password: string, nickname: string) => Promise<{ success: boolean; error?: string }>;
	logout: () => Promise<void>;
	updateUser: (updates: Partial<User>) => Promise<void>;
	// 新しい認証方法
	loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
	loginWithApple: () => Promise<{ success: boolean; error?: string }>;
	loginWithTwitter: () => Promise<{ success: boolean; error?: string }>;
	loginWithPhone: (phone: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Supabaseが利用可能かどうかをチェック
const isSupabaseAvailable = () => {
	return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
};

export function AuthProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<User | null>(null);
	const [session, setSession] = useState<Session | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	
	// 開発時は即座にローディングを終了
	useEffect(() => {
		if (process.env.NODE_ENV === 'development') {
			console.log('Development mode: setting demo user and skipping auth initialization');
			// 開発時はデモユーザーを設定
			const demoUser = {
				id: 'demo-dev-' + Date.now(),
				email: 'dev@example.com',
				nickname: '開発者',
				friendCode: 'DEV123',
			};
			setUser(demoUser);
			setIsLoading(false);
			return;
		}

		// タイムアウト用のタイマー
		const timeout = setTimeout(() => {
			if (isLoading) {
				console.log('Auth initialization timeout, forcing loading to false');
				setIsLoading(false);
			}
		}, 5000); // 5秒でタイムアウト

		return () => clearTimeout(timeout);
	}, [isLoading]);

	// セッション状態を監視（簡素化）
	useEffect(() => {
		console.log('=== AUTH CONTEXT INITIALIZING ===');
		console.log('Supabase available:', isSupabaseAvailable());
		
		// 開発モードの場合はローカルストレージから即座に取得
		if (!isSupabaseAvailable()) {
			console.log('=== USING DEMO MODE ===');
			try {
				const storedUser = localStorage.getItem('tenwa_user');
				if (storedUser) {
					const user = JSON.parse(storedUser);
					console.log('Demo user restored from localStorage:', user);
					setUser(user);
				} else {
					console.log('No demo user found in localStorage');
				}
			} catch (error) {
				console.error('Error parsing stored user:', error);
			}
			// デモモードでは即座にローディングを終了
			setIsLoading(false);
			return;
		}

		console.log('=== USING SUPABASE MODE ===');

		// 現在のセッションを取得
		const initializeAuth = async () => {
			try {
				const { data: { session } } = await supabase.auth.getSession();
				console.log('Initial session:', session?.user?.email);
				
				if (session?.user) {
					await ensureUserProfile(session.user);
				} else {
					setIsLoading(false);
				}
			} catch (error) {
				console.error('Auth initialization error:', error);
				setIsLoading(false);
			}
		};

		initializeAuth();

		// 認証状態の変更を監視
		const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
			console.log('Auth state change:', event, session?.user?.email);
			
			if (session?.user) {
				await ensureUserProfile(session.user);
			} else {
				setUser(null);
				setIsLoading(false);
			}
		});

		return () => {
			if (subscription) {
				subscription.unsubscribe();
			}
		};
	}, []);

	// ユーザープロフィールを確実に作成/取得
	const ensureUserProfile = async (supabaseUser: SupabaseUser) => {
		console.log('Ensuring user profile for:', supabaseUser.email);
		
		// 既にユーザーが設定されている場合はスキップ
		if (user && user.id === supabaseUser.id) {
			console.log('User already set, skipping profile check');
			setIsLoading(false);
			return;
		}
		
		try {
			// プロフィールを取得
			const { data: existingProfile } = await typedSupabase
				.from('users')
				.select('*')
				.eq('id', supabaseUser.id)
				.single();

			if (existingProfile) {
				console.log('Existing profile found:', existingProfile);
				const userData = {
					id: existingProfile.id,
					email: existingProfile.email,
					nickname: existingProfile.nickname,
					friendCode: existingProfile.friend_code,
					org: existingProfile.org,
					phone: existingProfile.phone,
					email_public: existingProfile.email_public,
				};
				setUser(userData);
				setIsLoading(false);
				return;
			}

			// プロフィールが存在しない場合は作成
			console.log('Creating new user profile...');
			const friendCode = generateFriendCode();
			const newProfile = {
				id: supabaseUser.id,
				email: supabaseUser.email || '',
				nickname: supabaseUser.user_metadata?.nickname || 'ユーザー',
				friend_code: friendCode,
			};

			const { error: insertError } = await typedSupabase
				.from('users')
				.insert(newProfile);

			if (insertError) {
				console.error('Profile creation error:', insertError);
				// エラーが発生しても基本的なユーザー情報を設定
				const userData = {
					id: supabaseUser.id,
					email: supabaseUser.email || '',
					nickname: 'ユーザー',
					friendCode: friendCode,
				};
				setUser(userData);
			} else {
				console.log('Profile created successfully');
				const userData = {
					id: newProfile.id,
					email: newProfile.email,
					nickname: newProfile.nickname,
					friendCode: newProfile.friend_code,
				};
				setUser(userData);
			}
			
			setIsLoading(false);
		} catch (error) {
			console.error('Error ensuring user profile:', error);
			// エラーが発生しても基本的なユーザー情報を設定
			const userData = {
				id: supabaseUser.id,
				email: supabaseUser.email || '',
				nickname: 'ユーザー',
				friendCode: generateFriendCode(),
			};
			setUser(userData);
			setIsLoading(false);
		}
	};

	// 簡素化されたログイン
	const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
		console.log('=== LOGIN ATTEMPT ===', { email });
		
		try {
			if (!isSupabaseAvailable()) {
				// デモモード
				const demoUser = {
					id: 'demo-' + Date.now(),
					email,
					nickname: 'デモユーザー',
					friendCode: generateFriendCode(),
				};
				localStorage.setItem('tenwa_user', JSON.stringify(demoUser));
				setUser(demoUser);
				return { success: true };
			}

			const { data, error } = await supabase.auth.signInWithPassword({
				email,
				password,
			});

			if (error) {
				console.error('Login error:', error);
				// Supabaseのエラーメッセージを日本語に変換
				let japaneseError = 'ログインに失敗しました';
				if (error.message.includes('Invalid login credentials')) {
					japaneseError = 'メールアドレスまたはパスワードが正しくありません';
				} else if (error.message.includes('Email not confirmed')) {
					japaneseError = 'メールアドレスの確認が完了していません';
				} else if (error.message.includes('Too many requests')) {
					japaneseError = 'リクエストが多すぎます。しばらく待ってから再試行してください';
				}
				return { success: false, error: japaneseError };
			}

			console.log('Login successful');
			return { success: true };
		} catch (error: any) {
			console.error('Login error:', error);
			return { success: false, error: error.message || 'ログインに失敗しました' };
		}
	};

	// 簡素化されたサインアップ
	const signup = async (email: string, password: string, nickname: string): Promise<{ success: boolean; error?: string }> => {
		console.log('=== SIGNUP ATTEMPT ===', { email, nickname });
		
		try {
			if (!isSupabaseAvailable()) {
				// デモモード
				const demoUser = {
					id: 'demo-' + Date.now(),
					email,
					nickname,
					friendCode: generateFriendCode(),
				};
				localStorage.setItem('tenwa_user', JSON.stringify(demoUser));
				setUser(demoUser);
				return { success: true };
			}

			const { data, error } = await supabase.auth.signUp({
				email,
				password,
				options: {
					data: {
						nickname,
					},
				},
			});

			if (error) {
				console.error('Signup error:', error);
				// Supabaseのエラーメッセージを日本語に変換
				let japaneseError = 'サインアップに失敗しました';
				if (error.message.includes('User already registered')) {
					japaneseError = 'このメールアドレスは既に登録されています';
				} else if (error.message.includes('Password should be at least')) {
					japaneseError = 'パスワードは6文字以上で入力してください';
				} else if (error.message.includes('Invalid email')) {
					japaneseError = '有効なメールアドレスを入力してください';
				} else if (error.message.includes('Too many requests')) {
					japaneseError = 'リクエストが多すぎます。しばらく待ってから再試行してください';
				}
				return { success: false, error: japaneseError };
			}

			console.log('Signup successful');
			return { success: true };
		} catch (error: any) {
			console.error('Signup error:', error);
			return { success: false, error: error.message || 'サインアップに失敗しました' };
		}
	};

	// 新しい認証方法
	const loginWithGoogle = async (): Promise<{ success: boolean; error?: string }> => {
		try {
			if (!isSupabaseAvailable()) {
				return { success: false, error: 'Supabaseが設定されていません' };
			}

			const { error } = await supabase.auth.signInWithOAuth({
				provider: 'google',
				options: {
					redirectTo: `${window.location.origin}/auth/callback`,
				},
			});
			
			if (error) {
				// Supabaseのエラーメッセージを日本語に変換
				let japaneseError = 'Googleログインに失敗しました';
				if (error.message.includes('OAuth')) {
					japaneseError = 'Googleログインの設定に問題があります';
				} else if (error.message.includes('Too many requests')) {
					japaneseError = 'リクエストが多すぎます。しばらく待ってから再試行してください';
				}
				return { success: false, error: japaneseError };
			}
			return { success: true };
		} catch (error: any) {
			return { success: false, error: 'Googleログインに失敗しました' };
		}
	};

	const loginWithApple = async (): Promise<{ success: boolean; error?: string }> => {
		try {
			if (!isSupabaseAvailable()) {
				return { success: false, error: 'Supabaseが設定されていません' };
			}

			const { error } = await supabase.auth.signInWithOAuth({
				provider: 'apple',
				options: {
					redirectTo: `${window.location.origin}/auth/callback`,
				},
			});
			
			if (error) {
				// Supabaseのエラーメッセージを日本語に変換
				let japaneseError = 'Appleログインに失敗しました';
				if (error.message.includes('OAuth')) {
					japaneseError = 'Appleログインの設定に問題があります';
				} else if (error.message.includes('Too many requests')) {
					japaneseError = 'リクエストが多すぎます。しばらく待ってから再試行してください';
				}
				return { success: false, error: japaneseError };
			}
			return { success: true };
		} catch (error: any) {
			return { success: false, error: 'Appleログインに失敗しました' };
		}
	};

	const loginWithTwitter = async (): Promise<{ success: boolean; error?: string }> => {
		try {
			if (!isSupabaseAvailable()) {
				return { success: false, error: 'Supabaseが設定されていません' };
			}

			const { error } = await supabase.auth.signInWithOAuth({
				provider: 'twitter',
				options: {
					redirectTo: `${window.location.origin}/auth/callback`,
				},
			});
			
			if (error) {
				// Supabaseのエラーメッセージを日本語に変換
				let japaneseError = 'Twitterログインに失敗しました';
				if (error.message.includes('OAuth')) {
					japaneseError = 'Twitterログインの設定に問題があります';
				} else if (error.message.includes('Too many requests')) {
					japaneseError = 'リクエストが多すぎます。しばらく待ってから再試行してください';
				}
				return { success: false, error: japaneseError };
			}
			return { success: true };
		} catch (error: any) {
			return { success: false, error: 'Twitterログインに失敗しました' };
		}
	};

	const loginWithPhone = async (phone: string): Promise<{ success: boolean; error?: string }> => {
		try {
			if (!isSupabaseAvailable()) {
				// デモモード
				const demoUser = {
					id: 'demo-phone-' + Date.now(),
					email: `${phone}@demo.com`,
					nickname: '電話ユーザー',
					friendCode: generateFriendCode(),
				};
				localStorage.setItem('tenwa_user', JSON.stringify(demoUser));
				setUser(demoUser);
				return { success: true };
			}

			const { error } = await supabase.auth.signInWithOtp({
				phone,
				options: {
					shouldCreateUser: true,
				},
			});
			
			if (error) return { success: false, error: error.message };
			return { success: true };
		} catch (error: any) {
			return { success: false, error: error.message };
		}
	};

	// ログアウト
	const logout = async () => {
		try {
			if (isSupabaseAvailable()) {
				await supabase.auth.signOut();
			}
			localStorage.removeItem('tenwa_user');
			setUser(null);
		} catch (error) {
			console.error('Logout error:', error);
		}
	};

	// ユーザー情報更新
	const updateUser = async (updates: Partial<User>) => {
		if (!user) return;

		try {
			if (!isSupabaseAvailable()) {
				// デモモード
				const updatedUser = { ...user, ...updates };
				setUser(updatedUser);
				localStorage.setItem('tenwa_user', JSON.stringify(updatedUser));
				return;
			}

			const updateData: any = {};
			if (updates.nickname !== undefined) updateData.nickname = updates.nickname;
			if (updates.org !== undefined) updateData.org = updates.org;
			if (updates.phone !== undefined) updateData.phone = updates.phone;
			if (updates.email_public !== undefined) updateData.email_public = updates.email_public;

			const { error } = await typedSupabase
				.from('users')
				.update(updateData)
				.eq('id', user.id);

			if (error) throw error;

			setUser(prev => prev ? { ...prev, ...updates } : null);
		} catch (error) {
			console.error('Update user error:', error);
		}
	};

	return (
		<AuthContext.Provider value={{
			user,
			session,
			isLoggedIn: !!user,
			isLoading,
			login,
			signup,
			logout,
			updateUser,
			loginWithGoogle,
			loginWithApple,
			loginWithTwitter,
			loginWithPhone,
		}}>
			{children}
		</AuthContext.Provider>
	);
}

export function useAuth() {
	const context = useContext(AuthContext);
	if (context === undefined) {
		throw new Error('useAuth must be used within an AuthProvider');
	}
	return context;
}
