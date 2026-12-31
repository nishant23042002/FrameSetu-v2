import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";

export type Email = { to: string; subject: string; text: string };
export type Mailer = (email: Email) => Promise<string>;

export function mailer(env: Record<string, string | undefined>): Mailer {
  if ((env.FRAMESETU_ENV ?? "local") === "local" && !env.VERCEL_ENV && env.FRAMESETU_OPERATIONAL !== "1") return async () => "local-capture";
  if (env.FRAMESETU_OPERATIONAL !== "1" || !env.SES_FROM || !env.SES_ACCESS_KEY_ID || !env.SES_SECRET_ACCESS_KEY) {
    throw new Error("Email disabled");
  }
  const client = new SESv2Client({
    region: "ap-south-1", maxAttempts: 1,
    credentials: { accessKeyId: env.SES_ACCESS_KEY_ID, secretAccessKey: env.SES_SECRET_ACCESS_KEY },
  });
  return async ({ to, subject, text }) => {
    const result = await client.send(new SendEmailCommand({
      FromEmailAddress: env.SES_FROM, Destination: { ToAddresses: [to] },
      Content: { Simple: { Subject: { Data: subject, Charset: "UTF-8" },
        Body: { Text: { Data: text, Charset: "UTF-8" } } } },
    }), { abortSignal: AbortSignal.timeout(8000) });
    if (!result.MessageId) throw new Error("Unconfirmed email");
    return result.MessageId;
  };
}
