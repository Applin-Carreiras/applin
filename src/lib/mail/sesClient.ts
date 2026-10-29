import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";
import { DEFAULT_MAIL_FROM, DEFAULT_REPLY_TO } from "./constants";

export const SES_REGION =
  process.env.AWS_SES_REGION?.trim() ||
  process.env.AWS_REGION?.trim() ||
  process.env.AWS_DEFAULT_REGION?.trim() ||
  "us-east-2";

let sesClientInstance: SESClient | null = null;

export function isSesConfigured(): boolean {
  return Boolean(
    (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) ||
      process.env.AWS_EXECUTION_ENV ||
      process.env.AWS_LAMBDA_FUNCTION_NAME
  );
}

export function getSesClient(): SESClient {
  if (sesClientInstance) {
    return sesClientInstance;
  }

  const accessKeyId = process.env.AWS_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY?.trim();

  const clientConfig = {
    region: SES_REGION,
    ...(accessKeyId && secretAccessKey
      ? {
          credentials: {
            accessKeyId,
            secretAccessKey,
          },
        }
      : {}),
  };

  sesClientInstance = new SESClient(clientConfig);
  return sesClientInstance;
}

export interface SendMailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
  replyTo?: string;
}

export async function sendMail(options: SendMailOptions): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const toAddresses = Array.isArray(options.to) ? options.to : [options.to];
    const fromAddress = options.from || process.env.MAIL_FROM?.trim() || DEFAULT_MAIL_FROM;
    const replyTo = options.replyTo || process.env.MAIL_REPLY_TO?.trim() || DEFAULT_REPLY_TO;

    const client = getSesClient();
    const command = new SendEmailCommand({
      Source: fromAddress,
      Destination: {
        ToAddresses: toAddresses,
      },
      Message: {
        Subject: {
          Data: options.subject,
          Charset: "UTF-8",
        },
        Body: {
          Html: {
            Data: options.html,
            Charset: "UTF-8",
          },
          ...(options.text
            ? {
                Text: {
                  Data: options.text,
                  Charset: "UTF-8",
                },
              }
            : {}),
        },
      },
      ReplyToAddresses: [replyTo],
    });

    const res = await client.send(command);
    return {
      success: true,
      messageId: res.MessageId,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[SES Mail] Falha ao enviar e-mail:", message);
    return {
      success: false,
      error: message,
    };
  }
}
