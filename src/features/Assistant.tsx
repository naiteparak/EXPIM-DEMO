import { useRef, useState } from 'react';
import { ArrowUp, Sparkles } from 'lucide-react';
import { Panel } from '../components/ui/Panel';
import { Button } from '../components/ui/button';
import { AnswerCard } from '../components/assistant/AnswerCard';
import type { Answer } from '../lib/assistant';
import { examples } from '../lib/questions';
import type { Period } from '../lib/contracts';
import { useAsk } from '../hooks/assistant';
import '../components/assistant/assistant.css';

type Props = { range: Period; onlineAvailable: boolean };

function Conversation({ range, onlineAvailable }: Props) {
  const [draft, setDraft] = useState('');
  const [history, setHistory] = useState<
    { question: string; answer: Answer }[]
  >([]);
  const log = useRef<HTMLDivElement>(null);
  const ask = useAsk();
  function send(question: string) {
    if (!question.trim() || ask.isPending) return;
    setDraft('');
    ask.mutate(
      { question: question.trim(), range, online: onlineAvailable },
      {
        onSuccess: (answer) => {
          setHistory((old) => [...old.slice(-9), { question, answer }]);
          requestAnimationFrame(() =>
            log.current?.lastElementChild?.scrollIntoView({ block: 'start' }),
          );
        },
        onError: () => setDraft(question),
      },
    );
  }
  return (
    <div className="conversation">
      <div className="chat-log" ref={log} aria-live="polite">
        {!history.length && (
          <div className="intro">
            <Sparkles size={23} />
            <h2>Что проверить в отчёте?</h2>
            <div>
              {onlineAvailable
                ? 'OpenAI получит вопрос и показатели за выбранный период.'
                : 'Без ключа OpenAI доступны шесть готовых расчётов.'}
            </div>
          </div>
        )}
        <div className="prompts">
          {examples.map((example) => (
            <button
              key={example}
              disabled={ask.isPending}
              onClick={() => send(example)}
            >
              {example}
            </button>
          ))}
        </div>
        {history.map((item, i) => (
          <AnswerCard key={i} {...item} />
        ))}
        {ask.isPending && <small>Готовлю ответ…</small>}
      </div>
      <form
        className="ask-form"
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        {ask.error && <span role="alert">{ask.error.message}</span>}
        <div>
          <input
            aria-label="Вопрос по отчёту"
            placeholder="Спросите о финансах"
            maxLength={500}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <Button
            className="primary"
            aria-label="Отправить"
            disabled={ask.isPending || !draft.trim()}
          >
            <ArrowUp size={20} />
          </Button>
        </div>
      </form>
    </div>
  );
}
export function Assistant(props: Props) {
  return (
    <Panel
      drawer
      title="Финансовый ассистент"
      trigger={
        <Button variant="outline" className="assistant-trigger">
          <Sparkles size={16} />
          Ассистент
        </Button>
      }
    >
      <Conversation {...props} />
    </Panel>
  );
}
