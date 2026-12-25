const BREVO_URL = "https://api.brevo.com/v3/smtp/email";

const sendEmail = async (email, subject, html) => {
  try {
    const response = await fetch(BREVO_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": process.env.BREVO_API_KEY,
      },
      body: JSON.stringify({
        sender: { name: "Todos", email: process.env.EMAIL_USER },
        to: [{ email }],
        subject,
        htmlContent: html,
      }),
    });

    // fetch doesn't throw on 400/401, so we check the status ourselves
    if (!response.ok) {
      const data = await response.json();
      throw new Error(`${response.status} ${data.message}`);
    }

    console.log("Email sent successfully");
  } catch (error) {
    console.log(`Error sending email: ${error}`);
    throw error;
  }
};

export default sendEmail;
