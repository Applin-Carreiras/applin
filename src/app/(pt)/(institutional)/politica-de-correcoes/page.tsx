import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Política de Correções | Applin Notícias',
  description: 'Nossa política de correções, erratas e rigor factual.',
  robots: {
    index: true,
    follow: true,
    'max-image-preview': 'large',
    'max-snippet': -1,
    'max-video-preview': -1,
  },
};

export default function PoliticaCorrecoes() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-4">Política de Correções</h1>
      
      <p className="mb-4">
        O Applin Notícias preza pelo rigor factual em conformidade com a Lei 13.188/2015. Temos um processo ágil para retificação de informações.
      </p>

      <h2 className="text-2xl font-semibold mt-6 mb-2">Processo de Atualização</h2>
      <p className="mb-4">
        Temos como meta a retificação e atualização de textos em até 2 horas úteis após a confirmação oficial da fonte sobre alterações de cronograma, prorrogação de inscrições ou erratas de editais.
      </p>

      <h2 className="text-2xl font-semibold mt-6 mb-2">Canal de Correções</h2>
      <p className="mb-4">
        Para enviar um pedido de retificação ou apontar um erro factual, entre em contato através de: <strong>correcoes@applin.com.br</strong>.
      </p>
    </div>
  );
}
