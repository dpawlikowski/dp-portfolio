/* Lightweight registry so any component can fire audio callbacks
   without prop-drilling or creating duplicate engine instances. */

type Callback = () => void;
type TickCallback = (hi: boolean) => void;
type StepCallback = (step: number, total: number) => void;

let _plock: Callback | null   = null;
let _tick: TickCallback | null = null;
let _defiStep: StepCallback | null = null;

export function registerPlock(fn: Callback)     { _plock = fn; }
export function registerUiTick(fn: TickCallback){ _tick  = fn; }
export function registerDefiStep(fn: StepCallback) { _defiStep = fn; }

export function globalPlock()             { _plock?.(); }
export function globalUiTick(hi: boolean) { _tick?.(hi); }
export function globalDefiStep(step: number, total: number) { _defiStep?.(step, total); }
