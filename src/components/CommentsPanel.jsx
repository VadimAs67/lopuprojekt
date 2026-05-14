import { MessageCircle, Send } from 'lucide-react';
import { useState } from 'react';

export default function CommentsPanel({ station, comments, onAddComment }) {
  const [text, setText] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const cleanText = text.trim();

    if (!station || !cleanText) {
      return;
    }

    onAddComment(station.id, cleanText.slice(0, 180));
    setText('');
  }

  if (!station) {
    return null;
  }

  return (
    <section className="fixed bottom-4 right-4 z-[620] hidden w-96 rounded-2xl border border-white/10 bg-panel p-4 shadow-glow backdrop-blur-2xl xl:block">
      <div className="mb-3 flex items-center gap-2">
        <div className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-400/15 text-emerald-300">
          <MessageCircle size={18} />
        </div>
        <div className="min-w-0">
          <h2 className="truncate font-black text-white">Kommentaarid</h2>
          <p className="truncate text-xs text-slate-400">{station.name}</p>
        </div>
      </div>

      <div className="custom-scroll max-h-40 space-y-2 overflow-y-auto pr-1">
        {comments.map((comment, index) => (
          <div key={`${comment}-${index}`} className="break-words rounded-xl bg-white/[0.07] p-3 text-sm text-slate-200">
            {comment}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={180}
          placeholder="Lisa tähelepanek hinna kohta"
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-300/70"
        />
        <button
          className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-400 text-ink transition hover:bg-emerald-300"
          aria-label="Lisa kommentaar"
        >
          <Send size={17} />
        </button>
      </form>
    </section>
  );
}
