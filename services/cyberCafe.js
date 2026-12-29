import { mysql_cybercafe } from '../config/db.js';

export const cyberCafeInsert = async (username) => {
    const [rows] = await mysql_cybercafe.execute(
        'SELECT username FROM cybercafe_log WHERE username = ? AND DATE(sign_in_time) = CURDATE() LIMIT 1',
        [username]
    );

    if (rows.length > 0) {
        const error = new Error('วันนี้คุณใช้งานไปแล้ว');
        error.code = 'ALREADY_SIGNED_IN';
        throw error;
    }

    await mysql_cybercafe.execute(
        'INSERT INTO cybercafe_log (username, sign_in_time) VALUES (?, NOW())',
        [username]
    );
};