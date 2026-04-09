import { useRouter } from 'expo-router';
import TransactionHistory from '@/screens/TransactionHistory';

export default function TransactionHistoryScreen() {
  const router = useRouter();
  return <TransactionHistory onBack={() => router.back()} />;
}
