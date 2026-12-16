import type { Guide } from '@/content';

export function GuideView({ guide }: { guide: Guide }) {
  return (
    <div className="grid gap-4">
      <div>
        <h3 className="mb-1 font-bold">O que fazer</h3>
        <ol className="grid list-decimal gap-1 pl-5">{guide.doThis.map((x, i) => <li key={i}>{x}</li>)}</ol>
      </div>
      <div>
        <h3 className="mb-1 font-bold">Preste atenção em</h3>
        <ul className="grid list-disc gap-1 pl-5">{guide.watchOut.map((x, i) => <li key={i}>{x}</li>)}</ul>
      </div>
      <div className="rounded-lg border border-ln bg-sf2 p-3">
        <h3 className="font-bold">Exemplo</h3>
        <p className="mt-1 font-semibold">{guide.example.title}</p>
        <p className="text-ink2">{guide.example.body}</p>
        {guide.example.code && (
          <pre className="mt-2 overflow-x-auto rounded-md bg-[#161a24] p-3 text-[14px] leading-relaxed text-[#e8ebf2]"><code>{guide.example.code}</code></pre>
        )}
      </div>
    </div>
  );
}
