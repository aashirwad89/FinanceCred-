import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  LuBookOpen,
  LuCheck,
  LuCircleCheck,
  LuCircle,
  LuClock,
  LuPlus,
  LuSparkles,
  LuTrash2,
} from 'react-icons/lu';
import { HiOutlineAcademicCap } from 'react-icons/hi2';
import { useApp } from '../context/AppContext';
import { useGsapReveal } from '../hooks/useGsapReveal';
import { ReadinessTask } from '../types';
import { CredScoreGauge } from '../components/ui/CredScoreGauge';
import { ModalDialog } from '../components/ui/ModalDialog';
import { formatShortDate } from '../utils/format';

export const CredScorePage: React.FC = () => {
  const {
    state,
    activeEntrepreneur,
    activeCredScore,
    toggleTaskCompletion,
    addTask,
    deleteTask,
    toggleModuleCompletion,
  } = useApp();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const academyRef = useRef<HTMLDivElement | null>(null);

  useGsapReveal(containerRef, {
    selector: '[data-cred-reveal]',
    stagger: 0.06,
    y: 16,
    scrollTrigger: false,
    disabled: state.settings.reducedMotion,
  });

  useGsapReveal(academyRef, {
    selector: '[data-academy-card]',
    stagger: 0.08,
    y: 20,
    scrollTrigger: true,
    disabled: state.settings.reducedMotion,
  });

  const [taskFilter, setTaskFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] =
    useState<ReadinessTask['category']>('Financial Controls');
  const [newTaskPriority, setNewTaskPriority] =
    useState<ReadinessTask['priority']>('high');
  const [newTaskImpact, setNewTaskImpact] = useState('20');

  const entTasks = useMemo(
    () => state.tasks.filter((t) => t.entrepreneurId === activeEntrepreneur.id),
    [state.tasks, activeEntrepreneur.id]
  );

  const visibleTasks = useMemo(() => {
    return entTasks.filter((t) => {
      if (taskFilter === 'pending') return !t.completed;
      if (taskFilter === 'completed') return t.completed;
      return true;
    });
  }, [entTasks, taskFilter]);

  const pillars = [
    {
      label: 'Cash-Flow Health & Runway',
      weight: '30%',
      score: activeCredScore.cashFlowScore,
      desc: 'Calculated from live ledger inflows, operating margin, and runway coverage.',
    },
    {
      label: 'Readiness Milestones',
      weight: '24%',
      score: activeCredScore.readinessTasksScore,
      desc: 'Weighted completion of due-diligence, cap table, and financial control tasks.',
    },
    {
      label: 'Budget Discipline',
      weight: '20%',
      score: activeCredScore.budgetDisciplineScore,
      desc: 'Tracks monthly operating expenses against your defined category caps.',
    },
    {
      label: 'Founder Financial Literacy',
      weight: '14%',
      score: activeCredScore.literacyScore,
      desc: 'Verified completion of Finance Cred executive academy modules.',
    },
    {
      label: 'Venture Profile Completeness',
      weight: '12%',
      score: activeCredScore.ventureProfileScore,
      desc: 'Startup revenue model, traction metrics, and capital targets on file.',
    },
  ];

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addTask({
      entrepreneurId: activeEntrepreneur.id,
      title: newTaskTitle.trim(),
      category: newTaskCategory,
      impactPoints: Math.max(5, Math.min(40, Number(newTaskImpact) || 15)),
      dueDate: '2027-01-15',
      completed: false,
      priority: newTaskPriority,
    });
    setNewTaskTitle('');
    setTaskModalOpen(false);
  };

  return (
    <div ref={containerRef} className="space-y-6">
      <div
        data-cred-reveal
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#20B99A]">
            Cred Score Intelligence
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B172A] sm:text-3xl">
            Financial Readiness & Academy
          </h1>
          <p className="mt-1 text-sm text-[#5E6C80]">
            Complete milestones and learning modules below to watch{' '}
            <strong className="text-[#0B172A]">{activeEntrepreneur.companyName}</strong>&apos;s
            Cred Score respond in real time.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setTaskModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B172A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#172B49]"
        >
          <LuPlus className="h-4 w-4 text-[#20B99A]" />
          Add Readiness Task
        </button>
      </div>

      {/* Gauge + 5-Pillar Live Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div
          data-cred-reveal
          className="fc-card flex flex-col items-center justify-center p-6 text-center lg:col-span-4"
        >
          <CredScoreGauge
            score={activeCredScore.totalScore}
            tier={activeCredScore.tier}
            size={212}
            strokeWidth={12}
          />
          <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#5E6C80]">
            Scores above <strong className="font-mono text-[#0B172A]">780</strong> unlock the{' '}
            <strong className="text-[#117864]">Institutional Ready</strong> badge visible to
            investors across the deal room.
          </p>
          <div className="mt-4 grid w-full grid-cols-2 gap-2.5 border-t border-[#F0EEE6] pt-4 text-left">
            <div className="rounded-lg bg-[#FAFAF7] p-2.5">
              <p className="text-[11px] text-[#8794A6]">Tasks Complete</p>
              <p className="font-mono text-sm font-semibold text-[#0B172A]">
                {entTasks.filter((t) => t.completed).length} / {entTasks.length}
              </p>
            </div>
            <div className="rounded-lg bg-[#FAFAF7] p-2.5">
              <p className="text-[11px] text-[#8794A6]">Modules Done</p>
              <p className="font-mono text-sm font-semibold text-[#0B172A]">
                {
                  state.learningModules.filter((m) =>
                    m.completedBy.includes(activeEntrepreneur.id)
                  ).length
                }{' '}
                / {state.learningModules.length}
              </p>
            </div>
          </div>
        </div>

        <div data-cred-reveal className="fc-card p-6 lg:col-span-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-[#0B172A]">
                Live Scoring Pillars
              </h2>
              <p className="text-xs text-[#5E6C80]">
                Transparent breakdown of how your score is composed
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#EAE0C8] bg-[#FBF7EE] px-2.5 py-1 text-[11px] font-medium text-[#8C6D32]">
              <LuSparkles className="h-3 w-3" />
              Real-Time Engine
            </span>
          </div>

          <div className="mt-5 space-y-5">
            {pillars.map((p) => (
              <div key={p.label}>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-semibold text-[#0B172A]">{p.label}</span>
                  <div className="flex items-center gap-3 font-mono text-xs">
                    <span className="text-[#8794A6]">Weight {p.weight}</span>
                    <span className="font-semibold text-[#117864]">{p.score}/100</span>
                  </div>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#ECEAE2]">
                  <motion.div
                    initial={false}
                    animate={{ width: `${p.score}%` }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full rounded-full bg-[#20B99A]"
                  />
                </div>
                <p className="mt-1 text-xs text-[#5E6C80]">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Financial Readiness Checklist */}
      <div data-cred-reveal className="fc-card p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0B172A]">
              Financial Readiness Checklist
            </h2>
            <p className="text-xs text-[#5E6C80]">
              Check off completed governance items to raise your Readiness pillar immediately
            </p>
          </div>
          <div className="inline-flex rounded-lg border border-[#E6E4DC] bg-[#FAFAF7] p-0.5 text-xs">
            {(['all', 'pending', 'completed'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setTaskFilter(tab)}
                className={`rounded-md px-3 py-1 font-medium capitalize transition-colors ${
                  taskFilter === tab
                    ? 'bg-white text-[#0B172A] shadow-xs'
                    : 'text-[#5E6C80] hover:text-[#0B172A]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {visibleTasks.map((task) => (
            <div
              key={task.id}
              className={`flex items-start justify-between gap-3 rounded-xl border p-4 transition-all ${
                task.completed
                  ? 'border-[#ECEAE2] bg-[#FAFAF7]'
                  : 'border-[#E6E4DC] bg-white hover:border-[#20B99A]'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleTaskCompletion(task.id)}
                className="flex flex-1 items-start gap-3 text-left"
              >
                {task.completed ? (
                  <LuCircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#20B99A]" />
                ) : (
                  <LuCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#8794A6]" />
                )}
                <div className="min-w-0">
                  <p
                    className={`text-sm font-medium ${
                      task.completed ? 'line-through text-[#8794A6]' : 'text-[#0B172A]'
                    }`}
                  >
                    {task.title}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded bg-[#F4F3EE] px-2 py-0.5 text-[#475569]">
                      {task.category}
                    </span>
                    <span className="font-mono font-semibold text-[#117864]">
                      +{task.impactPoints} pts
                    </span>
                    <span className="text-[#8794A6]">Due {formatShortDate(task.dueDate)}</span>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => deleteTask(task.id)}
                aria-label={`Delete task ${task.title}`}
                className="rounded-md p-1.5 text-[#8794A6] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
              >
                <LuTrash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Founder Financial Academy Modules */}
      <div ref={academyRef} className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HiOutlineAcademicCap className="h-5 w-5 text-[#20B99A]" />
            <div>
              <h2 className="font-display text-base font-semibold text-[#0B172A]">
                Executive Financial Academy
              </h2>
              <p className="text-xs text-[#5E6C80]">
                Concise institutional playbooks — completing modules boosts your Literacy pillar
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {state.learningModules.map((mod) => {
            const done = mod.completedBy.includes(activeEntrepreneur.id);
            return (
              <div
                key={mod.id}
                data-academy-card
                className={`fc-card flex flex-col justify-between p-5 ${
                  done ? 'border-[#BCEBE0] bg-[#ECF9F6]/25' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#E6E4DC] bg-[#FAFAF7] px-2 py-0.5 font-medium text-[#334155]">
                      <LuBookOpen className="h-3 w-3 text-[#20B99A]" />
                      {mod.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#8794A6]">
                      <LuClock className="h-3 w-3" />
                      {mod.durationMinutes} min
                    </span>
                  </div>
                  <h3 className="mt-3.5 font-display text-sm font-semibold text-[#0B172A]">
                    {mod.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5E6C80]">{mod.summary}</p>
                  <ul className="mt-3 space-y-1.5 border-t border-[#F0EEE6] pt-3 text-[11px] text-[#475569]">
                    {mod.keyTakeaways.map((pt) => (
                      <li key={pt} className="flex items-start gap-1.5">
                        <LuCheck className="mt-0.5 h-3 w-3 shrink-0 text-[#20B99A]" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#ECEAE2] pt-3.5">
                  <span className="font-mono text-xs font-semibold text-[#117864]">
                    +{mod.credBoost} Cred weight
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleModuleCompletion(mod.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      done
                        ? 'border border-[#BCEBE0] bg-[#ECF9F6] text-[#117864] hover:bg-white'
                        : 'bg-[#0B172A] text-white hover:bg-[#172B49]'
                    }`}
                  >
                    {done ? (
                      <>
                        <LuCircleCheck className="h-3.5 w-3.5" />
                        Completed
                      </>
                    ) : (
                      'Mark Complete'
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Readiness Task Modal */}
      <ModalDialog
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title="Add Financial Readiness Milestone"
        subtitle="Track custom due-diligence or financial control milestones."
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155]">Task Title</label>
            <input
              type="text"
              required
              autoFocus
              placeholder="e.g. Complete quarterly auditor cash verification"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="fc-input"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">Category</label>
              <select
                value={newTaskCategory}
                onChange={(e) =>
                  setNewTaskCategory(e.target.value as ReadinessTask['category'])
                }
                className="fc-input"
              >
                <option value="Financial Controls">Financial Controls</option>
                <option value="Due Diligence">Due Diligence</option>
                <option value="Compliance">Compliance</option>
                <option value="Unit Economics">Unit Economics</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">Priority</label>
              <select
                value={newTaskPriority}
                onChange={(e) =>
                  setNewTaskPriority(e.target.value as ReadinessTask['priority'])
                }
                className="fc-input"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">Impact Pts</label>
              <input
                type="number"
                min={5}
                max={40}
                value={newTaskImpact}
                onChange={(e) => setNewTaskImpact(e.target.value)}
                className="fc-input font-mono"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setTaskModalOpen(false)}
              className="rounded-lg border border-[#E6E4DC] bg-white px-4 py-2 text-xs font-semibold text-[#5E6C80]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0B172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172B49]"
            >
              Add Task
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
