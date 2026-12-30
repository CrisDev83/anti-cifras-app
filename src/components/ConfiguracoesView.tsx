'use client';

import React, { useState } from 'react';

interface ConfiguracoesViewProps {
  nomeInicial?: string;
  emailInicial?: string;
  isPro?: boolean;
  onAbrirAssinatura?: () => void;
  onResetarProgressoLocal?: () => void;
}

export function ConfiguracoesView({
  nomeInicial = 'Aluno Anti-Cifras',
  emailInicial = 'aluno@anticifras.com',
  isPro = false,
  onAbrirAssinatura,
  onResetarProgressoLocal,
}: ConfiguracoesViewProps) {
  const [nome, setNome] = useState(nomeInicial);
  const [email, setEmail] = useState(emailInicial);

  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  const [aviso, setAviso] = useState<string | null>(null);
  const [confirmouReset, setConfirmouReset] = useState(false);

  const mostrarAviso = (msg: string) => {
    setAviso(msg);
    window.setTimeout(() => setAviso(null), 2500);
  };

  const salvarPerfil = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) {
      mostrarAviso('Informe um nome válido.');
      return;
    }
    // No MVP sem backend: feedback local; depois conecta em PATCH /api/perfil
    mostrarAviso('Perfil atualizado.');
  };

  const alterarSenha = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senhaAtual || !novaSenha) {
      mostrarAviso('Preencha a senha atual e a nova senha.');
      return;
    }
    if (novaSenha.length < 6) {
      mostrarAviso('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (novaSenha !== confirmarSenha) {
      mostrarAviso('A confirmação de senha não confere.');
      return;
    }
    setSenhaAtual('');
    setNovaSenha('');
    setConfirmarSenha('');
    // No MVP sem backend: feedback local; depois conecta em POST /api/auth/alterar-senha
    mostrarAviso('Senha alterada.');
  };

  const handleReset = () => {
    if (!confirmouReset) {
      setConfirmouReset(true);
      window.setTimeout(() => setConfirmouReset(false), 4000);
      return;
    }
    onResetarProgressoLocal?.();
    setConfirmouReset(false);
    mostrarAviso('Progresso local resetado.');
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-block rounded border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-primary">
            Conta • MVP Local
          </span>
          <h1 className="mt-2 font-syne text-2xl font-bold text-on-surface">
            Configurações
          </h1>
          <p className="text-sm text-on-surface-variant">
            Gerencie seu perfil, senha, assinatura e dados locais.
          </p>
        </div>

        {aviso && (
          <span className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
            {aviso}
          </span>
        )}
      </div>

      {/* Perfil */}
      <form
        onSubmit={salvarPerfil}
        className="space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container p-5 sm:p-6"
      >
        <div>
          <h2 className="font-syne text-base font-bold text-on-surface">Perfil</h2>
          <p className="text-xs text-on-surface-variant">
            Como você aparece no app e no ranking.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="cfg-nome" className="text-xs font-medium text-on-surface-variant">
              Nome
            </label>
            <input
              id="cfg-nome"
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface outline-none focus:border-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cfg-email" className="text-xs font-medium text-on-surface-variant">
              E-mail
            </label>
            <input
              id="cfg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-on-primary transition hover:bg-primary-container cursor-pointer"
          >
            Salvar alterações
          </button>
        </div>
      </form>

      {/* Segurança / Senha */}
      <form
        onSubmit={alterarSenha}
        className="space-y-4 rounded-2xl border border-outline-variant/40 bg-surface-container p-5 sm:p-6"
      >
        <div>
          <h2 className="font-syne text-base font-bold text-on-surface">Segurança</h2>
          <p className="text-xs text-on-surface-variant">
            Altere sua senha de acesso.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor="cfg-senha-atual" className="text-xs font-medium text-on-surface-variant">
              Senha atual
            </label>
            <input
              id="cfg-senha-atual"
              type="password"
              value={senhaAtual}
              onChange={(e) => setSenhaAtual(e.target.value)}
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface outline-none focus:border-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cfg-nova-senha" className="text-xs font-medium text-on-surface-variant">
              Nova senha
            </label>
            <input
              id="cfg-nova-senha"
              type="password"
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface outline-none focus:border-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cfg-conf-senha" className="text-xs font-medium text-on-surface-variant">
              Confirmar nova senha
            </label>
            <input
              id="cfg-conf-senha"
              type="password"
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-xl border border-outline-variant bg-surface-container-low px-4 py-2 text-xs font-semibold text-on-surface transition hover:border-primary hover:text-primary cursor-pointer"
          >
            Alterar senha
          </button>
        </div>
      </form>

      {/* Plano e Dados Locais */}
      <div className="flex flex-col gap-4 rounded-2xl border border-outline-variant/40 bg-surface-container p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="font-syne text-base font-bold text-on-surface">Assinatura</h2>
            <span
              className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                isPro
                  ? 'bg-primary/15 text-primary'
                  : 'border border-outline-variant/40 bg-surface-container-low text-on-surface-variant'
              }`}
            >
              {isPro ? 'Pro Anual' : 'Gratuito'}
            </span>
          </div>
          <p className="text-xs text-on-surface-variant">
            {isPro
              ? 'Plano anual ativo com renovação automática.'
              : 'R$ 129,90/ano (R$ 10,83/mês). Doação via Pix não ativa o Pro.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {onAbrirAssinatura && (
            <button
              type="button"
              onClick={onAbrirAssinatura}
              className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-on-primary transition hover:bg-primary-container cursor-pointer"
            >
              {isPro ? 'Gerenciar plano' : 'Ver plano / Apoiar'}
            </button>
          )}

          <button
            type="button"
            onClick={handleReset}
            className={`rounded-xl border px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              confirmouReset
                ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {confirmouReset ? 'Confirmar reset' : 'Resetar progresso'}
          </button>
        </div>
      </div>
    </section>
  );
}
