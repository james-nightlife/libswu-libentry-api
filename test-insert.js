import { cyberCafeInsert } from './services/cyberCafe.js';

await cyberCafeInsert('test');
console.log('insert สำเร็จ');
process.exit(0);