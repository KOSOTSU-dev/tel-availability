export interface Database {
	public: {
		Tables: {
			users: {
				Row: {
					id: string;
					email: string;
					nickname: string;
					friend_code: string;
					org?: string;
					phone?: string;
					email_public?: string;
					created_at: string;
					updated_at: string;
				};
				Insert: {
					id?: string;
					email: string;
					nickname: string;
					friend_code: string;
					org?: string;
					phone?: string;
					email_public?: string;
					created_at?: string;
					updated_at?: string;
				};
				Update: {
					id?: string;
					email?: string;
					nickname?: string;
					friend_code?: string;
					org?: string;
					phone?: string;
					email_public?: string;
					created_at?: string;
					updated_at?: string;
				};
			};
			user_status: {
				Row: {
					id: string;
					user_id: string;
					status: 'available' | 'unavailable' | 'emergency';
					note?: string;
					expires_at?: string;
					created_at: string;
				};
				Insert: {
					id?: string;
					user_id: string;
					status: 'available' | 'unavailable' | 'emergency';
					note?: string;
					expires_at?: string;
					created_at?: string;
				};
				Update: {
					id?: string;
					user_id?: string;
					status?: 'available' | 'unavailable' | 'emergency';
					note?: string;
					expires_at?: string;
					created_at?: string;
				};
			};
			friendships: {
				Row: {
					id: string;
					user_id: string;
					friend_id: string;
					status: 'pending' | 'accepted' | 'blocked';
					memo?: string;
					pinned: boolean;
					sort_order: number;
					created_at: string;
					updated_at: string;
				};
				Insert: {
					id?: string;
					user_id: string;
					friend_id: string;
					status?: 'pending' | 'accepted' | 'blocked';
					memo?: string;
					pinned?: boolean;
					sort_order?: number;
					created_at?: string;
					updated_at?: string;
				};
				Update: {
					id?: string;
					user_id?: string;
					friend_id?: string;
					status?: 'pending' | 'accepted' | 'blocked';
					memo?: string;
					pinned?: boolean;
					sort_order?: number;
					created_at?: string;
					updated_at?: string;
				};
			};
		};
		Views: {
			[_ in never]: never;
		};
		Functions: {
			[_ in never]: never;
		};
		Enums: {
			[_ in never]: never;
		};
	};
}
