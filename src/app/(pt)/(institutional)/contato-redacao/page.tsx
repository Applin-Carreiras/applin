import { Metadata } from 'next';

export const metadata: Metadata = {
  metadataBase: new URL('https://applin.com.br'),
  title: 'Contato da Redação | Applin Notícias',
  description: 'Canal oficial de atendimento a assessorias, órgãos e leitores.',
  alternates: { canonical: 'https://applin.com.br/contato-redacao' },
  openGraph: {
    title: 'Contato da Redação | Applin Notícias',
    description: 'Canal oficial de atendimento a assessorias, órgãos e leitores.',
    url: 'https://applin.com.br/contato-redacao',
    type: 'website',
    siteName: 'Applin',
    locale: 'pt_BR',
    images: [{ url: 'https://applin.com.br/opengraph-image', width: 1200, height: 630, alt: 'Contato da Redação | Applin Notícias' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contato da Redação | Applin Notícias',
    description: 'Canal oficial de atendimento a assessorias, órgãos e leitores.',
    images: ['https://applin.com.br/opengraph-image'],
  },
  robots: {
    index: true,
    follow: true,
    'max-image-preview': 'large',
    'max-snippet': -1,
    'max-video-preview': -1,
  },
};

export default function ContatoRedacao() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-4">Contato da Redação</h1>
      
      <p className="mb-4">
        Este é o canal oficial de atendimento do Applin Notícias para assessorias de imprensa, órgãos públicos e leitores.
      </p>

      <h2 className="text-2xl font-semibold mt-6 mb-2">E-mail</h2>
      <p className="mb-4">
        Envie suas pautas, dúvidas ou sugestões para: <strong>redacao@applin.com.br</strong>.
      </p>

      <h2 className="text-2xl font-semibold mt-6 mb-2">Perfis Oficiais</h2>
      <ul className="list-disc list-inside mb-4">
        <li><a href="https://www.linkedin.com/in/genildoburgos" className="text-blue-600 hover:underline">LinkedIn do Editor</a></li>
        <li><a href="https://github.com/genildoburgos" className="text-blue-600 hover:underline">GitHub do Projeto</a></li>
      </ul>
    </div>
  );
}
