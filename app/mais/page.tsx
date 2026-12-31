import Link from 'next/link';

const ITEMS = [
  ['/mais/notificacoes', '🔔', 'Notificações', 'Escolha quais avisos chegam no celular'],
  ['/calendario', '🗓️', 'Calendário', 'Sua semana inteira, por categoria'],
  ['/plano', '🗺️', 'Plano 2027 e horários', 'Metas, horários padrão e backup'],
  ['/revisao', '🔁', 'Revisão', 'Cartões para não esquecer'],
  ['/entrar', '☁️', 'Conta', 'Os mesmos dados no celular e no computador'],
];

export default function MaisPage() {
  return (
    <div className="grid gap-4">
      <h1 className="text-[28px] font-bold md:text-[34px]">Mais</h1>
      <ul className="grid gap-2">
        {ITEMS.map(([href, icon, title, sub]) => (
          <li key={href}><Link href={href} className="flex min-h-18 items-center gap-4 rounded-xl border border-ln bg-sf px-4 py-3 hover:bg-sf2"><span aria-hidden className="text-3xl">{icon}</span><span className="flex-1"><b className="block text-lg">{title}</b><span className="text-ink2">{sub}</span></span><span aria-hidden className="text-ink3">→</span></Link></li>
        ))}
      </ul>
    </div>
  );
}
