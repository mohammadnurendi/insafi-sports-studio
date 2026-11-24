export const PRODUCTION_STAGES=['antrean','printing','jahit','qc','packing'];
export function requiredPayment(stage,total){return ['dikirim','selesai'].includes(stage)?total:PRODUCTION_STAGES.includes(stage)?Math.ceil(total/2):0;}
export function paymentGate(stage,total,paid){const required=requiredPayment(stage,total),shortfall=Math.max(0,required-paid);return {allowed:shortfall===0,required,shortfall,paid,total};}
