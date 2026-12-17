import './globals.css';
export const metadata = { title: 'Chai or Coffee?', description: 'Office chai & coffee voting' };
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
