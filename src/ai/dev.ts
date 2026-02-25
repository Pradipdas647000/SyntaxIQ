import { config } from 'dotenv';
config();

import '@/ai/flows/generate-unit-tests.ts';
import '@/ai/flows/fix-code.ts';
