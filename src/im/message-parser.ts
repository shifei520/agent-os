export interface Mention {
  key: string; // 被提及用户序号。例如，第 3 个被 @ 到的成员，取值为 @_user_3
  name: string; // 被提及用户姓名
  openId: string;
}

export type ResourceType = "image" | "file";

/** 解析原始消息中的mentions字段（被提及用户的信息） */
export function parseMentions(raw?: any[]): Mention[] {
  if (!raw?.length) return [];

  return raw.map((m) => ({
    key: m.key,
    name: m.name ?? "",
    openId: m?.id.open_id ?? "",
  }));
}

/** 把 @_user_N 占位符替换成 @显示名。 */
export function resolveMentions(text: string, mentions: Mention[]) {
  let resolved = text;
  for (const m of mentions) {
    resolved = resolved.replaceAll(m.key, `@${m.name}`);
  }

  return resolved.trim();
}

/** 从消息 content 中提取资源 key（image_key / file_key）。 */
export function extractResourceKeys(
  messageType: string,
  content: string,
): { type: ResourceType; key: string; fileName?: string }[] {
  const parsed = JSON.parse(content);
  const resources: {
    type: ResourceType;
    key: string;
    fileName?: string;
  }[] = [];

  if (messageType === "image" && parsed.image_key) {
    resources.push({ type: "image", key: parsed.image_key });
  }
  if (messageType === "file" && parsed.file_key) {
    resources.push({
      type: "file",
      key: parsed.file_key,
      fileName: parsed.file_name,
    });
  }
  if (messageType === "post") {
    const paragraphs: any[][] = parsed.content ?? [];
    for (const el of paragraphs.flat()) {
      if (el.tag === "img" && el.image_key) {
        resources.push({ type: "image", key: el.image_key });
      }
    }
  }

  return resources;
}
