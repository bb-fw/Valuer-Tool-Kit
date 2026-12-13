// To add a block: create a file in blocks/, import it here, add it to FILES in sw.js.
// Contract: {type, name, version, defaults(), render(box, data, ctx), summary(data), migrate?(data, fromVersion)}
import caseData from'./blocks/caseData.js';import general from'./blocks/general.js';import rooms from'./blocks/rooms.js';
export const BLOCKS=Object.fromEntries([caseData,general,rooms].map(b=>[b.type,b]));
