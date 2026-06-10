import nodemailer from 'nodemailer';
import config from '../config/config.js';

// Create the reusable transporter pool using secure Google OAuth2 credentials
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: config.GOOGLE_USER_EMAIL,
    clientId: config.GOOGLE_CLIENT_ID,
    clientSecret: config.GOOGLE_CLIENT_SECRET,
    refreshToken: config.GOOGLE_CLIENT_REFRESH_TOKEN,
  },
});

// Verify connection configuration on server boot
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});

/**
 * Core Core Email Sender Engine
 */
export const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      // Fixed the "BackenLadger" string typo to match a clean brand profile name
      from: `"BackendLedger" <${config.GOOGLE_USER_EMAIL}>`,
      to,
      subject,
      text,
      html,
    });

    console.log('Message sent successfully! ID: %s', info.messageId);
    return info; // Return the info block so your controllers can track success
  } catch (error) {
    console.error('Error sending email:', error);
    throw error; // Throwing allows your controllers to catch failures and send a 500 status code
  }
};

/**
 * Specific Template: Welcome Email Trigger
 */

export const sendWelcomeEmail = async (to, name) => {
  const subject = 'Welcome to BackendLedger!';
  const text = `Hello ${name},\n\nWelcome to BackendLedger! We're glad to have you on board.`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to BackendLedger</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0b1329; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; width: 100% !important;">

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #0b1329; padding: 40px 20px;">
    <tr>
      <td align="center" valign="top">
        
        <table role="presentation" width="100%" max-width="560" cellspacing="0" cellpadding="0" border="0" style="max-width: 560px; background-color: #111c44; border: 1px solid rgba(255,255,255,0.06); border-radius: 24px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.35);">
          
          <tr>
            <td height="4" style="background: linear-gradient(90deg, #6366f1 0%, #22d3ee 100%); line-height: 4px; font-size: 4px;">&nbsp;</td>
          </tr>

          <tr>
            <td style="padding: 48px 40px 40px 40px;">
              
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom: 32px;">
                <tr>
                  <td>
                    <span style="font-size: 18px; font-weight: 900; letter-spacing: -0.5px; color: #ffffff;">
                      Backend<span style="color: #6366f1;">Ledger</span>
                    </span>
                  </td>
                </tr>
              </table>

              <h1 style="margin: 0 0 20px 0; font-size: 26px; font-weight: 800; tracking: -0.5px; color: #ffffff; line-height: 1.3;">
                Account Confirmed. <br />
                <span style="background: linear-gradient(90deg, #a5b4fc 0%, #38bdf8 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; color: #a5b4fc;">Welcome aboard, ${name}.</span>
              </h1>

              <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.6; color: #94a3b8; font-weight: 400;">
                Your developer account has been securely compiled and provisioned successfully. We are excited to provide the underlying infrastructure to help optimize your computational pipelines and systemic logs seamlessly.
              </p>
              
              <p style="margin: 0 0 36px 0; font-size: 15px; line-height: 1.6; color: #94a3b8; font-weight: 400;">
                Get started right away by initializing your cluster keys inside your primary configuration control center.
              </p>

              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-bottom: 40px;">
                <tr>
                  <td align="center" bgcolor="#6366f1" style="border-radius: 12px; box-shadow: 0 10px 20px rgba(99, 102, 241, 0.2);">
                    <a href="https://yourdomain.com/dashboard" target="_blank" style="display: inline-block; padding: 14px 32px; font-size: 14px; font-weight: 600; color: #ffffff; text-decoration: none; letter-spacing: 0.2px;">
                      Launch Your Dashboard &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <hr style="border: none; border-top: 1px solid rgba(255, 255, 255, 0.05); margin: 0 0 24px 0;" />

              <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #64748b;">
                Need help with API integrations? Check out our structural architecture documentation files or reach out directly to operations support.
              </p>

            </td>
          </tr>

          <tr>
            <td style="padding: 0 40px 48px 40px; text-align: center;">
              <p style="margin: 0; font-size: 11px; color: #475569; letter-spacing: 0.5px;">
                &copy; 2026 BackendLedger Inc. All operational rights reserved.
              </p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`;

  await sendEmail(to, subject, text, html);
};

/** 
 * Specific Successfull Transection Email Trigger
 */
export const sendTransectionEmail = async (to, name, amount, type, timestamp) => {
  const subject = `${type} Transaction Notification`;

  const formattedDate = new Date(timestamp).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });

  const text = `Hello ${name},\n\nYour ${type} transaction of ${amount} has been completed successfully on ${formattedDate}.`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${type} Transaction Notification</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0b1329; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; width: 100% !important;">

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #0b1329; padding: 40px 20px;">
    <tr>
      <td align="center" valign="top">
        
        <table role="presentation" width="100%" max-width="560" cellspacing="0" cellpadding="0" border="0" style="max-width: 560px; background-color: #111c44; border: 1px solid rgba(255,255,255,0.06); border-radius: 24px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.35);">
          
          <tr>
            <td height="4" style="background: linear-gradient(90deg, #6366f1 0%, #22d3ee 100%); line-height: 4px; font-size: 4px;">&nbsp;</td>
          </tr>

          <tr>
            <td style="padding: 48px 40px 40px 40px;">
              
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom: 32px;">
                <tr>
                  <td>
                    <span style="font-size: 18px; font-weight: 900; letter-spacing: -0.5px; color: #ffffff;">
                      Backend<span style="color: #6366f1;">Ledger</span>
                    </span>
                  </td>
                </tr>
              </table>

              <h1 style="margin: 0 0 20px 0; font-size: 26px; font-weight: 800; letter-spacing: -0.5px; color: #ffffff; line-height: 1.3;">
                Transaction ${type}. <br />
                <span style="color: #38bdf8;">Success, ${name}.</span>
              </h1>

              <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.6; color: #94a3b8; font-weight: 400;">
                Your ${type} transaction has been completed successfully. We are excited to provide the underlying infrastructure to help optimize your computational pipelines and systemic logs seamlessly.
              </p>
              
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 16px; margin-bottom: 32px; padding: 20px;">
                <tr>
                  <td style="padding: 6px 0; font-size: 14px; color: #64748b; font-weight: 500;">Amount Paid</td>
                  <td align="right" style="padding: 6px 0; font-size: 16px; color: #34d399; font-weight: 700;">${amount}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; font-size: 14px; color: #64748b; font-weight: 500;">Transaction Type</td>
                  <td align="right" style="padding: 6px 0; font-size: 14px; color: #e2e8f0; font-weight: 600; text-transform: capitalize;">${type}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; font-size: 14px; color: #64748b; font-weight: 500;">Timestamp</td>
                  <td align="right" style="padding: 6px 0; font-size: 14px; color: #e2e8f0; font-weight: 600;">${formattedDate}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; font-size: 14px; color: #64748b; font-weight: 500;">Status</td>
                  <td align="right" style="padding: 6px 0; font-size: 12px; color: #065f46; font-weight: 700;">
                    <span style="background-color: #d1fae5; color: #065f46; padding: 2px 8px; border-radius: 9999px; text-transform: uppercase; font-size: 11px;">Completed</span>
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 36px 0; font-size: 15px; line-height: 1.6; color: #94a3b8; font-weight: 400;">
                Get started right away by initializing your cluster keys inside your primary configuration control center.
              </p>

              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-bottom: 40px;">
                <tr>
                  <td align="center" bgcolor="#6366f1" style="border-radius: 12px; box-shadow: 0 10px 20px rgba(99, 102, 241, 0.2);">
                    <a href="https://yourdomain.com/dashboard" target="_blank" style="display: inline-block; padding: 14px 32px; font-size: 14px; font-weight: 600; color: #ffffff; text-decoration: none; letter-spacing: 0.2px;">
                      Launch Your Dashboard &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <hr style="border: none; border-top: 1px solid rgba(255, 255, 255, 0.05); margin: 0 0 24px 0;" />

              <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #64748b;">
                Need help with API integrations? Check out our structural architecture documentation files or reach out directly to operations support.
              </p>

            </td>
          </tr>

          <tr>
            <td style="padding: 0 40px 48px 40px; text-align: center;">
              <p style="margin: 0; font-size: 11px; color: #475569; letter-spacing: 0.5px;">
                &copy; 2026 BackendLedger Inc. All operational rights reserved.
              </p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`;

  await sendEmail(to, subject, text, html);
}

