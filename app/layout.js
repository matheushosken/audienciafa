export const metadata = {
  title: "Painel de Audiência | Rádio Liberdade",
  description: "Audiência e música em tempo real",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
