import type { Metadata } from 'next';
import Link from 'next/link';
import { brand } from '@/config/brand';

export const metadata: Metadata = {
  title: 'Termos de uso',
  description: 'Condições de uso da ferramenta Cartão do Bairro para criação de cartões digitais em PDF.',
  alternates: { canonical: '/termos' },
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-9">
      <h2 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.02em] text-ink">{title}</h2>
      <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-muted">{children}</div>
    </section>
  );
}

export default function TermosPage() {
  return (
    <article>
      <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-accent">Documento legal</p>
      <h1 className="mt-3 font-display text-[40px] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-[48px]">Termos de uso</h1>
      <p className="mt-4 text-[15px] leading-relaxed text-muted">
        Estes termos valem para o uso do <strong className="font-semibold text-ink">{brand.name}</strong>, ferramenta gratuita para criação e download de cartões digitais em PDF. Ao criar uma conta ou usar o serviço, você concorda com o que está aqui. Se não concordar, não use a ferramenta.
      </p>
      <p className="mt-2 text-[13px] text-muted/80">Última atualização: 17 de dezembro de 2026.</p>

      <Section title="1. O que o serviço faz">
        <p>
          O {brand.name} permite que você monte cartões digitais com textos, imagens, botões de contato, catálogo de itens e preços, e baixe o resultado em PDF. O arquivo gerado é seu para compartilhar onde quiser.
        </p>
        <p>
          A ferramenta não hospeda uma página pública do seu cartão, não intermedeia pedidos, agendamentos ou pagamentos e não garante vendas. Os botões do PDF apenas abrem links escolhidos por você, como WhatsApp, telefone, Instagram ou mapas. A conversa e o atendimento acontecem fora da plataforma, sob sua responsabilidade.
        </p>
        <p>
          Nesta fase o uso é gratuito. O {brand.name} poderá, no futuro, passar a fazer parte de um plano da vitrine do bairro, com condições que serão informadas com antecedência.
        </p>
      </Section>

      <Section title="2. Sua conta">
        <ul className="list-disc space-y-2 pl-5">
          <li>Você deve ter pelo menos 18 anos e fornecer informações verdadeiras no cadastro.</li>
          <li>Você é responsável por manter a senha em sigilo e por toda atividade feita na sua conta.</li>
          <li>Avise a gente pelo e-mail {brand.supportEmail} se perceber uso não autorizado.</li>
          <li>Você pode excluir a conta e todos os cartões a qualquer momento na página “Conta”.</li>
        </ul>
      </Section>

      <Section title="3. Seu conteúdo e suas responsabilidades">
        <p>
          Você mantém a titularidade de tudo o que envia para a ferramenta: textos, logo, fotos, preços, links e números de contato. Ao usar o serviço, você nos autoriza a armazenar, processar e exibir esse conteúdo apenas para montar e gerar os seus cartões.
        </p>
        <p>Você se compromete a:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>ter direito de usar as imagens, marcas e textos que enviar;</li>
          <li>informar preços, horários e condições de forma verdadeira e atualizada;</li>
          <li>usar números e perfis que sejam seus ou que você esteja autorizado a divulgar;</li>
          <li>não publicar conteúdo ilegal, enganoso, ofensivo, discriminatório, que viole direitos de terceiros ou que espalhe golpes, malware ou phishing.</li>
        </ul>
        <p>
          Você é o único responsável pelo conteúdo e pelos links do seu cartão, bem como pela relação comercial com os seus clientes. Podemos remover conteúdo ou suspender contas que violem estes termos ou a lei.
        </p>
      </Section>

      <Section title="4. Uso aceitável">
        <ul className="list-disc space-y-2 pl-5">
          <li>Não tente burlar limites, acessar dados de outras contas, testar falhas de segurança sem autorização ou sobrecarregar o serviço.</li>
          <li>Não use robôs ou automações para gerar PDFs em massa nem para raspar a ferramenta.</li>
          <li>Os limites de cartões, categorias, itens, tamanho de imagens e páginas podem ser ajustados para manter o serviço saudável para todos.</li>
        </ul>
      </Section>

      <Section title="5. Disponibilidade e mudanças">
        <p>
          Fazemos o possível para manter a ferramenta no ar e funcionando bem, mas ela é fornecida “como está”. Podemos mudar recursos, modelos, limites ou interromper o serviço temporariamente para manutenção, atualização ou por motivos fora do nosso controle, sem garantia de disponibilidade ininterrupta.
        </p>
        <p>
          Os modelos e a marca do {brand.name} podem ser atualizados com o tempo. Se você tiver cartões salvos, avisaremos com antecedência razoável caso alguma mudança relevante afete o acesso ou a edição deles.
        </p>
      </Section>

      <Section title="6. Modelos e propriedade intelectual">
        <p>
          Os layouts, combinações de cores, tipografias, textos de interface, marca e código da ferramenta pertencem ao {brand.name} e são protegidos pela lei. Você pode usar os modelos para os seus negócios e compartilhar os PDFs gerados livremente, inclusive com clientes, mas não pode revender, redistribuir ou copiar os modelos como se fossem seus.
        </p>
      </Section>

      <Section title="7. Encerramento">
        <p>
          Você pode parar de usar e excluir sua conta quando quiser. Podemos suspender ou encerrar contas que descumpram estes termos, com aviso quando possível. Após a exclusão, os cartões e imagens são apagados, conforme explicado na{' '}
          <Link href="/privacidade" className="font-semibold text-accent underline decoration-accent/30 underline-offset-4">
            Política de Privacidade
          </Link>
          .
        </p>
      </Section>

      <Section title="8. Contato e legislação">
        <p>
          Dúvidas sobre estes termos podem ser enviadas para {brand.supportEmail}. Este documento é regido pelas leis brasileiras, inclusive pelo Código de Defesa do Consumidor quando aplicável. Fica eleito o foro do domicílio do usuário para relações de consumo.
        </p>
        <p className="rounded-2xl border border-line bg-surface p-4 text-[13px]">
          Observação de transparência: o {brand.name} é um nome provisório. Os dados empresariais definitivos (razão social, CNPJ e endereço) serão publicados nesta página e na Política de Privacidade antes da operação comercial da vitrine.
        </p>
      </Section>
    </article>
  );
}
