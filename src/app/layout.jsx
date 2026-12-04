import './globals.css';
import { AuthProvider } from '@/context/AuthContext';

export const metadata = {
  title: 'Todo App — Deadlines & Firebase Auth',
  description: 'Next.js Todo app with deadlines, Firebase Auth, and Firestore',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
