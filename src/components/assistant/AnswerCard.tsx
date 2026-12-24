import { ValueLine } from '../ui/ValueLine';
import type { Answer } from '../../lib/assistant';
export function AnswerCard({
  question,
  answer,
}: {
  question: string;
  answer: Answer;
}) {
  return (
    <div className="assistant-pair">
      <div className="asked">{question}</div>
      <div className="answer-card">
        {answer.mode === 'openai' && (
          <small className="ai-source">OpenAI · {answer.model}</small>
        )}
        <h3>{answer.title}</h3>
        <div>{answer.text}</div>
        {answer.facts.length > 0 && (
          <div className="facts">
            {answer.facts.map(([key, value]) => (
              <ValueLine key={key} label={key}>
                {value}
              </ValueLine>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
