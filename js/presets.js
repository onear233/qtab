// 预设网站列表与统一风格的矢量图标

export const PRESET_SITES = [
  {
    id: 'github',
    name: 'GitHub',
    url: 'https://github.com',
    domains: ['github.com'],
    desc: '代码托管与开源社区',
  },
  {
    id: 'bilibili',
    name: 'Bilibili',
    url: 'https://www.bilibili.com',
    domains: ['bilibili.com'],
    desc: '技术视频与学习社区',
  },
  {
    id: 'enshan',
    name: '恩山论坛',
    url: 'https://www.right.com.cn/forum/',
    domains: ['right.com.cn'],
    desc: '无线路由与固件社区',
  },
  {
    id: '52pojie',
    name: '52pojie',
    url: 'https://www.52pojie.cn',
    domains: ['52pojie.cn'],
    desc: '软件安全与逆向技术',
  },
  {
    id: 'oschina',
    name: '开源中国',
    url: 'https://www.oschina.net',
    domains: ['oschina.net'],
    desc: '中文开源技术社区',
  },
  {
    id: 'gitee',
    name: 'Gitee',
    url: 'https://gitee.com',
    domains: ['gitee.com'],
    desc: '国内代码托管平台',
  },
  {
    id: 'stackoverflow',
    name: 'Stack Overflow',
    url: 'https://stackoverflow.com',
    domains: ['stackoverflow.com'],
    desc: '开发者问答社区',
  },
  {
    id: 'mdn',
    name: 'MDN',
    url: 'https://developer.mozilla.org',
    domains: ['developer.mozilla.org'],
    desc: 'Web 开发权威文档',
  },
  {
    id: 'juejin',
    name: '稀土掘金',
    url: 'https://juejin.cn',
    domains: ['juejin.cn'],
    desc: '中文开发者技术社区',
  },
  {
    id: 'v2ex',
    name: 'V2EX',
    url: 'https://www.v2ex.com',
    domains: ['v2ex.com'],
    desc: '创意工作者与开发者社区',
  },
  {
    id: 'docker',
    name: 'Docker Hub',
    url: 'https://hub.docker.com',
    domains: ['hub.docker.com', 'docker.com'],
    desc: '容器镜像仓库',
  },
  {
    id: 'npm',
    name: 'npm',
    url: 'https://www.npmjs.com',
    domains: ['npmjs.com'],
    desc: 'Node.js 包管理平台',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    url: 'https://chatgpt.com',
    domains: ['chatgpt.com', 'chat.openai.com'],
    desc: 'AI 编程与问答助手',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    url: 'https://gemini.google.com',
    domains: ['gemini.google.com'],
    desc: 'Google AI 助手',
  },
  {
    id: 'claude',
    name: 'Claude',
    url: 'https://claude.ai',
    domains: ['claude.ai'],
    desc: 'Anthropic AI 助手',
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    url: 'https://dash.cloudflare.com',
    domains: ['dash.cloudflare.com', 'cloudflare.com'],
    desc: 'DNS 与边缘网络平台',
  },
  {
    id: 'linuxdo',
    name: 'Linux.do',
    url: 'https://linux.do',
    domains: ['linux.do'],
    desc: '技术交流与分享社区',
  },
  {
    id: 'leetcode',
    name: '力扣',
    url: 'https://leetcode.cn',
    domains: ['leetcode.cn', 'leetcode.com'],
    desc: '算法刷题与面试准备',
  },
];

