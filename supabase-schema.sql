-- 電話アポ データベーススキーマ

-- ユーザーテーブル
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    nickname TEXT NOT NULL CHECK (length(nickname) <= 10),
    friend_code TEXT UNIQUE NOT NULL CHECK (length(friend_code) = 6),
    org TEXT,
    phone TEXT,
    email_public TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ユーザーステータステーブル
CREATE TABLE user_status (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('available', 'unavailable', 'emergency')),
    note TEXT CHECK (length(note) <= 10),
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- フレンド関係テーブル
CREATE TABLE friendships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    friend_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'blocked')),
    memo TEXT CHECK (length(memo) <= 80),
    pinned BOOLEAN NOT NULL DEFAULT false,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, friend_id)
);

-- インデックス
CREATE INDEX idx_users_friend_code ON users(friend_code);
CREATE INDEX idx_user_status_user_id ON user_status(user_id);
CREATE INDEX idx_friendships_user_id ON friendships(user_id);
CREATE INDEX idx_friendships_friend_id ON friendships(friend_id);
CREATE INDEX idx_friendships_status ON friendships(status);

-- RLS (Row Level Security) ポリシー

-- users テーブルのRLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- 自分のプロフィールのみ読み取り・更新可能
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid() = id);

-- フレンドのプロフィールは読み取りのみ可能
CREATE POLICY "Users can view friend profiles" ON users
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM friendships 
            WHERE (user_id = auth.uid() AND friend_id = users.id AND status = 'accepted')
               OR (friend_id = auth.uid() AND user_id = users.id AND status = 'accepted')
        )
    );

-- user_status テーブルのRLS
ALTER TABLE user_status ENABLE ROW LEVEL SECURITY;

-- 自分のステータスのみ読み取り・更新可能
CREATE POLICY "Users can view own status" ON user_status
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own status" ON user_status
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own status" ON user_status
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- フレンドのステータスは読み取りのみ可能
CREATE POLICY "Users can view friend status" ON user_status
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM friendships 
            WHERE (user_id = auth.uid() AND friend_id = user_status.user_id AND status = 'accepted')
               OR (friend_id = auth.uid() AND user_id = user_status.user_id AND status = 'accepted')
        )
    );

-- friendships テーブルのRLS
ALTER TABLE friendships ENABLE ROW LEVEL SECURITY;

-- 自分のフレンド関係のみ読み取り・更新可能
CREATE POLICY "Users can view own friendships" ON friendships
    FOR SELECT USING (auth.uid() = user_id OR auth.uid() = friend_id);

CREATE POLICY "Users can update own friendships" ON friendships
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own friendships" ON friendships
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own friendships" ON friendships
    FOR DELETE USING (auth.uid() = user_id);

-- フレンド申請の受信者は承認・拒否可能
CREATE POLICY "Users can respond to friend requests" ON friendships
    FOR UPDATE USING (auth.uid() = friend_id);

-- 関数: フレンドコードの重複チェック
CREATE OR REPLACE FUNCTION check_friend_code_unique()
RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM users WHERE friend_code = NEW.friend_code AND id != NEW.id) THEN
        RAISE EXCEPTION 'Friend code already exists';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- トリガー: フレンドコードの重複チェック
CREATE TRIGGER trigger_check_friend_code_unique
    BEFORE INSERT OR UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION check_friend_code_unique();

-- 関数: updated_at の自動更新
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- トリガー: updated_at の自動更新
CREATE TRIGGER trigger_update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_update_friendships_updated_at
    BEFORE UPDATE ON friendships
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
