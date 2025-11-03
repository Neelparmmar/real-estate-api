import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";

const client = new SESClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

export const sendWelcomeEmail = async (email) => {
  if (!email) throw new Error("Recipient email is required");

  const params = {
    Source: process.env.EMAIL_FROM,
    Destination: { ToAddresses: [email] },
    ReplyToAddresses: [process.env.EMAIL_TO],
    Message: {
      Subject: {
        Charset: "UTF-8",
        Data: `Welcome to ${process.env.APP_NAME} family`,
      },
      Body: {
        Html: {
          Charset: "UTF-8",
          Data: `
            <html>
              <body style="font-family: Arial, sans-serif;">
                <h1>Welcome to ${process.env.APP_NAME}!</h1>
                <p>Thank you for joining us. We’re excited to have you onboard!</p>
                <div style="margin-top:20px;">
                  <a href="${process.env.CLIENT_URL}" 
                     style="background-color:#007bff;color:#fff;padding:10px 15px;text-decoration:none;border-radius:5px;margin-right:10px;">
                     Browse Properties
                  </a>
                  <a href="${process.env.CLIENT_URL}/post-ad" 
                     style="background-color:#28a745;color:#fff;padding:10px 15px;text-decoration:none;border-radius:5px;">
                     Post Ad
                  </a>
                </div>
              </body>
            </html>`,
        },
      },
    },
  };

  try {
    const command = new SendEmailCommand(params);
    const response = await client.send(command);

    console.log(`✅ Email sent successfully: ${response.MessageId}`);
    return { success: true, messageId: response.MessageId };
  } catch (error) {
    console.error("❌ Full AWS SES error:", error);
    throw new Error(`Failed to send email via AWS SES: ${error.message}`);
  }
};

export const sendPasswordResetEmail = async (email, newPassword) => {
  const params = {
    Source: process.env.EMAIL_FROM,
    Destination: { ToAddresses: [email] },
    ReplyToAddresses: [process.env.EMAIL_TO],
    Message: {
      Subject: {
        Charset: "UTF-8",
        Data: `Your New Password for ${process.env.APP_NAME}`,
      },
      Body: {
        Html: {
          Charset: "UTF-8",
          Data: `
            <html>
              <body style="font-family: Arial, sans-serif;">
                <h1>Password Reset</h1>
                <p>Good day. This is your Temporary password:</p>
                <h2 style="color: #d9534f;">${newPassword}</h2>
                <p>Please log in using this new password and change it as soon as possible.</p>
              <i>Team ${process.env.APP_NAME}</i>
              </body>
            </html>`,
        },
      },
    },
  };

  try {
    const command = new SendEmailCommand(params);
    const response = await client.send(command);
    return { success: true, messageId: response.MessageId };
  } catch (error) {
    console.error("Full AWS SES error:", error);
    throw new Error(
      `Failed to send password reset email via AWS SES: ${error.message}`
    );
  }
};

export const sendContactEmailToAgent = async (ad, user, message) => {
  const params = {
    Source: process.env.EMAIL_FROM,
    ReplyToAddresses: [user.email],
    Destination: { ToAddresses: [ad.postedBy.email] },
    Message: {
      Subject: {
        Charset: "UTF-8",
        Data: `Enquiry received: ${process.env.APP_NAME}`,
      },
      Body: {
        Html: {
          Charset: "UTF-8",
          Data: `
            <html>
              <body style="font-family: Arial, sans-serif;">
                <p>Good day ${ad.postedBy.name},</p>
                <p>You have received a new inquiry for your property from ${user.name} from ${process.env.APP_NAME}:</p>
                  <p>Details :</p>
                  <ul>
                    <li><strong>Name:</strong> ${user.name}</li>
                    <li><strong>Email:</strong> ${user.email}</li>
                    <li>Phone : ${user.phone}</li>
                    <li>Enquired ad : <a href="${process.env.CLIENT_URL}/ad/${ad.slug}">${ad.propertyType} for ${ad.actions} - $${ad.address} ${ad.price}</a></li>
                  </ul>
                  <p><strong>Message:</strong></p>
                  <p>${message}</p>
                <p>Thank You!</p>
                <i>Team ${process.env.APP_NAME}</i>
                  </body>
            </html>`,
        },
      },
    },
  };

  try {
    const command = new SendEmailCommand(params);
    const response = await client.send(command);

    console.log(`✅ Email sent successfully: ${response.MessageId}`);
    return { success: true, messageId: response.MessageId };
  } catch (error) {
    console.error("❌ Full AWS SES error:", error);
    throw new Error(`Failed to send email via AWS SES: ${error.message}`);
  }
};
