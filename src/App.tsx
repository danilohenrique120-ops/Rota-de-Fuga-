/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Timer, Trophy, Skull, Lock, ShieldCheck } from 'lucide-react';

// Base de Dados
const QUESTIONS = [
  { id: 1, pergunta: "Qual é o Equipamento de Proteção Individual (EPI) obrigatório para proteger a cabeça contra impactos e quedas de objetos?", opcoes: ["Luva de vaqueta", "Capacete de segurança", "Protetor auricular", "Bota com biqueira"], correta: 1 },
  { id: 2, pergunta: "Ao descer ou subir escadas (com corrimão) dentro da empresa, qual é a atitude segura?", opcoes: ["Descer correndo para ganhar tempo", "Descer checando o WhatsApp no celular", "Segurar no corrimão e não usar o celular", "Descer de costas conversando com o colega"], correta: 2 },
  { id: 3, pergunta: "Você vê um colega operando uma máquina sem óculos de proteção. O que você faz?", opcoes: ["Ignora, pois ele sabe o que faz", "Aborda o colega e solicita o uso do EPI (Abordagem Comportamental)", "Grita com ele de longe", "Tira uma foto para postar no grupo"], correta: 1 },
  { id: 4, pergunta: "Qual extintor NUNCA deve ser usado em um incêndio elétrico (Classe C)?", opcoes: ["Pó Químico Seco (PQS)", "Gás Carbônico (CO2)", "Água Pressurizada (H2O)"], correta: 2 },
  { id: 5, pergunta: "O que significa a sigla LOTO (ou Bloqueio e Etiquetagem)?", opcoes: ["Limpeza e Organização Total da Oficina", "Lockout & Tagout (Bloquear e Etiquetar energias perigosas)", "Logística de Transporte Operacional", "Local de Trabalho Ocupado"], correta: 1 },
  { id: 6, pergunta: "Na 'Hierarquia de Controle de Riscos' (pirâmide invertida), qual medida é tecnicamente considerada a MENOS eficaz, devendo ser usada apenas como último recurso?", opcoes: ["Eliminação do Risco", "Controle de Engenharia", "EPI (Equipamento de Proteção Individual)", "Substituição do Perigo"], correta: 2 },
  { id: 7, pergunta: "No Diamante de Hommel (Risco Químico), o losango VERMELHO indica qual risco?", opcoes: ["Risco à Saúde (Toxicidade)", "Risco de Inflamabilidade", "Risco de Reatividade (Explosão)", "Risco Específico (Oxidante/Ácido)"], correta: 1 }
];