/** 
 * Specific Failed Transection Email Trigger
 */

export const sendTransectionFailedEmail = async (to, name, amount, timestamp) => {
  const subject = "Transaction Failed Notification";
  const text = `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Transaction Failed</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            background-color: #f9fafb;
            margin: 0;
            padding: 0;
            -webkit-font-smoothing: antialiased;
        }
        .wrapper {
            width: 100%;
            table-layout: fixed;
            background-color: #f9fafb;
            padding-bottom: 40px;
        }
        .main {
            background-color: #ffffff;
            margin: 0 auto;
            width: 100%;
            max-width: 600px;
            border-spacing: 0;
            font-family: sans-serif;
            color: #1f2937;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        .header-bar {
            height: 4px;
            background-color: #ef4444; /* Error Red */
        }
        .content {
            padding: 40px 32px;
        }
        .icon-container {
            text-align: center;
            margin-bottom: 24px;
        }
        .icon {
            background-color: #fee2e2;
            color: #dc2626;
            width: 56px;
            height: 56px;
            border-radius: 50%;
            display: inline-block;
            line-height: 56px;
            font-size: 24px;
            font-weight: bold;
        }
        h1 {
            font-size: 22px;
            font-weight: 700;
            color: #111827;
            margin-top: 0;
            margin-bottom: 12px;
            text-align: center;
        }
        p {
            font-size: 16px;
            line-height: 24px;
            color: #4b5563;
            margin: 0 0 24px 0;
        }
        .details-box {
            background-color: #f3f4f6;
            border-radius: 6px;
            padding: 20px;
            margin-bottom: 24px;
        }
        .details-table {
            width: 100%;
            border-collapse: collapse;
        }
        .details-table td {
            padding: 6px 0;
            font-size: 15px;
        }
        .label {
            color: #6b7280;
            font-weight: 500;
        }
        .value {
            color: #111827;
            text-align: right;
            font-weight: 600;
        }
        .btn-container {
            text-align: center;
            margin-bottom: 24px;
        }
        .btn {
            background-color: #1f2937;
            color: #ffffff !important;
            text-decoration: none;
            padding: 12px 28px;
            font-size: 15px;
            font-weight: 600;
            border-radius: 6px;
            display: inline-block;
        }
        .footer {
            text-align: center;
            padding: 24px;
            font-size: 13px;
            color: #9ca3af;
            background-color: #f9fafb;
        }
        .footer a {
            color: #6b7280;
            text-decoration: underline;
        }
    </style>
</head>
<body>
    <div class="wrapper">
        <table class="main" align="center">
            <tr>
                <td class="header-bar"></td>
            </tr>
            <tr>
                <td class="content">
                    <div class="icon-container">
                        <span class="icon">✕</span>
                    </div>
                    
                    <h1>Transaction Failed</h1>
                    
                    <p>Hello {{name}},</p>
                    <p>We wanted to let you know that your recent transaction could not be processed. No funds were deducted from your account for this attempt.</p>
                    
                    <div class="details-box">
                        <table class="details-table">
                            <tr>
                                <td class="label">Amount</td>
                                <td class="value" style="color: #dc2626;">{{amount}}</td>
                            </tr>
                            <tr>
                                <td class="label">Date & Time</td>
                                <td class="value">{{timestamp}}</td>
                            </tr>
                            <tr>
                                <td class="label">Status</td>
                                <td class="value" style="color: #dc2626;">Declined</td>
                            </tr>
                        </table>
                    </div>
                    
                    <p>This can happen due to insufficient funds, an expired card, or temporary network issues with your bank. Please review your payment details and try again.</p>
                    
                    <div class="btn-container">
                        <a href="https://yourwebsite.com/checkout" class="btn">Retry Transaction</a>
                    </div>
                    
                    <p style="font-size: 14px; color: #6b7280; margin-bottom: 0;">If you keep experiencing issues, feel free to reply directly to this email or contact our support team.</p>
                </td>
            </tr>
            <tr>
                <td class="footer">
                    <p style="margin-bottom: 8px;">&copy; 2026 Your Company Inc. All rights reserved.</p>
                    <p style="margin: 0;"><a href="https://yourwebsite.com/support">Help Center</a> &bull; <a href="https://yourwebsite.com/privacy">Privacy Policy</a></p>
                </td>
            </tr>
        </table>
        </div>
</body>
</html>`;
  await sendEmail(to, subject, text);
}
