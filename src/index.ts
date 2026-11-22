/**
 * Agent OS 入口。
 * 当前阶段：连上飞书，收到消息原样回一句（echo bot）。
 */
import "dotenv/config";
import { startBot } from "./im/lark";
import { extractResourceKeys, resolveMentions } from "./im/message-parser";
import { join } from "node:path";

const appId = process.env.BOT_A_APP_ID;
const appSecret = process.env.BOT_A_APP_SECRET;

if (!appId || !appSecret) {
  console.error("缺少 BOT_A_APP_ID / BOT_A_APP_SECRET，请检查 .env");
  process.exit(1);
}

console.log("Agent OS 启动，正在建立飞书长连接…");

startBot({
  appId,
  appSecret,
  onMessage: async (msg, bot) => {
    console.log(
      `[收到] chat=${msg.chatId} threadId=${msg.threadId} rootId=${msg.rootId} sender=${msg.senderOpenId}`,
    );
    const resources = extractResourceKeys(msg.messageType, msg.rawContent);
    for (const resource of resources) {
      try {
        const savePath = await bot.downloadResource(
          msg.messageId,
          resource.key,
          resource.type,
          join("data", "downloads"),
          resource.fileName,
        );
        console.log(`  [下载] ${resource.type} → ${savePath}`);
      } catch (e) {
        console.error(`  [下载失败] ${resource.key}:`, (e as Error).message);
      }
    }

    const hasThread = !!msg.rootId || !!msg.threadId;
    const resolvedText = resolveMentions(msg.text, msg.mentions);
    const replyId = await bot.reply(
      msg.messageId,
      `收到：${resolvedText}`,
      hasThread,
    );

    console.log(`[已回] message_id=${replyId} inThread=${hasThread}`);
  },
});