type GameState = 'LOCKED' | 'QUIZ' | 'ELIMINATED' | 'VICTORY';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('LOCKED');
  const [playerName, setPlayerName] = useState('');
  const [password, setPassword] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [elapsedTime, setElapsedTime] = useState('0.000');
  const [winCode, setWinCode] = useState('');
  
  const timerRef = useRef<number | null>(null);

  // Verificação de persistência ao carregar
  useEffect(() => {
    const savedStatus = localStorage.getItem('sipateva_status');
    const savedName = localStorage.getItem('sipateva_name');
    const savedTime = localStorage.getItem('sipateva_time');
    const savedCode = localStorage.getItem('sipateva_code');

    if (savedStatus === 'eliminated') {
      setGameState('ELIMINATED');
    } else if (savedStatus === 'victory') {
      setGameState('VICTORY');
      setPlayerName(savedName || '');
      setElapsedTime(savedTime || '0.000');
      setWinCode(savedCode || '');
    }
  }, []);

  // Cronômetro em tempo real
  useEffect(() => {
    if (gameState === 'QUIZ') {
      timerRef.current = window.setInterval(() => {
        const now = performance.now();
        const diff = ((now - startTime) / 1000).toFixed(3);
        setElapsedTime(diff);
      }, 37);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [gameState, startTime]);

  const handleStart = () => {
    if (!playerName.trim()) {
      alert("Identificação obrigatória.");
      return;
    }
    if (password !== 'SIPATEVA2026') {
      alert("ACESSO NEGADO: Senha incorreta.");
      return;
    }
    setStartTime(performance.now());
    setGameState('QUIZ');
  };

  const handleAnswer = (index: number) => {
    if (index === QUESTIONS[currentQuestion].correta) {
      if (currentQuestion + 1 < QUESTIONS.length) {
        setCurrentQuestion(prev => prev + 1);
      } else {
        const finalTime = elapsedTime;
        const code = `#WIN-${Math.random().toString(36).substring(2, 7).toUpperCase()}X`;
        setWinCode(code);
        setGameState('VICTORY');
        localStorage.setItem('sipateva_status', 'victory');
        localStorage.setItem('sipateva_name', playerName);
        localStorage.setItem('sipateva_time', finalTime);
        localStorage.setItem('sipateva_code', code);
      }
    } else {
      setGameState('ELIMINATED');
      localStorage.setItem('sipateva_status', 'eliminated');
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white overflow-hidden font-sans selection:bg-yellow-400 selection:text-black">
      <AnimatePresence mode="wait">
        
        {/* TELA DE BLOQUEIO */}
        {gameState === 'LOCKED' && (
          <motion.div 
            key="locked"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="h-screen flex flex-col items-center justify-center p-8"
          >
            <div className="mb-12 text-center">
              <motion.div 
                initial={{ scale: 0.8 }} animate={{ scale: 1 }}
                className="inline-block p-3 bg-yellow-400 text-black rounded-xl mb-4"
              >
                <Lock size={32} />
              </motion.div>
              <h1 className="text-4xl font-black italic uppercase tracking-tighter text-yellow-400 leading-none">
                Rota de Fuga
              </h1>
              <p className="text-[10px] tracking-[0.4em] uppercase font-bold opacity-50 mt-2">
                SIPATEVA 2026
              </p>
            </div>

            <div className="w-full max-w-xs space-y-4">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="NOME COMPLETO"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value.toUpperCase())}
                  className="w-full bg-neutral-900 border-2 border-neutral-800 p-4 rounded-xl focus:border-yellow-400 outline-none transition-all font-bold text-center"
                />
              </div>
              <div className="relative">
                <input 
                  type="password" 
                  placeholder="SENHA DE ACESSO"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-neutral-900 border-2 border-neutral-800 p-4 rounded-xl focus:border-yellow-400 outline-none transition-all font-bold text-center"
                />
              </div>
              <button 
                onClick={handleStart}
                className="w-full bg-yellow-400 text-black font-black py-5 rounded-xl uppercase tracking-widest shadow-[0_0_20px_rgba(250,204,21,0.2)] active:scale-95 transition-all"
              >
                Iniciar Protocolo
              </button>
            </div>
            
            <p className="absolute bottom-8 text-[9px] uppercase opacity-30 font-bold tracking-widest">
              Acesso Restrito • Segurança Industrial
            </p>
          </motion.div>
        )}

        {/* TELA DE QUIZ */}
        {gameState === 'QUIZ' && (
          <motion.div 
            key="quiz"
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            className="h-screen flex flex-col pt-20 p-6"
          >
            {/* Header Fixo */}
            <div className="fixed top-0 left-0 w-full bg-neutral-900 border-b-4 border-yellow-400 p-4 flex justify-between items-center z-50 shadow-2xl">
              <div>
                <p className="text-[8px] uppercase font-black opacity-50 leading-none mb-1">Progresso</p>
                <p className="text-yellow-400 font-black text-sm tracking-tighter">
                  {String(currentQuestion + 1).padStart(2, '0')} / {String(QUESTIONS.length).padStart(2, '0')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[8px] uppercase font-black opacity-50 leading-none mb-1">Tempo de Fuga</p>
                <div className="flex items-center gap-2 text-yellow-400">
                  <Timer size={16} className="animate-pulse" />
                  <p className="text-2xl font-black font-mono leading-none">{elapsedTime}s</p>
                </div>
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-center">
              <motion.h2 
                key={currentQuestion}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="text-xl font-black mb-8 border-l-4 border-yellow-400 pl-4 leading-tight"
              >
                {QUESTIONS[currentQuestion].pergunta}
              </motion.h2>

              <div className="space-y-3">
                {QUESTIONS[currentQuestion].opcoes.map((opt, idx) => (
                  <motion.button
                    key={idx}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleAnswer(idx)}
                    className="w-full bg-neutral-900 border-2 border-neutral-800 p-4 rounded-xl text-left font-bold text-sm hover:border-neutral-700 active:bg-yellow-400 active:text-black transition-colors"
                  >
                    {opt}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Faixa de Segurança Inferior */}
            <div className="absolute bottom-0 left-0 w-full h-2 overflow-hidden flex">
              {[...Array(20)].map((_, i) => (
                <div key={i} className={`h-full w-8 skew-x-[-45deg] ${i % 2 === 0 ? 'bg-yellow-400' : 'bg-black'}`} />
              ))}
            </div>
          </motion.div>
        )}

        {/* TELA DE ELIMINADO */}
        {gameState === 'ELIMINATED' && (
          <motion.div 
            key="death"
            initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }}
            className="h-screen bg-[#8B0000] flex flex-col items-center justify-center p-8 text-center"
          >
            <Skull size={80} className="mb-6 text-white animate-bounce" />
            <div className="border-8 border-white p-4 mb-6">
              <h1 className="text-5xl font-black uppercase italic tracking-tighter">ELIMINADO</h1>
            </div>
            <p className="text-xl font-black mb-4 uppercase">Fim da linha para você.</p>
            <p className="opacity-80 text-sm max-w-xs font-medium">
              Você falhou em seguir os protocolos de segurança. O acesso ao sistema foi bloqueado permanentemente.
            </p>
            <div className="mt-16 opacity-20 w-full h-4 overflow-hidden flex">
              {[...Array(20)].map((_, i) => (
                <div key={i} className={`h-full w-8 skew-x-[-45deg] ${i % 2 === 0 ? 'bg-white' : 'bg-[#8B0000]'}`} />
              ))}
            </div>
          </motion.div>
        )}

        {/* TELA DE VITÓRIA */}
        {gameState === 'VICTORY' && (
          <motion.div 
            key="victory"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="h-screen bg-gradient-to-br from-green-800 to-emerald-950 flex flex-col items-center justify-center p-8 text-center"
          >
            <Trophy size={60} className="mb-4 text-yellow-400" />
            <div className="mb-8">
              <div className="bg-yellow-400 text-black px-4 py-1 text-[10px] font-black uppercase inline-block mb-2 rounded">
                Sobrevivente Confirmado
              </div>
              <h1 className="text-4xl font-black uppercase tracking-tighter">{playerName}</h1>
            </div>

            <div className="bg-black/40 p-8 rounded-3xl border-2 border-white/10 w-full max-w-xs mb-8 backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-[0.2em] opacity-60 mb-2 font-black">Tempo Final</p>
              <p className="text-5xl font-black font-mono text-yellow-400 tracking-tighter">
                {elapsedTime}s
              </p>
            </div>

            <div className="mb-10">
              <p className="text-[9px] uppercase opacity-50 mb-1 font-bold">Autenticação de Vitória</p>
              <p className="text-2xl font-black font-mono tracking-widest">{winCode}</p>
            </div>

            <div className="w-full bg-black/30 p-5 rounded-2xl border border-yellow-500/30">
              <ShieldCheck className="mx-auto mb-2 text-yellow-400" size={24} />
              <p className="text-xs font-bold leading-tight uppercase">
                Apresente esta tela no palco!<br/>
                <span className="text-yellow-400">O menor tempo leva o prêmio.</span>
              </p>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
