import { useRouter } from 'expo-router';
import ChatbotScreen from '@/screens/Chatbot';

export default function ChatbotRoute() {
  const router = useRouter();

  return (
    <ChatbotScreen
      onBack={() => {
        if (typeof router.canGoBack === 'function' && router.canGoBack()) {
          router.back();
          return;
        }

        router.replace('/');
      }}
    />
  );
}
