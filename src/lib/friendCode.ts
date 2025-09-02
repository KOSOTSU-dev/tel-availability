// フレンドコード生成・管理ユーティリティ

// フレンドコードの形式: 6文字の英数字（大文字）
const CODE_LENGTH = 6;
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

// ランダムなフレンドコードを生成
export function generateFriendCode(): string {
	let code = '';
	for (let i = 0; i < CODE_LENGTH; i++) {
		code += CHARS.charAt(Math.floor(Math.random() * CHARS.length));
	}
	return code;
}

// ユーザーIDを生成（UUID風）
export function generateUserId(): string {
	return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// ローカルストレージからユーザー情報を取得
export function getUserFromStorage() {
	if (typeof window === 'undefined') return null;
	
	const stored = localStorage.getItem('tenwa_user');
	if (!stored) return null;
	
	try {
		return JSON.parse(stored);
	} catch {
		return null;
	}
}

// ローカルストレージにユーザー情報を保存
export function saveUserToStorage(user: { id: string; friendCode: string; nickname: string }) {
	if (typeof window === 'undefined') return;
	localStorage.setItem('tenwa_user', JSON.stringify(user));
}

// 新しいユーザーを作成（初回アクセス時）
export function createNewUser(nickname: string) {
	const user = {
		id: generateUserId(),
		friendCode: generateFriendCode(),
		nickname: nickname || 'あなた'
	};
	saveUserToStorage(user);
	return user;
}

// ユーザー情報を取得（存在しない場合は新規作成）
export function getOrCreateUser(nickname?: string) {
	let user = getUserFromStorage();
	
	if (!user) {
		user = createNewUser(nickname);
	}
	
	return user;
}

// フレンドコードの妥当性チェック
export function isValidFriendCode(code: string): boolean {
	return /^[A-Z0-9]{6}$/.test(code);
}
