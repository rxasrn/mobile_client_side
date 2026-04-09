import { useRouter } from 'expo-router';
import ViewAttorneyProfile from '@/screens/ViewAttorneyProfile';

export default function ViewAttorneyProfileScreen() {
  const router = useRouter();
  return <ViewAttorneyProfile onBack={() => router.back()} />;
}
