import os from 'os';
import path from 'path';

export const dataDir = path.join(os.homedir(), '.budget');
export const dataFilePath = path.join(dataDir, 'transactions.json');
