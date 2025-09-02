import { typedSupabase } from './supabaseClient';
import { generateFriendCode } from './friendCode';

export interface Friend {
	id: string;
	nickname: string;
	status: 'available' | 'unavailable' | 'emergency';
	note?: string;
	pinned: boolean;
	memo?: string;
	org?: string;
	phone?: string;
	email?: string;
	friend_code: string;
}

export interface FriendRequest {
	id: string;
	from_user: {
		id: string;
		nickname: string;
		friend_code: string;
	};
	status: 'pending' | 'accepted' | 'blocked';
	created_at: string;
}

// フレンドコードでユーザーを検索
export async function findUserByFriendCode(friendCode: string) {
	const { data, error } = await typedSupabase
		.from('users')
		.select('id, nickname, friend_code')
		.eq('friend_code', friendCode)
		.single();

	if (error) throw error;
	return data;
}

// フレンド申請を送信
export async function sendFriendRequest(toUserId: string, fromUserId: string) {
	const { error } = await typedSupabase
		.from('friendships')
		.insert({
			user_id: fromUserId,
			friend_id: toUserId,
			status: 'pending',
			pinned: false,
			sort_order: 0,
		});

	if (error) throw error;
}

// フレンド申請を承認
export async function acceptFriendRequest(friendshipId: string) {
	const { error } = await typedSupabase
		.from('friendships')
		.update({ status: 'accepted' })
		.eq('id', friendshipId);

	if (error) throw error;
}

// フレンド申請を拒否
export async function rejectFriendRequest(friendshipId: string) {
	const { error } = await typedSupabase
		.from('friendships')
		.update({ status: 'blocked' })
		.eq('id', friendshipId);

	if (error) throw error;
}

// フレンド一覧を取得
export async function getFriends(userId: string): Promise<Friend[]> {
	const { data, error } = await typedSupabase
		.from('friendships')
		.select(`
			id,
			status,
			memo,
			pinned,
			sort_order,
			friend:users!friendships_friend_id_fkey(
				id,
				nickname,
				friend_code,
				org,
				phone,
				email_public
			)
		`)
		.eq('user_id', userId)
		.eq('status', 'accepted')
		.order('pinned', { ascending: false })
		.order('sort_order', { ascending: true });

	if (error) throw error;

	return data.map(friendship => ({
		id: friendship.friend.id,
		nickname: friendship.friend.nickname,
		status: 'available', // TODO: 実際のステータスを取得
		pinned: friendship.pinned,
		memo: friendship.memo,
		org: friendship.friend.org,
		phone: friendship.friend.phone,
		email: friendship.friend.email_public,
		friend_code: friendship.friend.friend_code,
	}));
}

// フレンド申請一覧を取得
export async function getFriendRequests(userId: string): Promise<FriendRequest[]> {
	const { data, error } = await typedSupabase
		.from('friendships')
		.select(`
			id,
			status,
			created_at,
			from_user:users!friendships_user_id_fkey(
				id,
				nickname,
				friend_code
			)
		`)
		.eq('friend_id', userId)
		.eq('status', 'pending')
		.order('created_at', { ascending: false });

	if (error) throw error;

	return data.map(request => ({
		id: request.id,
		from_user: request.from_user,
		status: request.status,
		created_at: request.created_at,
	}));
}

// フレンドのメモを更新
export async function updateFriendMemo(friendshipId: string, memo: string) {
	const { error } = await typedSupabase
		.from('friendships')
		.update({ memo })
		.eq('id', friendshipId);

	if (error) throw error;
}

// フレンドをピン留め/解除
export async function toggleFriendPin(friendshipId: string, pinned: boolean) {
	const { error } = await typedSupabase
		.from('friendships')
		.update({ pinned })
		.eq('id', friendshipId);

	if (error) throw error;
}

// フレンドを削除
export async function deleteFriend(friendshipId: string) {
	const { error } = await typedSupabase
		.from('friendships')
		.delete()
		.eq('id', friendshipId);

	if (error) throw error;
}

// フレンドの並び順を更新
export async function updateFriendOrder(friendshipId: string, sortOrder: number) {
	const { error } = await typedSupabase
		.from('friendships')
		.update({ sort_order: sortOrder })
		.eq('id', friendshipId);

	if (error) throw error;
}
