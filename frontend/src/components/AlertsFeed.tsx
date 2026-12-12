import React, { useState } from 'react';
import { ShieldAlert, AlertTriangle, Info, Bell, ChevronDown, ChevronRight } from 'lucide-react';
import { SimulationResult, TimelineStep } from '../types';

interface AlertsFeedProps {
  simulation: SimulationResult | null;
  currentStepIndex: number;
}

export const AlertsFeed: React.FC<AlertsFeedProps> = ({
  simulation,
  currentStepIndex
}) => {
  const currentStep: TimelineStep | undefined = simulation?.timeline[currentStepIndex];
  const allAlerts = simulation?.alerts || [];

  // Filter alerts relevant up to current step
  const relevantAlerts = allAlerts.filter(
    (a) => a.time_min <= (currentStep?.time_minute || 0)
  );
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'MODERATE'>('ALL');
  const [expandedAlertId, setExpandedAlertId] = useState<string | null>(null);
  const visibleAlerts = relevantAlerts.filter((alert) => severityFilter === 'ALL' || alert.severity === severityFilter);
  const criticalCount = relevantAlerts.filter((alert) => alert.severity === 'CRITICAL').length;
  const flashAlert = [...visibleAlerts].sort((a, b) => b.time_min - a.time_min)[0] || null;

  return (
    <div className="command-panel p-4 flex flex-col h-full font-sans incident-console">
      {flashAlert && (flashAlert.severity === 'CRITICAL' || flashAlert.severity === 'HIGH') && (
        <div className={`incident-flash-banner incident-flash-${flashAlert.severity.toLowerCase()}`}>
          <span><ShieldAlert className="w-3 h-3" /> FLASH WARNING</span>
          <strong>{flashAlert.target_name}</strong>
        </div>
      )}

      <div className="incident-console-header">
        <div className="flex items-center space-x-2 text-amber-400">
          <span className={`incident-live-light ${criticalCount ? 'is-critical' : ''}`}><Bell className="w-3.5 h-3.5" /></span>
          <h3 className="font-bold text-xs uppercase tracking-wider font-mono">Incident Feed & Flash Warnings</h3>
        </div>
        <span className={`incident-count ${criticalCount ? 'has-critical' : ''}`}>{criticalCount ? `${criticalCount} CRITICAL` : `${relevantAlerts.length} ACTIVE`}</span>
      </div>

      <div className="incident-severity-filters" aria-label="Filter incidents by severity">
        {(['ALL', 'CRITICAL', 'HIGH', 'MODERATE'] as const).map((level) => {
          const count = level === 'ALL' ? relevantAlerts.length : relevantAlerts.filter((alert) => alert.severity === level).length;
          return <button key={level} type="button" className={`incident-filter incident-filter-${level.toLowerCase()} ${severityFilter === level ? 'is-active' : ''}`} aria-pressed={severityFilter === level} onClick={() => setSeverityFilter(level)}>{level}<b>{count}</b></button>;
        })}
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 mt-3 pr-1 font-mono text-xs">
        {visibleAlerts.length === 0 ? (
          <div className="p-4 text-center text-slate-500 text-[11px]">
            {relevantAlerts.length ? 'No incidents at this severity.' : `No flood alerts triggered at T=${currentStep?.time_minute || 0}m.`}
          </div>
        ) : visibleAlerts.map((alert) => {
          const expanded = expandedAlertId === alert.id;
          const tone = alert.severity === 'CRITICAL' ? 'critical' : alert.severity === 'HIGH' ? 'high' : 'moderate';
          return (
            <button key={alert.id} type="button" aria-expanded={expanded} className={`incident-alert incident-alert-${tone} ${expanded ? 'is-expanded' : ''}`} onClick={() => setExpandedAlertId(expanded ? null : alert.id)}>
              <span className="incident-alert-topline">
                <span className="incident-severity-mark">{alert.severity === 'CRITICAL' ? <ShieldAlert className="w-3.5 h-3.5" /> : alert.severity === 'HIGH' ? <AlertTriangle className="w-3.5 h-3.5" /> : <Info className="w-3.5 h-3.5" />}</span>
                <span className="incident-alert-severity">{alert.severity}</span>
                <span className="incident-alert-time">T+{alert.time_min}m</span>
                {expanded ? <ChevronDown className="w-3.5 h-3.5 ml-auto" /> : <ChevronRight className="w-3.5 h-3.5 ml-auto" />}
              </span>
              <span className="incident-alert-message">{alert.message}</span>
              {expanded && <span className="incident-alert-detail"><b>IMPACTED AREA</b>{alert.target_name}<b>FORECAST STEP</b>T+{alert.time_min} minutes</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
};
