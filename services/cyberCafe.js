import { mysql_cybercafe } from '../config/db.js';

export const cyberCafeInsert = async (username) => {
    await mysql_cybercafe.execute(
        'INSERT INTO cybercafe_log (username, sign_in_time) VALUES (?, NOW())',
        [username]
    );
};