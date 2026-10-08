import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Quem Somos | Applin Notícias',
  description: 'Conheça o Applin Notícias, um projeto editorial independente de empregabilidade e concursos.',
  robots: {
    index: true,
    follow: true,
    'max-image-preview': 'large',
    'max-snippet': -1,
    'max-video-preview': -1,
  },
};

export default function QuemSomos() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-4">Quem Somos</h1>
      <p className="mb-4">
        O Applin Notícias é um projeto editorial independente dedicado à democratização da informação qualificada sobre vagas de emprego, concursos públicos e estruturação curricular no Brasil.
      </p>
      <h2 className="text-2xl font-semibold mt-6 mb-2">Editor Responsável</h2>
      <p className="mb-4">
        O portal é fundado e editado por <strong>Genildo Burgos</strong>, desenvolvedor de software e especialista em tecnologia de recrutamento.
      </p>
      <h2 className="text-2xl font-semibold mt-6 mb-2">Sede Operacional</h2>
      <p className="mb-4">
        Salvador - BA, Brasil.
      </p>
      <p className="mt-8 text-sm text-gray-600">
        Este é um portal independente, sem vínculos diretos corporativos governamentais.
      </p>
    </div>
  );
}
