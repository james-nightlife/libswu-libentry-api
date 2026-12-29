import { cyberCafeInsert } from './services/cyberCafe.js';

await cyberCafeInsert('ABC');
console.log('insert สำเร็จ');
process.exit(0);