'use client'
import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center space-y-8">
        <div className="space-y-3">
          <h1 className="text-6xl font-bold tracking-tight">
            Flow<span className="text-blue-500">Mind</span>
          </h1>
          <p className="text-gray-400 text-xl leading-relaxed">
            Gerenciador de projetos onde a IA prioriza tarefas,
            estima horas e detecta gargalos automaticamente.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 text-left">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-2">
            <span className="text-2xl">⚡</span>
            <p className="font-semibold text-sm">Estimativas inteligentes</p>
            <p className="text-gray-500 text-xs">RAG com historico real do projeto</p>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-2">
            <span className="text-2xl">🔍</span>
            <p className="font-semibold text-sm">Deteccao de bloqueios</p>
            <p className="text-gray-500 text-xs">Agente varre o board periodicamente</p>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-2">
            <span className="text-2xl">📊</span>
            <p className="font-semibold text-sm">Priorizacao automatica</p>
            <p className="text-gray-500 text-xs">Score de prioridade por IA</p>
          </div>
        </div>

        <div className="flex gap-3 justify-center">
          <Link
            href="/dashboard"
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
          >
            Abrir Dashboard
          </Link>
        </div>
      </div>
    </main>
  )
}