import { mysql_cybercafe } from '../config/db.js' ;

export const cyberCafeInsert = async (username) => {
    const [rows] = await mysql_cybercafe.execute(
        `SELECT 1 FROM cybercafe_log
        WHERE username = ? AND sign_in_time >= CURDATE()
        LIMIT 1`,
        [username]
    );

  if (rows.length > 0) {
    const err = new Error(`${username} has already signed in today`);
    err.code = "ALREADY_SIGNED_IN";
    throw err;
  }

  await mysql_cybercafe.execute(
    "INSERT INTO cybercafe_log (username, sign_in_time) VALUES (?, NOW())",
    [username]
  );
}