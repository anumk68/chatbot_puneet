import db from "../config/db.js";

// Save customer data (POST)
export const saveCustomerData = async (req, res) => {
  try {
    const { chatbotId } = req.params;
    const { user_id, temp_user_id, website_url, responses } = req.body;

    if (!chatbotId || !temp_user_id || !responses) {
      return res
        .status(400)
        .json({ success: false, message: "Missing required fields" });
    }

    // Insert into customers table
    const [customerResult] = await db.query(
      "INSERT INTO customers (chatbot_id, user_id, temp_user_id, website_url, created_at) VALUES (?, ?, ?, ?, NOW())",
      [chatbotId, user_id || null, temp_user_id, website_url]
    );

    const customerId = customerResult.insertId;

    // Insert responses
    for (let r of responses) {
      await db.query(
        "INSERT INTO customer_responses (customer_id, label, value, created_at) VALUES (?, ?, ?, NOW())",
        [customerId, r.label, r.value]
      );
    }

    res.json({
      success: true,
      message: "Customer data saved successfully!",
      data: {
        chatbot_id: chatbotId,
        user_id: user_id || null,
        website_url,
        responses,
        created_at: new Date(),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get all customer data for a chatbot (GET)
export const getCustomerData = async (req, res) => {
  try {
    const { chatbotId } = req.params;

    if (!chatbotId) {
      return res
        .status(400)
        .json({ success: false, message: "Chatbot ID is required" });
    }

    // Get customers
    const [customers] = await db.query(
      "SELECT * FROM customers WHERE chatbot_id = ? ORDER BY created_at DESC",
      [chatbotId]
    );

    // Get responses for each customer
    for (let c of customers) {
      const [responses] = await db.query(
        "SELECT label, value FROM customer_responses WHERE customer_id = ?",
        [c.id]
      );
      c.responses = responses;
    }

    res.json({ success: true, data: customers });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


// Handle customer message
export const handleCustomerMessage = async (req, res) => {
  try {
    const { chatbot_id, message, customer_id, conversation_id } = req.body;

    if (!chatbot_id || !message) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    let convId = conversation_id;

    // Create new conversation if not exists
    if (!convId) {
      const [convResult] = await db.query(
        "INSERT INTO conversations (chatbot_id, customer_id, status, created_at) VALUES (?, ?, 'open', NOW())",
        [chatbot_id, customer_id || null]
      );
      convId = convResult.insertId;
    }

    // Insert message
    const [msgResult] = await db.query(
      "INSERT INTO messages (conversation_id, sender_type, sender_id, message, created_at) VALUES (?, 'customer', ?, ?, NOW())",
      [convId, customer_id || null, message]
    );

    // Return conversation info
    res.json({
      success: true,
      conversation: { id: convId },
      message: {
        id: msgResult.insertId,
        sender_type: "customer",
        sender_id: customer_id || null,
        message,
        created_at: new Date()
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
