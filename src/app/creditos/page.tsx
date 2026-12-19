import Link from "next/link";
import { ArrowLeft, BookOpen, Scale, Volume2 } from "lucide-react";

export default function CreditosPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-800 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Voltar ao Dicionário</span>
      </Link>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5 text-emerald-900">
          <BookOpen className="h-5 w-5" />
          <h1 className="text-xl font-bold">Créditos e Fontes de Dados</h1>
        </div>

        <div className="space-y-3 text-sm leading-relaxed text-slate-700">
          <p>
            O léxico deste aplicativo é gerado a partir do banco de dados{" "}
            <strong>Eldamo (Elvish Data Model)</strong>, criado e mantido por{" "}
            <strong>Paul Strack</strong>.
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              Site oficial:{" "}
              <a
                href="https://eldamo.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-700 underline"
              >
                https://eldamo.org/
              </a>
            </li>
            <li>
              Repositório:{" "}
              <a
                href="https://github.com/pfstrack/eldamo"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-700 underline"
              >
                github.com/pfstrack/eldamo
              </a>
            </li>
            <li>
              Licença dos dados:{" "}
              <strong>Creative Commons Attribution 4.0 (CC BY 4.0)</strong>.
            </li>
          </ul>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5 text-emerald-900">
          <Volume2 className="h-5 w-5" />
          <h2 className="text-lg font-bold">
            Síntese de Voz Offline (Supertonic 3)
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-slate-700">
          A pronúncia em voz feminina finlandesa offline é gerada localmente no
          navegador com o modelo{" "}
          <strong>Supertonic 3</strong> (Supertone, pesos quantizados INT8),
          executado via <strong>ONNX Runtime Web (WebAssembly)</strong>, sem
          envio de texto para servidores externos.
        </p>
        <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
          <li>
            Modelo:{" "}
            <a
              href="https://huggingface.co/Supertone/supertonic-3"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-700 underline"
            >
              Supertone/supertonic-3
            </a>{" "}
            — Licença <strong>BigScience Open RAIL-M</strong>.
          </li>
          <li>
            Runtime local:{" "}
            <a
              href="https://onnxruntime.ai/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-700 underline"
            >
              ONNX Runtime Web
            </a>{" "}
            (MIT License).
          </li>
        </ul>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5 text-emerald-900">
          <Scale className="h-5 w-5" />
          <h2 className="text-lg font-bold">
            Aviso sobre Direitos Autorais (Tolkien Estate)
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-slate-700">
          As línguas construídas Quenya e Sindarin e seus sistemas de escrita
          foram criados por <strong>J.R.R. Tolkien</strong>. Este projeto tem
          caráter estritamente <strong>educacional, de estudo e sem fins
          lucrativos</strong>, sem afiliação com o Tolkien Estate.
        </p>
      </section>
    </div>
  );
}
