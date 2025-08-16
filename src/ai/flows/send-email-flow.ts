
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { Resend } from 'resend';

// Ensure RESEND_API_KEY is set in your environment variables
let resend: Resend | null = null;
try {
    if (process.env.RESEND_API_KEY) {
      resend = new Resend(process.env.RESEND_API_KEY);
    }
} catch (error) {
    console.error("Failed to initialize Resend. Please check your RESEND_API_KEY environment variable.", error);
}


const EmailInputSchema = z.object({
  to: z.string().email(),
  name: z.string(),
  verificationLink: z.string().url(),
});

export type EmailInput = z.infer<typeof EmailInputSchema>;

export async function sendEmail(input: EmailInput): Promise<{ success: boolean; message: string }> {
  return sendEmailFlow(input);
}

const sendEmailFlow = ai.defineFlow(
  {
    name: 'sendEmailFlow',
    inputSchema: EmailInputSchema,
    outputSchema: z.object({
      success: z.boolean(),
      message: z.string(),
    }),
  },
  async (input) => {
    if (!resend) {
        const errorMessage = 'Resend is not configured. Please provide a valid RESEND_API_KEY.';
        console.error(errorMessage);
        return { success: false, message: errorMessage };
    }
      
    try {
      const emailHtml = `
        <!DOCTYPE html>
        <html lang="bn">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Verify Your Email - গেমিং আর্ন</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              background-color: #f0f2f5;
              color: #333;
              margin: 0;
              padding: 0;
            }
            .container {
              max-width: 600px;
              margin: 20px auto;
              background-color: #ffffff;
              border-radius: 8px;
              overflow: hidden;
              box-shadow: 0 4px 15px rgba(0,0,0,0.1);
              border: 1px solid #e2e8f0;
            }
            .header {
              background-color: #29ABE2;
              padding: 40px;
              text-align: center;
            }
            .header img {
              width: 80px;
              height: 80px;
            }
            .header h1 {
              color: #ffffff;
              margin: 10px 0 0;
              font-size: 28px;
            }
            .content {
              padding: 30px 40px;
              text-align: left;
              line-height: 1.6;
            }
            .content h2 {
              color: #008080;
              font-size: 22px;
            }
            .content p {
              font-size: 16px;
            }
            .button-container {
              text-align: center;
              margin: 30px 0;
            }
            .button {
              background-color: #008080;
              color: #ffffff !important;
              padding: 15px 30px;
              text-decoration: none;
              border-radius: 50px;
              font-weight: bold;
              font-size: 18px;
              display: inline-block;
            }
            .footer {
              background-color: #f8f9fa;
              padding: 20px 40px;
              text-align: center;
              font-size: 12px;
              color: #6c757d;
            }
            .footer a {
                color: #008080;
                text-decoration: none;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <img src="https://img.icons8.com/plasticine/100/game-controller.png" alt="গেমিং আর্ন লোগো">
              <h1>গেমিং আর্ন</h1>
            </div>
            <div class="content">
              <h2>আপনার ইমেল ঠিকানা যাচাই করুন</h2>
              <p>হ্যালো ${input.name},</p>
              <p>গেমিং আর্ন-এ আপনাকে স্বাগতম! আপনার অ্যাকাউন্ট তৈরি প্রায় সম্পন্ন। শুরু করার জন্য, অনুগ্রহ করে নিচের বাটনে ক্লিক করে আপনার ইমেল ঠিকানাটি যাচাই করুন:</p>
              <div class="button-container">
                <a href="${input.verificationLink}" class="button">Verify Your Email</a>
              </div>
              <p>এই বাটনে ক্লিক করতে সমস্যা হলে, নিচের লিঙ্কটি কপি করে আপনার ব্রাউজারে পেস্ট করুন:</p>
              <p><a href="${input.verificationLink}" style="word-break: break-all; color: #29ABE2;">${input.verificationLink}</a></p>
              <p>আপনার গেমিং এবং উপার্জনের যাত্রা শুভ হোক!</p>
              <p>শুভেচ্ছান্তে,<br>টিম গেমিং আর্ন</p>
            </div>
            <div class="footer">
              <p>আপনি এই ইমেলটি পেয়েছেন কারণ আপনি গেমিং আর্ন-এ একটি নতুন অ্যাকাউন্টের জন্য অনুরোধ করেছেন। যদি এটি আপনি না হন, তাহলে এই ইমেলটি উপেক্ষা করুন।</p>
              <p>&copy; ${new Date().getFullYear()} গেমিং আর্ন. সর্বস্বত্ব সংরক্ষিত।</p>
            </div>
          </div>
        </body>
        </html>
      `;

      await resend.emails.send({
        from: 'Verification <verify@gamearn.com>', // A custom from address. Requires domain verification on Resend.
        to: input.to,
        subject: 'আপনার গেমিং আর্ন অ্যাকাউন্ট যাচাই করুন',
        html: emailHtml,
      });

      return { success: true, message: 'Email sent successfully.' };
    } catch (error: any) {
      console.error('Failed to send email:', error);
      // Log the detailed error for debugging, but return a generic message to the user.
      return { success: false, message: 'Failed to send verification email.' };
    }
  }
);

    