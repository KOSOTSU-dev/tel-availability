# 電話アポ (tel-availability)

自分とフレンドの電話対応状況を共有・確認する Web アプリケーション

## 機能

- ✅ ユーザー認証（サインアップ/ログイン）
- ✅ フレンドコードによるフレンド申請
- ✅ 対応状況の管理（対応可/不可/緊急のみ）
- ✅ 付随情報の設定（10 文字まで）
- ✅ フレンド一覧の表示・管理
- ✅ フレンドのピン留め・並び替え
- ✅ フレンドへのメモ機能
- ✅ ダークモード対応
- ✅ PWA 対応

## 技術スタック

- **フロントエンド**: Next.js 14, TypeScript, Tailwind CSS
- **バックエンド**: Supabase (PostgreSQL, Auth, RLS)
- **UI**: Radix UI, Lucide React
- **ドラッグ&ドロップ**: dnd-kit
- **デプロイ**: Vercel

## セットアップ

### 1. リポジトリのクローン

```bash
git clone https://github.com/your-username/tel-availability.git
cd tel-availability
```

### 2. 依存関係のインストール

```bash
npm install
```

### 3. Supabase プロジェクトの作成

1. [Supabase](https://supabase.com) にアクセス
2. 新しいプロジェクトを作成
3. プロジェクトの設定から以下を取得：
   - Project URL
   - anon/public key

### 4. データベーススキーマの設定

1. Supabase ダッシュボードで「SQL Editor」を開く
2. `supabase-schema.sql` の内容を実行

### 5. 環境変数の設定

`.env.local` ファイルを作成：

```bash
cp .env.local.example .env.local
```

`.env.local` を編集：

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 6. 開発サーバーの起動

```bash
npm run dev
```

http://localhost:3000 でアクセス

## デプロイ

### Vercel

1. GitHub リポジトリを Vercel に接続
2. 環境変数を設定：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. デプロイ

## データベース設計

### テーブル構造

- **users**: ユーザー情報
- **user_status**: 対応状況
- **friendships**: フレンド関係

### セキュリティ

- Row Level Security (RLS) によるデータアクセス制御
- フレンド間でのみ情報共有
- 認証済みユーザーのみアクセス可能

## 開発

### コマンド

```bash
# 開発サーバー
npm run dev

# ビルド
npm run build

# 型チェック
npm run type-check

# リンター
npm run lint
```

### ディレクトリ構造

```
src/
├── app/                 # Next.js App Router
├── components/          # React コンポーネント
├── contexts/           # React Context
├── lib/                # ユーティリティ・サービス
└── types/              # TypeScript型定義
```

## ライセンス

MIT License
