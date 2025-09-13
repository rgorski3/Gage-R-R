
import { D2_TABLE } from '../constants';

export function getD2Value(zInput: number, wInput: number): number | undefined {
  if (wInput < 2 || wInput > 15) {
    // console.warn(`W value ${wInput} is outside the typical d2 table range (2-15).`);
    // Depending on specific standards, might extrapolate or return undefined.
    // For this implementation, strictly use table.
    return undefined;
  }

  let zKey: string;
  if (zInput >= 1 && zInput <= 15) {
    zKey = zInput.toString();
  } else if (zInput > 15) {
    zKey = '>15';
  } else {
    // console.warn(`Z value ${zInput} is outside the d2 table range (1 to >15).`);
    return undefined; // Z must be at least 1
  }

  const zRow = D2_TABLE[zKey];
  if (!zRow) {
    return undefined;
  }
  return zRow[wInput];
}
    