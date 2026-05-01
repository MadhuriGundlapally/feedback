import './globals.css';

export const metadata = {
  title: 'Feedback App',
  description: 'Submit and view feedback application',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}