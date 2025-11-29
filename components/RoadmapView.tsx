
import React, { useState } from 'react';
import { Goal, NodeStatus, RoadmapNode, GoalStatus, Language } from '../types';
import { NodeCard } from './NodeCard';
import { Trophy, RefreshCw, AlertOctagon, ArrowLeft, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { decomposeNode, pivotGoal, generateRoadmap } from '../services/geminiService';
import { PivotModal } from './PivotModal';
import { getTrans } from '../translations';

interface RoadmapViewProps {
  goal: Goal;
  onUpdate: (goal: Goal) => void;
  onReset: () => void;
  language: Language;
}

export const RoadmapView: React.FC<RoadmapViewProps> = ({ goal, onUpdate, onReset, language }) => {
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [isPivoting, setIsPivoting] = useState(false);
  const [showPivotModal, setShowPivotModal] = useState(false);
  const t = getTrans(language);

  const completedCount = goal.nodes.filter(n => n.status === NodeStatus.COMPLETED).length;
  const totalCount = goal.nodes.length;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleNodeUpdate = (updatedNode: RoadmapNode) => {
    const updatedNodes = goal.nodes.map(n => n.id === updatedNode.id ? updatedNode : n);
    if (updatedNode.status === NodeStatus.COMPLETED && updatedNode.status !== goal.nodes.find(n => n.id === updatedNode.id)?.status) {
        toast.success(t.milestoneComplete);
    }
    onUpdate({ ...goal, nodes: updatedNodes, lastActive: Date.now() });
  };

  const handleNodeFailure = async (nodeId: string) => {
    const node = goal.nodes.find(n => n.id === nodeId);
    if (!node) return;

    setProcessingId(nodeId);
    const toastId = toast.loading(t.aiRestructuring);

    try {
        const subSteps = await decomposeNode(node, language);
        
        if (subSteps && subSteps.length > 0) {
            const nodeIndex = goal.nodes.findIndex(n => n.id === nodeId);
            const newNodes = [...goal.nodes];
            newNodes.splice(nodeIndex, 1, ...subSteps);
            
            onUpdate({
                ...goal,
                nodes: newNodes,
                lastActive: Date.now()
            });
            toast.success(t.planUpdated, { id: toastId });
        } else {
            toast.error("Could not decompose. Try chat.", { id: toastId });
        }
    } catch (e) {
        toast.error("Error adapting plan.", { id: toastId });
    } finally {
        setProcessingId(null);
    }
  };

  const confirmPivot = async () => {
      setShowPivotModal(false);
      setIsPivoting(true);
      const toastId = toast.loading(t.pivotAnalyzing);

      try {
          // 1. Prepare History
          const currentHistory = goal.pivotHistory || [];
          const fullHistory = [...currentHistory, goal.title];

          // 2. Get advice and new title based on hierarchy
          const { newTitle, encouragement } = await pivotGoal(goal.title, fullHistory, language);
          
          // 3. Generate BRAND NEW roadmap based on the easier title
          const newNodes = await generateRoadmap(newTitle, language);
          
          if (newNodes.length === 0) throw new Error("Failed to generate new nodes");

          // 4. Construct the new goal object completely
          const adjustedGoal: Goal = {
              ...goal,
              title: newTitle,
              status: GoalStatus.ADJUSTED,
              nodes: newNodes,
              lastActive: Date.now(),
              pivotHistory: fullHistory
          };
          
          // 5. FORCE UPDATE
          onUpdate(adjustedGoal);
          toast.success(encouragement, { id: toastId, duration: 6000, icon: '🌱' });

      } catch (e) {
          console.error(e);
          toast.error("Could not pivot goal. Please try again.", { id: toastId });
      } finally {
          setIsPivoting(false);
      }
  };

  return (
    <div className="max-w-3xl mx-auto pb-32">
      {/* Header Card */}
      <div className="sticky top-4 z-30 bg-white/90 backdrop-blur-xl rounded-3xl p-6 shadow-lg shadow-slate-200/50 mb-8 border border-white/50 transition-all supports-[backdrop-filter]:bg-white/60">
        <div className="flex items-start justify-between mb-4">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight leading-tight">{goal.title}</h1>
                {goal.pivotHistory && goal.pivotHistory.length > 0 && (
                    <div className="inline-flex flex-wrap items-center gap-1 mt-2">
                        {goal.pivotHistory.map((hist, i) => (
                             <span key={i} className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 text-slate-500 rounded-lg text-xs font-medium decoration-slate-400 line-through opacity-70">
                                {hist}
                             </span>
                        ))}
                        <span className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold">
                            {t.currentFocus}
                        </span>
                    </div>
                )}
            </div>
            <div className="flex gap-2">
                 <button 
                    onClick={() => setShowPivotModal(true)}
                    disabled={isPivoting}
                    className="group flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-all duration-300 shadow-sm hover:shadow-red-200"
                    title={t.pivotStrategy}
                 >
                    {isPivoting ? <RefreshCw className="w-5 h-5 animate-spin" /> : <AlertOctagon className="w-5 h-5" />}
                    <span className="text-sm font-semibold hidden md:inline">{t.pivotStrategy}</span>
                 </button>
                 <button 
                    onClick={onReset}
                    className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
                 >
                    {language === 'he' ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
                 </button>
            </div>
        </div>
        
        {/* Progress Bar */}
        <div className="flex items-center gap-4">
             <div className="flex-grow h-3 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                <motion.div 
                    className="h-full bg-slate-900 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1, ease: "circOut" }}
                />
             </div>
             <span className="text-sm font-bold text-slate-900 min-w-[3rem] text-right">{progress}%</span>
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-6 relative px-2">
         <div className={`absolute top-4 bottom-4 w-0.5 bg-slate-200 z-0 ${language === 'he' ? 'right-6' : 'left-6'}`} />

        <AnimatePresence mode="popLayout">
        {goal.nodes.map((node, index) => (
          <motion.div
            key={node.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <NodeCard 
                node={node} 
                index={index} 
                onUpdate={handleNodeUpdate}
                isProcessing={processingId === node.id}
                onFail={handleNodeFailure}
                language={language}
            />
          </motion.div>
        ))}
        </AnimatePresence>
        
        {/* Completion State */}
        {progress === 100 && (
            <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mt-12 p-8 bg-white/80 backdrop-blur-md border border-green-100 rounded-[2rem] text-center shadow-2xl shadow-green-500/10"
            >
                <div className="inline-flex p-4 bg-green-100 text-green-600 rounded-2xl mb-4 shadow-inner">
                    <Trophy className="w-12 h-12" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">{t.goalMastered}</h3>
                <p className="text-slate-500 mb-8">{t.goalMasteredDesc}</p>
                <button 
                    onClick={onReset}
                    className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-semibold hover:bg-slate-800 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1"
                >
                    {t.designNext}
                </button>
            </motion.div>
        )}
      </div>

      {/* Pivot Modal Action Sheet */}
      <AnimatePresence>
        {showPivotModal && (
            <PivotModal 
                currentGoal={goal.title}
                onConfirm={confirmPivot}
                onCancel={() => setShowPivotModal(false)}
                language={language}
            />
        )}
      </AnimatePresence>
    </div>
  );
};
