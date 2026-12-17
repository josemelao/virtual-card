import type { Metadata } from 'next';
import Link from 'next/link';
import { brand } from '@/config/brand';

export const metadata: Metadata = {
  title: 'Política de Privacidade',
  description: 'Como o Cartão do Bairro coleta, usa, protege e exclui os seus dados pessoais.',
  alternates: { canonical: '/privacidade' },
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-9">
      <h2 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.02em] text-ink">{title}</h2>
      <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-muted">{children}</div>
    </section>
  );
}

export default function PrivacidadePage() {
  return (
    <article>
      <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-accent">Documento legal</p>
      <h1 className="mt-3 font-display text-[40px] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-[48px]">Política de Privacidade</h1>
      <p className="mt-4 text-[15px] leading-relaxed text-muted">
        Esta política explica, de forma direta, quais dados o <strong className="font-semibold text-ink">{brand.name}</strong> coleta, para que servem, com quem são compartilhados e como você pode exercer os seus direitos previstos na Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018).
      </p>
      <p className="mt-2 text-[13px] text-muted/80">Última atualização: 17 de dezembro de 2026.</p>

      <Section title="1. Quem é o responsável">
        <p>
          O controlador dos dados é o {brand.name}, nome provisório da ferramenta de cartões digitais. Enquanto a operação comercial não é formalizada, o canal oficial para assuntos de privacidade é o e-mail {brand.supportEmail}. Os dados empresariais definitivos serão publicados aqui antes do lançamento comercial.
        </p>
      </Section>

      <Section title="2. Quais dados coletamos">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong className="font-semibold text-ink">Dados de conta:</strong> nome, e-mail e senha. A senha é armazenada de forma criptografada pelo nosso provedor de autenticação e não temos acesso a ela. Se você entrar com o Google, recebemos o nome e o e-mail associados à conta Google.
          </li>
          <li>
            <strong className="font-semibold text-ink">Conteúdo dos cartões:</strong> nome do negócio, textos, logo, fotos, catálogo, preços, horários, endereço, links e números de contato que você cadastra.
          </li>
          <li>
            <strong className="font-semibold text-ink">Dados técnicos:</strong> endereço IP, data e hora de acesso, informações do navegador e registros de erro, gerados pelos provedores de hospedagem e banco de dados para segurança e funcionamento.
          </li>
          <li>
            <strong className="font-semibold text-ink">Comunicações:</strong> mensagens que você enviar para o nosso e-mail de suporte.
          </li>
        </ul>
        <p>
          Não coletamos dados de pagamento nesta fase, porque a ferramenta é gratuita. Também não usamos ferramentas de publicidade nem rastreadores de terceiros.
        </p>
      </Section>

      <Section title="3. Para que usamos os dados">
        <ul className="list-disc space-y-2 pl-5">
          <li>criar e manter a sua conta e autenticar o seu acesso;</li>
          <li>salvar os seus cartões, incluindo o salvamento automático enquanto você edita;</li>
          <li>gerar os PDFs com os textos, imagens e links que você cadastrou;</li>
          <li>enviar e-mails transacionais, como confirmação de conta e redefinição de senha;</li>
          <li>prevenir fraudes, abusos e incidentes de segurança;</li>
          <li>responder solicitações de suporte e cumprir obrigações legais.</li>
        </ul>
        <p>
          As bases legais são a execução de contrato ou procedimentos preliminares (art. 7º, V, da LGPD), o legítimo interesse para segurança e melhoria do serviço (art. 7º, IX) e o cumprimento de obrigação legal quando aplicável. Quando a lei exigir consentimento, ele será pedido de forma clara e poderá ser revogado.
        </p>
      </Section>

      <Section title="4. Com quem compartilhamos">
        <p>Não vendemos dados pessoais. Compartilhamos apenas o necessário com fornecedores que nos ajudam a operar a ferramenta:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong className="font-semibold text-ink">Supabase</strong> — banco de dados, autenticação e armazenamento privado das imagens enviadas.
          </li>
          <li>
            <strong className="font-semibold text-ink">Vercel</strong> — hospedagem do site e execução do gerador de PDF.
          </li>
          <li>
            <strong className="font-semibold text-ink">Provedor de e-mail transacional</strong> — envio de mensagens de confirmação e recuperação de senha.
          </li>
          <li>
            <strong className="font-semibold text-ink">Autoridades públicas</strong> — quando houver ordem legal ou judicial.
          </li>
        </ul>
        <p>
          Esses fornecedores podem processar dados em servidores fora do Brasil. Nesses casos, adotamos salvaguardas contratuais e técnicos adequados, como cláusulas contratuais padrão e controles de acesso.
        </p>
      </Section>

      <Section title="5. Por quanto tempo guardamos">
        <p>
          Mantemos os dados da conta e dos cartões enquanto a conta estiver ativa. Quando você exclui um cartão, ele e as imagens associadas são apagados. Quando você exclui a conta, o perfil, os cartões e as imagens são removidos; cópias de segurança eventualmente existentes são descartadas nos prazos técnicos normais do provedor. Registros de acesso podem ser mantidos por prazo legal, conforme o Marco Civil da Internet.
        </p>
      </Section>

      <Section title="6. Seus direitos">
        <p>Você pode, a qualquer momento, solicitar:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>confirmação de tratamento e acesso aos dados;</li>
          <li>correção de dados incompletos, inexatos ou desatualizados;</li>
          <li>anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade;</li>
          <li>portabilidade, quando aplicável;</li>
          <li>informação sobre compartilhamentos e sobre a consequência de não fornecer consentimento;</li>
          <li>revogação do consentimento e oposição a tratamentos baseados em legítimo interesse.</li>
        </ul>
        <p>
          Muitos desses pedidos podem ser feitos diretamente na página{' '}
          <Link href="/conta" className="font-semibold text-accent underline decoration-accent/30 underline-offset-4">
            Conta
          </Link>
          , como atualizar o nome, excluir cartões e excluir a conta. Para os demais, escreva para {brand.supportEmail}. Responderemos nos prazos previstos na LGPD.
        </p>
      </Section>

      <Section title="7. Cookies e armazenamento local">
        <p>
          Usamos apenas cookies essenciais para manter a sua sessão autenticada e proteger o formulário contra fraudes. Não usamos cookies de publicidade nem de análise comportamental. Por isso, não há banner de cookies: sem eles, não é possível entrar na sua conta.
        </p>
      </Section>

      <Section title="8. Segurança">
        <p>
          Adotamos medidas técnicas para proteger os seus dados, como controle de acesso por linha (RLS) no banco, armazenamento privado de imagens com links temporários e validação de arquivos enviados. Nenhum sistema é totalmente imune a incidentes. Se ocorrer um incidente relevante, comunicaremos os titulares afetados e a Autoridade Nacional de Proteção de Dados, conforme a lei.
        </p>
      </Section>

      <Section title="9. Crianças e adolescentes">
        <p>
          A ferramenta é destinada a maiores de 18 anos que atuam como profissionais ou empreendedores. Não coletamos intencionalmente dados de crianças ou adolescentes. Se percebermos esse tipo de cadastro, a conta será encerrada.
        </p>
      </Section>

      <Section title="10. Mudanças nesta política">
        <p>
          Podemos atualizar esta política para refletir mudanças no serviço ou na lei. A data de atualização fica sempre no topo. Mudanças relevantes serão avisadas por e-mail ou por aviso na ferramenta antes de entrar em vigor.
        </p>
      </Section>

      <Section title="11. Contato">
        <p>
          Para exercer seus direitos ou tirar dúvidas sobre privacidade, fale com a gente em {brand.supportEmail}. Se preferir, consulte também os{' '}
          <Link href="/termos" className="font-semibold text-accent underline decoration-accent/30 underline-offset-4">
            Termos de uso
          </Link>
          .
        </p>
      </Section>
    </article>
  );
}
