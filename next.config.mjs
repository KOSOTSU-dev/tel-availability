import withPWA from 'next-pwa';

const isDev = process.env.NODE_ENV === 'development';

const withPlugins = withPWA({
	 dest: 'public',
	 disable: isDev,
	 register: true,
	 skipWaiting: true,
});

const nextConfig = {
	reactStrictMode: true,
	experimental: {
		optimizePackageImports: [
			'@radix-ui/react-dropdown-menu',
			'@radix-ui/react-dialog',
			'@radix-ui/react-tooltip',
			'@radix-ui/react-scroll-area',
			'@radix-ui/react-separator',
			'@radix-ui/react-avatar',
			'@radix-ui/react-switch',
			'@radix-ui/react-label',
			'@radix-ui/react-tabs',
		],
	},
	headers: async () => [
		{
			source: '/(.*)',
			headers: [
				{ key: 'X-Frame-Options', value: 'SAMEORIGIN' },
				{ key: 'X-Content-Type-Options', value: 'nosniff' },
				{ key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
			],
		},
	],
};

export default withPlugins(nextConfig); 