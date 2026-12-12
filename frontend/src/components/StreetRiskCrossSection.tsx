import React from 'react';
import { RoadSimulationState } from '../types';

interface StreetRiskCrossSectionProps {
  road: RoadSimulationState | null;
  timeMinute: number;
}

const riskTone = (road: RoadSimulationState | null) => {
  if (!road) return '#38dff0';
  if (road.water_depth_cm > 50) return '#b77cff';
  if (road.water_depth_cm > 30) return '#ff5368';
  if (road.water_depth_cm > 15) return '#ff8a3d';
  if (road.water_depth_cm > 5) return '#ffbd43';
  return '#37dfa9';
};

export const StreetRiskCrossSection: React.FC<StreetRiskCrossSectionProps> = ({ road, timeMinute }) => {
  const depth = road?.water_depth_cm ?? 0;
  const floodHeight = Math.min(100, Math.max(0, (depth / 50) * 72));
  const color = riskTone(road);
  const clearanceStatus = depth <= 20 ? 'AMBULANCE CLEAR' : depth <= 35 ? 'RESCUE REVIEW' : 'VEHICLE BLOCKED';
  const clearanceTone = depth <= 20 ? 'clear' : depth <= 35 ? 'review' : 'blocked';

  return (
    <div className={`street-risk-cutaway ${road ? 'street-risk-cutaway-active' : ''}`} style={{ '--risk-color': color, '--flood-height': `${floodHeight}%` } as React.CSSProperties} aria-label={road ? `${road.name}, ${depth} centimeters water depth` : 'No flooded road selected'}>
      <div className="street-risk-cutaway-heading">
        <span><i /> 3D STREET SECTION</span>
        <span>T+{timeMinute} MIN</span>
      </div>
      {road ? (
        <>
          <div className="street-risk-model" aria-hidden="true">
            <div className="street-beacon"><i /><i /><i /></div>
            <div className="street-block street-block-left"><i /><i /><i /><i /><i /><i /></div>
            <div className="street-block street-block-right"><i /><i /><i /><i /><i /><i /></div>
            <div className="street-road-slab"><span className="street-road-marking" /></div>
            <div className="street-water-volume"><span className="street-water-surface" /></div>
            <div className="street-ambulance-limit"><span>AMBULANCE CLEARANCE · 20 CM</span></div>
            <div className="street-road-shadow" />
            <div className="street-depth-tick street-depth-tick-mid"><span>20</span></div>
            <div className="street-depth-tick street-depth-tick-max"><span>50 cm</span></div>
          </div>
          <div className={`street-clearance-chip street-clearance-${clearanceTone}`}><i />{clearanceStatus}</div>
          <div className="street-risk-readout">
            <div className="street-risk-name">{road.name}</div>
            <strong>{depth.toFixed(1)} <small>cm</small></strong>
            <span>{road.risk_level} · PEAK {road.peak_depth_cm.toFixed(1)} cm @ T+{road.time_to_peak_min}m</span>
          </div>
        </>
      ) : (
        <div className="street-risk-empty">Select a flooded segment to inspect its cross-section.</div>
      )}
    </div>
  );
};