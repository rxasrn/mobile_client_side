import { useRouter } from 'expo-router';
import ProfileSettings from '@/screens/ProfileSettings';

export default function ProfileSettingsScreen() {
  const router = useRouter();
  return <ProfileSettings onBack={() => router.back()} />;
}
