import { addPoints, tierFor, badgesFor } from './engines/rewardsEngine.js';
export function awardProfile(user){ return addPoints(user.rewards||{points:0,log:[]},20,'Profile Pro'); }
export function awardReserve(user){ return addPoints(user.rewards||{points:0,log:[]},10,'Stock Scout'); }
export { tierFor, badgesFor };
