// src/utils/message.ts
// src/utils/message.ts
import type { MessageInstance } from 'antd/es/message/interface';

// 声明全局消息实例变量
export let messageApi: MessageInstance;

// 提供一个设置实例的方法（供组件调用）
export const setMessageApi = (api: MessageInstance) => {
    messageApi = api;
};