// 统一使用 24x24 viewBox、1.75px 圆角描边与微透明填充的玻璃拟态线性图标
const PRESET_ICON_BODIES = {
  github:
    '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" fill="currentColor" fill-opacity="0.16"/>',
  bilibili:
    '<path d="M8 4l3 3M16 4l-3 3"/><rect x="3.5" y="7" width="17" height="12.5" rx="3.5" fill="currentColor" fill-opacity="0.16"/><path d="M8.5 12v2M15.5 12v2M10.5 16c.8.6 2.2.6 3 0"/>',
  enshan:
    '<path d="M3 19.5l5.5-8 3.5 4.5 3-4.5 6 8H3z" fill="currentColor" fill-opacity="0.16"/><path d="M9 6.5a4.5 4.5 0 0 1 6 0M7 4.2a7.5 7.5 0 0 1 10 0"/>',
  '52pojie':
    '<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z" fill="currentColor" fill-opacity="0.16"/><rect x="9" y="11" width="6" height="4.5" rx="1"/><path d="M10.2 11V9.5a1.8 1.8 0 0 1 3.5-.5"/>',
  oschina:
    '<path d="M16.5 19.2A8.5 8.5 0 1 0 7.5 19.2" fill="currentColor" fill-opacity="0.14"/><path d="M10 10l-2 2 2 2M14 10l2 2-2 2"/><circle cx="12" cy="18.5" r="1.2" fill="currentColor"/>',
  gitee:
    '<path d="M19 9.2A8 8 0 1 0 19.8 14H12v-2.5h7.8" fill="currentColor" fill-opacity="0.16"/>',
  stackoverflow:
    '<path d="M5 15v4.5h14V15"/><path d="M8.5 16.5h7M8.8 13.5l6.8 1.2M9.8 10.2l6.2 2.6M11.6 7l5.2 4M14 4.2l4 5"/>',
  mdn:
    '<rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor" fill-opacity="0.16"/><path d="M7.5 16V8.5L12 13l4.5-4.5V16"/>',
  juejin:
    '<path d="M12 3.5L19 8l-7 4.5L5 8l7-4.5z" fill="currentColor" fill-opacity="0.22"/><path d="M5 12.2l7 4.5 7-4.5"/><path d="M5 16.2l7 4.5 7-4.5"/>',
  v2ex:
    '<path d="M4.5 6.5L8.5 17.5L12.5 6.5"/><path d="M14.5 9.2a2.5 2.5 0 0 1 5 0c0 2.5-5 4.3-5 8.3h5"/>',
  docker:
    '<path d="M3 13.5c0 4 3 6.5 8.5 6.5 4.5 0 8-2.5 9-6.5-1.2-.5-2.2-.2-2.8.5-.4-1.2-1.2-2-2.2-2.3-.5 1.1-1.3 1.7-2.5 1.8H3z" fill="currentColor" fill-opacity="0.18"/><path d="M7 10.5h2.5v2.5H7zM10.5 10.5H13v2.5h-2.5zM10.5 7.5H13v2.5h-2.5zM14 10.5h2.5v2.5H14z"/>',
  npm:
    '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" fill="currentColor" fill-opacity="0.16"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
  chatgpt:
    '<circle cx="12" cy="12" r="2.2" fill="currentColor" fill-opacity="0.25"/><path d="M12 3.5l3 1.8v3.4M19.4 7.8v3.5l-3 1.7M19.4 16.2l-3 1.8-3-1.7M12 20.5l-3-1.8v-3.4M4.6 16.2v-3.5l3-1.7M4.6 7.8l3-1.8 3 1.7"/><circle cx="12" cy="12" r="8.5" stroke-opacity="0.28"/>',
  gemini:
    '<path d="M12 3c.6 5.2 3.8 8.4 9 9-5.2.6-8.4 3.8-9 9-.6-5.2-3.8-8.4-9-9 5.2-.6 8.4-3.8 9-9z" fill="currentColor" fill-opacity="0.2"/>',
  claude:
    '<path d="M12 3.5v17M4.6 7.8l14.8 8.4M19.4 7.8L4.6 16.2M7.5 4.8l9 14.4M16.5 4.8l-9 14.4"/><circle cx="12" cy="12" r="2.2" fill="currentColor" fill-opacity="0.25"/>',
  cloudflare:
    '<path d="M6.5 18h10.8a3.7 3.7 0 0 0 .4-7.38A5.2 5.2 0 0 0 7.4 9.2 3.8 3.8 0 0 0 6.5 18z" fill="currentColor" fill-opacity="0.18"/><path d="M14.5 5.5l1.5-1.5M18 8l2-.5"/>',
  linuxdo:
    '<rect x="3.5" y="4.5" width="17" height="15" rx="3" fill="currentColor" fill-opacity="0.16"/><path d="M7.5 9.5l3 2.5-3 2.5M12.5 15h4"/>',
  leetcode:
    '<path d="M14.5 5L7.5 12l7 7"/><path d="M11.5 16.5H18"/><path d="M11 8.5l3.5-3.5"/>',
};

const PRESET_BY_ID = new Map(PRESET_SITES.map((site) => [site.id, site]));

// 根据节点 presetId 或 URL 域名查找匹配的预设站点
export function findPresetForNode(node) {
  if (node?.presetId && PRESET_BY_ID.has(node.presetId)) {
    return PRESET_BY_ID.get(node.presetId);
  }
  if (!node?.url) return null;
  try {
    const host = new URL(node.url).hostname.replace(/^www\./i, '').toLowerCase();
    return (
      PRESET_SITES.find((site) =>
        site.domains.some((d) => host === d || host.endsWith(`.${d}`))
      ) || null
    );
  } catch {
    return null;
  }
}

// 生成预设图标的 SVG 元素
export function createPresetIcon(presetId, size = 28) {
  const body = PRESET_ICON_BODIES[presetId];
  if (!body) return null;
  const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const doc = new DOMParser().parseFromString(svgStr, 'image/svg+xml');
  return document.importNode(doc.documentElement, true);
}
