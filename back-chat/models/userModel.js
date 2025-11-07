class UserModel {
  static async findByEmail(db, email) {
    const [rows] = await db.query(
      "SELECT * FROM users WHERE email = ? LIMIT 1",
      [email]
    );
    return rows[0];
  }

  static async createUser(db, data) {
    const sql = `
      INSERT INTO users (name, email, password, role, chatbot_id, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const values = [
      data.name,
      data.email,
      data.password,
      data.role,
      data.chatbot_id,
      data.status,
    ];

    const [res] = await db.query(sql, values);
    return res.insertId;
  }
}

export default UserModel;
