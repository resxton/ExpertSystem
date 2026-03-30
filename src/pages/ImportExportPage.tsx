import { useRef, useState } from 'react';
import { Download, Upload, AlertCircle, CheckCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
import type { KnowledgeBase } from '../types';

export function ImportExportPage() {
  const { getActiveKB, importKB } = useStore();
  const kb = getActiveKB();
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const handleExport = () => {
    if (!kb) return;
    const json = JSON.stringify(kb, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${kb.name.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus({ type: 'ok', msg: `Экспортировано: ${kb.name}.json` });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string) as KnowledgeBase;
        // Basic validation
        if (!data.id || !data.name || !Array.isArray(data.rules)) {
          throw new Error('Неверный формат файла: ожидается KnowledgeBase JSON.');
        }
        importKB(data);
        setStatus({
          type: 'ok',
          msg: `Импортировано: "${data.name}" — ${data.rules.length} правил, ${data.facts.length} фактов, ${data.questions.length} вопросов.`,
        });
      } catch (err) {
        setStatus({ type: 'err', msg: `Ошибка импорта: ${(err as Error).message}` });
      }
      // Reset input
      if (fileRef.current) fileRef.current.value = '';
    };
    reader.readAsText(file);
  };

  if (!kb) return <p className="text-gray-500">База знаний не выбрана.</p>;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Импорт / Экспорт</h2>
        <p className="text-sm text-gray-500 mt-1">
          Сохраняйте и загружайте базы знаний в формате JSON.
        </p>
      </div>

      {/* Status */}
      {status && (
        <div
          className={`flex items-start gap-3 rounded-xl p-4 text-sm ${
            status.type === 'ok'
              ? 'bg-green-50 border border-green-200 text-green-800'
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}
        >
          {status.type === 'ok' ? <CheckCircle size={16} className="mt-0.5 flex-shrink-0" /> : <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />}
          {status.msg}
        </div>
      )}

      {/* Export */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 space-y-4">
        <div>
          <h3 className="font-semibold text-gray-800">Экспорт текущей базы знаний</h3>
          <p className="text-sm text-gray-500 mt-1">
            Скачать <strong>{kb.name}</strong> как JSON файл.
          </p>
        </div>
        <div className="bg-gray-50 rounded-lg p-4 text-xs font-mono text-gray-600 overflow-auto max-h-48">
          {JSON.stringify({ id: kb.id, name: kb.name, rules: `(${kb.rules.length} шт.)`, facts: `(${kb.facts.length} шт.)`, questions: `(${kb.questions.length} шт.)` }, null, 2)}
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
        >
          <Download size={16} /> Скачать JSON
        </button>
      </div>

      {/* Import */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 space-y-4">
        <div>
          <h3 className="font-semibold text-gray-800">Импорт базы знаний</h3>
          <p className="text-sm text-gray-500 mt-1">
            Загрузите JSON файл в формате экспорта. Если база с таким ID уже существует — она будет обновлена.
          </p>
        </div>
        <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center">
          <Upload size={24} className="text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-500 mb-3">Перетащите JSON или нажмите кнопку</p>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 mx-auto border border-gray-300 text-gray-600 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
          >
            <Upload size={15} /> Выбрать файл
          </button>
          <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
        </div>
      </div>

      {/* Format reference */}
      <div className="rounded-xl border border-gray-100 bg-gray-50 p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Структура JSON</h3>
        <pre className="text-xs text-gray-600 overflow-auto leading-relaxed">{`{
  "id": "уникальный-id",
  "name": "Название базы знаний",
  "description": "Описание (опционально)",
  "version": "1.0.0",
  "facts": [
    {
      "id": "f1",
      "name": "factName",       // системное имя (camelCase)
      "displayName": "Факт",    // отображаемое
      "type": "string",         // string | number | boolean
      "possibleValues": ["yes","no"],
      "isInput": true,          // спрашивать у пользователя
      "isGoal": false           // это заключение?
    }
  ],
  "questions": [
    {
      "id": "q1",
      "text": "Нравится ли вам математика?",
      "factName": "likesMath",
      "type": "boolean",        // boolean | choice | number | text
      "choices": [
        {"label": "Да", "value": "yes"},
        {"label": "Нет", "value": "no"}
      ],
      "order": 1
    }
  ],
  "rules": [
    {
      "id": "r1",
      "name": "Название правила",
      "conditionLogic": "AND",  // AND | OR
      "conditions": [
        {
          "id": "c1",
          "factName": "likesMath",
          "operator": "eq",     // eq|neq|gt|lt|gte|lte|contains
          "value": "yes"
        }
      ],
      "action": {
        "factName": "technicalMindset",
        "value": "yes"
      },
      "priority": 50,
      "enabled": true,
      "tags": ["tier1"]
    }
  ]
}`}</pre>
      </div>
    </div>
  );
}
