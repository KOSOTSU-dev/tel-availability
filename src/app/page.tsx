import { ProfileCard } from '../components/ProfileCard';
import { FriendsList } from '../components/FriendsList';

export default function Home() {
	return (
		<div className="grid grid-cols-5 gap-4 lg:grid-cols-5">
			<div className="col-span-5 lg:col-span-2">
				<ProfileCard />
			</div>
			<div className="col-span-5 lg:col-span-3">
				<FriendsList />
			</div>
		</div>
	);
}
