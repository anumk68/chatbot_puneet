class UserModel {
<<<<<<< HEAD
  // Find user by email
=======
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
  static async findByEmail(db, email) {
    const [rows] = await db.query(
      "SELECT * FROM users WHERE email = ? LIMIT 1",
      [email]
    );
<<<<<<< HEAD
    return rows[0]; // single user object
  }

  // Create user
=======
    return rows[0];
  }

>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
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

<<<<<<< HEAD
    const [result] = await db.query(sql, values);

    // Debug
    console.log("INSERT RESULT:", result);

    // Sometimes insertId might be missing depending on driver
    // Best practice: fetch the inserted user from DB
    const user = await this.findByEmail(db, data.email);
    return user; // Return full user object instead of just insertId
=======
    const [res] = await db.query(sql, values);
    return res.insertId;
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
  }
}

export default UserModel;
