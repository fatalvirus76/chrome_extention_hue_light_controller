/* --- Innehåll från fil: popup.js --- */
const browser = this.browser || this.chrome;

// --- UI Locale override (optional) ---
let UI_LOCALE = 'auto';
let CUSTOM_MESSAGES = null;

function applyMessageSubstitutions(message, subs = []) {
    const replacements = Array.isArray(subs) ? subs : [subs];
    let out = String(message ?? '');
    for (let i = 0; i < replacements.length; i++) {
        const token = new RegExp('\\$' + (i + 1), 'g'); // Fixad regex escape
        out = out.replace(token, String(replacements[i]));
    }
    return out;
}

async function initLocale() {
    try {
        const { uiLocale } = await browser.storage.local.get('uiLocale');
        UI_LOCALE = uiLocale || 'auto';
    } catch(e) { UI_LOCALE = 'auto'; }

    if (UI_LOCALE && UI_LOCALE !== 'auto') {
        try {
            const resp = await fetch(`_locales/${UI_LOCALE}/messages.json`);
            if (resp.ok) CUSTOM_MESSAGES = await resp.json();
            else UI_LOCALE = 'auto';
        } catch(e) { UI_LOCALE = 'auto'; }
    }
}

const t = (key, subs = []) => {
    const replacements = Array.isArray(subs) ? subs : [subs];
    if (CUSTOM_MESSAGES && CUSTOM_MESSAGES[key] && typeof CUSTOM_MESSAGES[key].message === 'string') {
        return applyMessageSubstitutions(CUSTOM_MESSAGES[key].message, replacements) || key;
    }
    return browser.i18n.getMessage(key, replacements) || key;
};

const tr = (key, fallback, subs = []) => {
    const value = t(key, subs);
    return value === key ? fallback : value;
};

function localizeDOM() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while(node = walker.nextNode()) {
        const text = node.nodeValue;
        if(text.includes('__MSG_')) {
            node.nodeValue = text.replace(/__MSG_(\w+)__/g, (match, key) => t(key));
        }
    }
    const elements = document.getElementsByTagName('*');
    for(let i = 0; i < elements.length; i++) {
        const element = elements[i];
        for(let j = 0; j < element.attributes.length; j++) {
            const attr = element.attributes[j];
            if(attr.value.includes('__MSG_')) {
                attr.value = attr.value.replace(/__MSG_(\w+)__/g, (match, key) => t(key));
            }
        }
    }
}

// --- CONFIGURATION & STRATEGIES ---
function getDefaultImageSizeOptions() {
    return [
        { value: '1024x1024', label: `1024x1024 (${t('square')})` }
    ];
}

const XAI_ASPECT_RATIO_OPTIONS = [
    { value: 'auto', label: 'Auto' },
    { value: '1:1', label: '1:1' },
    { value: '16:9', label: '16:9' },
    { value: '9:16', label: '9:16' },
    { value: '4:3', label: '4:3' },
    { value: '3:4', label: '3:4' },
    { value: '3:2', label: '3:2' },
    { value: '2:3', label: '2:3' },
    { value: '2:1', label: '2:1' },
    { value: '1:2', label: '1:2' },
    { value: '19.5:9', label: '19.5:9' },
    { value: '9:19.5', label: '9:19.5' },
    { value: '20:9', label: '20:9' },
    { value: '9:20', label: '9:20' }
];

const GEMINI_ASPECT_RATIO_OPTIONS = {
    flash25: [
        { value: '1:1', label: '1:1' },
        { value: '2:3', label: '2:3' },
        { value: '3:2', label: '3:2' },
        { value: '3:4', label: '3:4' },
        { value: '4:3', label: '4:3' },
        { value: '4:5', label: '4:5' },
        { value: '5:4', label: '5:4' },
        { value: '9:16', label: '9:16' },
        { value: '16:9', label: '16:9' },
        { value: '21:9', label: '21:9' }
    ],
    flash31: [
        { value: '1:1', label: '1:1' },
        { value: '1:4', label: '1:4' },
        { value: '1:8', label: '1:8' },
        { value: '2:3', label: '2:3' },
        { value: '3:2', label: '3:2' },
        { value: '3:4', label: '3:4' },
        { value: '4:1', label: '4:1' },
        { value: '4:3', label: '4:3' },
        { value: '4:5', label: '4:5' },
        { value: '5:4', label: '5:4' },
        { value: '8:1', label: '8:1' },
        { value: '9:16', label: '9:16' },
        { value: '16:9', label: '16:9' },
        { value: '21:9', label: '21:9' }
    ],
    pro3: [
        { value: '1:1', label: '1:1' },
        { value: '2:3', label: '2:3' },
        { value: '3:2', label: '3:2' },
        { value: '3:4', label: '3:4' },
        { value: '4:3', label: '4:3' },
        { value: '4:5', label: '4:5' },
        { value: '5:4', label: '5:4' },
        { value: '9:16', label: '9:16' },
        { value: '16:9', label: '16:9' },
        { value: '21:9', label: '21:9' }
    ]
};

const GEMINI_RESOLUTION_OPTIONS = {
    flash25: [
        { value: '1K', label: '1K' }
    ],
    flash31: [
        { value: '512', label: '512' },
        { value: '1K', label: '1K' },
        { value: '2K', label: '2K' },
        { value: '4K', label: '4K' }
    ],
    pro3: [
        { value: '1K', label: '1K' },
        { value: '2K', label: '2K' },
        { value: '4K', label: '4K' }
    ]
};

const PROVIDER_STRATEGIES = {
    standard: { 
        normalizeBody: (params) => {
            const messages = params.messages.map(m => {
                if(m.role === 'user' && Array.isArray(m.content)) { 
                    return { role: 'user', content: m.content.map(c => c.type === 'image' ? {type: 'image_url', image_url: {url: c.data}} : c) };
                }
                return { role: m.role, content: m.content };
            });
            if (params.systemPrompt) {
                messages.unshift({ role: 'system', content: params.systemPrompt });
            }
            const body = {
                model: params.model,
                messages: messages,
                stream: true,
                max_tokens: params.contextWindow ? parseInt(params.contextWindow) : undefined
            };
            const tempSlider = document.getElementById('temperature-slider');
            const topPSlider = document.getElementById('top-p-slider');
            if (tempSlider && parseFloat(tempSlider.value) !== 1) body.temperature = parseFloat(tempSlider.value);
            if (topPSlider && parseFloat(topPSlider.value) !== 1) body.top_p = parseFloat(topPSlider.value);
            return body;
        },
        endpointSuffix: '/chat/completions',
        headers: (key) => ({ 
            'Authorization': `Bearer ${key}`,
            'HTTP-Referer': 'https://github.com/Multi-AI-Chat',
            'X-Title': 'Multi-AI Chat Extension'
        }),
        parseStream: (line, state) => {
            if (line.includes('[DONE]')) return null;
            try {
                const json = JSON.parse(line.replace(/^data: /, ''));
                const delta = json.choices?.[0]?.delta;
                if (!delta) return '';
                if (delta.reasoning_content) {
                    if (!state.thinking) { state.onChunk('[THINKING_START]'); state.thinking = true; }
                    return delta.reasoning_content;
                } else if (state.thinking && delta.content && !state.hasSeenThinkTag) {
                    state.onChunk('[THINKING_END]'); state.thinking = false;
                }
                let content = delta.content || '';
                if (content.includes('<think>')) { state.onChunk('[THINKING_START]'); state.thinking = true; state.hasSeenThinkTag = true; content = content.replace('<think>', ''); }
                if (content.includes('</think>')) { state.onChunk('[THINKING_END]'); state.thinking = false; state.hasSeenThinkTag = false; content = content.replace('</think>', ''); }
                return content;
            } catch { return ''; }
        }
    },
    cohere: {
        normalizeBody: (params) => {
            const messages = params.messages.map(m => ({
                role: m.role,
                content: typeof m.content === 'string' ? m.content : (Array.isArray(m.content) ? m.content.find(c => c.type === 'text')?.text || '' : '')
            }));
            if (params.systemPrompt) {
                messages.unshift({ role: 'system', content: params.systemPrompt });
            }
            return {
                model: params.model,
                messages: messages,
                stream: true
            };
        },
        endpointSuffix: '/chat',
        headers: (key) => ({ 
            'Authorization': `Bearer ${key}`,
            'Content-Type': 'application/json'
        }),
        parseStream: (line) => {
            try {
                const cleanLine = line.replace(/^data: /, '').trim();
                if (!cleanLine || cleanLine === '[DONE]') return '';
                const json = JSON.parse(cleanLine);
                if (json.type === 'content-delta') {
                    return json.delta?.message?.content?.text || '';
                }
            } catch { return ''; }
            return '';
        }
    },
    anthropic: {
        normalizeBody: (params) => ({
            model: params.model,
            messages: params.messages
                .filter(m => m.role !== 'system')
                .map(m => {
                    const role = m.role === 'ai' ? 'assistant' : m.role;
                    if (Array.isArray(m.content)) {
                        const blocks = m.content
                            .map(c => {
                                if (c.type === 'image' && role === 'user') {
                                    return {
                                        type: 'image',
                                        source: {
                                            type: 'base64',
                                            media_type: c.mime,
                                            data: c.data.split(',')[1]
                                        }
                                    };
                                }
                                if (c.type === 'text') {
                                    return { type: 'text', text: c.text || '' };
                                }
                                return null;
                            })
                            .filter(Boolean);
                        return { role, content: role === 'assistant' ? blocks.filter(b => b.type === 'text') : blocks };
                    }
                    return { role, content: typeof m.content === 'string' ? m.content : '' };
                })
                .filter(m => m.role === 'assistant' || m.role === 'user')
                .filter(m => Array.isArray(m.content) ? m.content.length > 0 : String(m.content || '').trim().length > 0),
            system: params.systemPrompt,
            max_tokens: params.contextWindow ? parseInt(params.contextWindow) : 4096,
            stream: true
        }),
        endpointSuffix: '/messages',
        headers: (key) => ({ 
            'x-api-key': key, 
            'anthropic-version': '2023-06-01', 
            'anthropic-dangerous-direct-browser-access': 'true' 
        }),
        parseStream: (line) => {
             try {
                const json = JSON.parse(line.replace(/^data: /, ''));
                if (json.type === 'content_block_delta' && json.delta.type === 'text_delta') return json.delta.text;
             } catch { return ''; }
        }
    },
    gemini: {
        normalizeBody: (params) => {
            const contents = params.messages.filter(m => m.role !== 'system').map(m => {
                const parts = [];
                if (Array.isArray(m.content)) {
                    m.content.forEach(c => {
                         if(c.type === 'image') parts.push({ inlineData: { mimeType: c.mime, data: c.data.split(',')[1] }});
                         else parts.push({ text: c.text });
                    });
                } else { parts.push({ text: m.content }); }
                return { role: m.role === 'assistant' ? 'model' : 'user', parts };
            });
            const body = { contents };
            if (params.systemPrompt) body.systemInstruction = { parts: [{ text: params.systemPrompt }] };
            if (params.contextWindow) body.generationConfig = { maxOutputTokens: parseInt(params.contextWindow) };
            return body;
        },
        getUrl: (config, model, key) => `${config.endpoint}/models/${model.replace('models/', '')}:streamGenerateContent?key=${key}&alt=sse`,
        parseStream: (line) => {
             try {
                const json = JSON.parse(line.replace(/^data: /, ''));
                return json.candidates?.[0]?.content?.parts?.[0]?.text || '';
             } catch { return ''; }
        }
    },
    ollama: {
        normalizeBody: (params) => ({
            model: params.model,
            messages: params.messages.map(m => {
                if (m.role === 'user' && Array.isArray(m.content)) {
                    const images = m.content.filter(c => c.type === 'image').map(c => c.data.split(',')[1]);
                    const text = m.content.find(c => c.type === 'text')?.text || '';
                    return { role: 'user', content: text, images: images };
                }
                return m;
            }),
            stream: true,
            options: params.contextWindow ? { num_ctx: parseInt(params.contextWindow) } : undefined
        }),
        endpointSuffix: '/api/chat',
        parseStream: (line, state) => {
            try {
                const json = JSON.parse(line);
                let text = '';
                if (json.message?.thinking) {
                    if (!state.thinking) { state.onChunk('[THINKING_START]'); state.thinking = true; }
                    text += json.message.thinking;
                } else if (state.thinking && json.message?.content) { state.onChunk('[THINKING_END]'); state.thinking = false; }
                if (json.message?.content) {
                     if (state.thinking && !json.message.thinking) { state.onChunk('[THINKING_END]'); state.thinking = false; }
                     text += json.message.content;
                }
                return text;
            } catch { return ''; }
        }
    },
    ollamaCloud: {
        normalizeBody: (params) => PROVIDER_STRATEGIES.ollama.normalizeBody(params),
        endpointSuffix: '/chat',
        headers: (key) => ({
            'Authorization': `Bearer ${key}`,
            'Content-Type': 'application/json'
        }),
        parseStream: (line, state) => PROVIDER_STRATEGIES.ollama.parseStream(line, state)
    },
    openai_responses: {
        normalizeBody: (params) => {
            const messages = params.messages.map(m => ({
                role: m.role,
                content: typeof m.content === 'string' ? m.content : (Array.isArray(m.content) ? m.content.find(c => c.type === 'text')?.text || '' : '')
            }));
            if (params.systemPrompt) {
                messages.unshift({ role: 'system', content: params.systemPrompt });
            }
            return {
                model: params.model,
                input: messages,
                stream: true
            };
        },
        endpointSuffix: '/responses',
        headers: (key) => ({ 
            'Authorization': `Bearer ${key}`,
            'Content-Type': 'application/json'
        }),
        parseStream: (line) => {
            try {
                const cleanLine = line.replace(/^data: /, '').trim();
                if (!cleanLine || cleanLine === '[DONE]') return '';
                const json = JSON.parse(cleanLine);
                if (json.type === 'response.output_text.delta' && json.delta) {
                    return json.delta;
                }
            } catch { return ''; }
            return '';
        }
    },
    // MARK: - NEW: Zo Computer Strategy
    zo: {
        normalizeBody: (params) => {
            let modelName = null;
            let personaId = null;
            if (params.model.startsWith('model|')) {
                modelName = params.model.split('|')[1];
            } else if (params.model.startsWith('persona|')) {
                personaId = params.model.split('|')[1];
            }
            const lastMsg = params.messages[params.messages.length - 1];
            const content = typeof lastMsg.content === 'string' ? lastMsg.content : (Array.isArray(lastMsg.content) ? lastMsg.content.find(c => c.type === 'text')?.text || '' : '');
            
            return {
                input: content,
                model_name: modelName,
                persona_id: personaId,
                stream: false // Zo skickar vanligtvis hela svaret på en gång via proxy
            };
        },
        endpointSuffix: '/zo/ask',
        headers: (key) => ({ 
            'Authorization': `Bearer ${key}`,
            'Content-Type': 'application/json'
        }),
        parseStream: (line) => {
            try {
                const json = JSON.parse(line);
                return json.output || '';
            } catch { return line; }
        }
    }
};

const API_CONFIG = {
    anthropic: { 
        name: 'Anthropic', apiKeyKey: 'anthropic', endpoint: 'https://api.anthropic.com/v1', type: 'anthropic', 
        apiKeyUrl: 'https://console.anthropic.com/settings/keys',
        fallback: ['claude-3-5-haiku-20241022', 'claude-3-5-sonnet-20240620', 'claude-3-5-sonnet-20241022', 'claude-3-7-sonnet-20250219', 'claude-3-haiku-20240307', 'claude-3-opus-20240229', 'claude-haiku-4-5-20251001', 'claude-opus-4-1-20250805', 'claude-opus-4-20250514', 'claude-sonnet-4-20250514', 'claude-sonnet-4-5-20250929','claude-opus-4-5-20251101'], 
        img: false 
    },
    chatanywhere: { 
        name: 'ChatAnywhere', apiKeyKey: 'chatanywhere', endpoint: 'https://api.chatanywhere.tech/v1', type: 'standard', 
        apiKeyUrl: 'https://chatanywhere.tech/',
        fallback: ['gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo'], 
        img: false 
    },
    Cohere: { 
        name: 'Cohere', apiKeyKey: 'Cohere', endpoint: 'https://api.cohere.com/v2', type: 'cohere', 
        apiKeyUrl: 'https://dashboard.cohere.com/api-keys',
        fallback: ['command-r-plus', 'command-r', 'command-light', 'command'],
        img: false 
    },

    moonshotai: { 
        name: 'Moonshot AI', apiKeyKey: 'moonshotai', endpoint: 'https://api.moonshot.ai/v1', type: 'standard', 
        apiKeyUrl: 'https://platform.moonshot.ai/api-keys',
        fallback: ['k'], 
        img: false 
    },

    llm7: { 
        name: 'LLM7 IO', apiKeyKey: 'llm7', endpoint: 'https://api.llm7.io/v1', type: 'standard', 
        apiKeyUrl: 'https://token.llm7.io/',
        fallback: ['k'], 
        img: false 
    },

    nebius: { 
        name: 'Nebius AI', apiKeyKey: 'nebius', endpoint: 'https://api.tokenfactory.nebius.com/v1', type: 'standard', 
        apiKeyUrl: 'https://studio.nebius.com/settings/api-keys',
        fallback: ['k'], 
        img: false 
    },
    nscale: { 
        name: 'Nscale AI', apiKeyKey: 'nscale', endpoint: 'https://inference.api.nscale.com/v1', type: 'standard', 
        apiKeyUrl: 'https://console.nscale.com/',
        fallback: ['k'], 
        img: false 
    },
    agnes: { 
        name: 'Agnes AI', apiKeyKey: 'agnes', endpoint: 'https://apihub.agnes-ai.com/v1', type: 'standard', 
        apiKeyUrl: 'https://platform.agnes-ai.com/settings/apiKeys',
        fallback: ['k'], 
        img: false 
    },

    aihubmix: { 
        name: 'AiHub MIX', apiKeyKey: 'aihubmix', endpoint: 'https://aihubmix.com/v1', type: 'standard', 
        apiKeyUrl: 'https://console.aihubmix.com/token',
        fallback: ['gpt-4o'], 
        img: false 
    },


    opencodezen: { 
        name: 'OpenCode Zen', apiKeyKey: 'opencodezen', endpoint: 'https://opencode.ai/zen/v1', type: 'standard', 
        apiKeyUrl: 'https://opencode.ai/',
        fallback: ['k'], 
        img: false 
    },


    deepinfra: { 
        name: 'DeepInfra', apiKeyKey: 'deepinfra', endpoint: 'https://api.deepinfra.com/v1/openai', type: 'standard', 
        apiKeyUrl: 'https://deepinfra.com/dash/api_keys', 
        fallback: ['meta-llama/Meta-Llama-3-70b-Instruct'], 
        img: true,
         imageModels: [
            'Bria/Bria-3.2','ByteDance/Seedream-4','black-forest-labs/FLUX-1-Redux-dev','black-forest-labs/FLUX-1-dev','black-forest-labs/FLUX-1-schnell','black-forest-labs/FLUX-1.1-pro','black-forest-labs/FLUX-2-dev','black-forest-labs/FLUX-2-klein-4b','black-forest-labs/FLUX-2-klein-9b','black-forest-labs/FLUX-2-max','black-forest-labs/FLUX-2-pro','black-forest-labs/FLUX-pro','black-forest-labs/FLUX.1-Kontext-dev','stabilityai/sdxl-turbo' 
        ]
    },
    deepseek: { 
        name: 'DeepSeek', apiKeyKey: 'deepseek', endpoint: 'https://api.deepseek.com/v1', type: 'standard', 
        apiKeyUrl: 'https://platform.deepseek.com/api_keys',
        fallback: ['deepseek-chat', 'deepseek-coder'], 
        img: false 
    },
    fireworks: { 
        name: 'Fireworks AI', apiKeyKey: 'fireworks', endpoint: 'https://api.fireworks.ai/inference/v1', type: 'standard', 
        apiKeyUrl: 'https://fireworks.ai/account/api-keys', 
        fallback: [
    'accounts/fireworks/models/deepseek-v4-pro',
    'accounts/fireworks/models/deepseek-v4-flash',
    'accounts/fireworks/models/kimi-k2p6',
    'accounts/fireworks/models/kimi-k2p7-code',
    'accounts/fireworks/models/kimi-k2p5',
    'accounts/fireworks/models/glm-5p2',
    'accounts/fireworks/models/glm-5p1',
    'accounts/fireworks/models/qwen3p7-max',
    'accounts/fireworks/models/qwen3p7-plus',
    'accounts/fireworks/models/qwen3p6-plus',
    'accounts/fireworks/models/qwen3-reranker-8b',
    'accounts/fireworks/models/qwen3-embedding-8b',
    'accounts/fireworks/models/minimax-m3',
    'accounts/fireworks/models/minimax-m2p7',
    'accounts/fireworks/models/gpt-oss-120b',
    'accounts/fireworks/models/gpt-oss-20b',
    'accounts/fireworks/models/nemotron-3-ultra-nvfp4'
],
        img: false, 
        imageModels: ['accounts/fireworks/models/flux-1-dev-fp8', 'accounts/fireworks/models/flux-1-schnell-fp8']
    },
    gemini: { 
        name: 'Google Gemini', apiKeyKey: 'gemini', endpoint: 'https://generativelanguage.googleapis.com/v1beta', type: 'gemini', 
        apiKeyUrl: 'https://aistudio.google.com/app/apikey',
        fallback: ['gemini-1.5-flash-latest', 'gemini-1.5-pro-latest'], 
        img: true, 
        // --- MODIFIERAT: Uppdaterad modellista för Nano Banana och Imagen 4 ---
        imageModels: [
            "gemini-3.1-flash-image-preview", 
            "gemini-3-pro-image-preview",
            "gemini-2.5-flash-image"

        ]
        // ---------------------------------------------------------------------
    },

    kiloai: { 
        name: 'Kilo AI', apiKeyKey: 'kiloai', endpoint: 'https://api.kilo.ai/api/gateway', type: 'standard', 
        apiKeyUrl: 'https://app.kilo.ai/profile',
        fallback: ['anthropic/claude-sonnet-4.5', 'openai/gpt-4o'], 
        img: false 

    },
    groq: { 
        name: 'Groq', apiKeyKey: 'groq', endpoint: 'https://api.groq.com/openai/v1', type: 'standard', 
        apiKeyUrl: 'https://console.groq.com/keys',
        fallback: ['llama3-8b-8192', 'llama3-70b-8192'], 
        img: false 
    },
    grok: { 
        name: 'Grok (xAI)', apiKeyKey: 'grok_xai', endpoint: 'https://api.x.ai/v1', type: 'standard', 
        apiKeyUrl: 'https://console.x.ai/',
        fallback: ['grok-2-latest', 'grok-2-vision-latest'], 
        img: true, 
        imageModels: ['grok-imagine-image','grok-imagine-image-quality']
    },
   huggingface: { 
        name: 'Hugging Face', apiKeyKey: 'hf', endpoint: 'https://router.huggingface.co/v1', type: 'standard', 
        apiKeyUrl: 'https://huggingface.co/settings/tokens',
        fallback: ["deepseek-ai/DeepSeek-V4-Flash",  "deepseek-ai/DeepSeek-V4-Pro",  "deepseek-ai/DeepSeek-V3.2",  "google/gemma-4-31B-it",  "meta-llama/Llama-3.1-70B-Instruct",  "MiniMaxAI/MiniMax-M2",  "MiniMaxAI/MiniMax-M2.1",  "MiniMaxAI/MiniMax-M2.7",  "MiniMaxAI/MiniMax-M3",  "nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-NVFP4",  "openai/gpt-oss-120b",  "Qwen/Qwen2.5-VL-72B-Instruct",  "Qwen/Qwen3-235B-A22B",  "Qwen/Qwen3-Coder-480B-A35B-Instruct",  "Qwen/Qwen3-Coder-Next",  "Qwen/Qwen3-Next-80B-A3B-Instruct",  "Qwen/Qwen3-VL-235B-A22B-Instruct",  "Qwen/Qwen3-VL-235B-A22B-Thinking",  "Qwen/Qwen3.5-122B-A10B",  "Qwen/Qwen3.5-397B-A17B",  "Qwen/Qwen3.6-35B-A3B",  "moonshotai/Kimi-K2.6",  "moonshotai/Kimi-K2.7-Code",  "moonshotai/Kimi-K2-Instruct",  "moonshotai/Kimi-K2-Thinking",  "zai-org/GLM-4.5-Air",  "zai-org/GLM-4.7",  "zai-org/GLM-5",  "zai-org/GLM-5.1",  "zai-org/GLM-5.2" 
        ], 
        img: false 
    },
    hyperbolic: { 
        name: 'Hyperbolic', apiKeyKey: 'hyperbolic', endpoint: 'https://api.hyperbolic.xyz/v1', type: 'standard', 
        apiKeyUrl: 'https://app.hyperbolic.xyz/settings/api-keys', 
        fallback: ['meta-llama/Meta-Llama-3.1-70B-Instruct'], 
        img: false, 
        imageModels: ['SDXL1.0-base','SD2','SD1.5','SSD','SDXL-turbo','FLUX.1-dev']
    },
    mistral: { 
        name: 'Mistral', apiKeyKey: 'mistral', endpoint: 'https://api.mistral.ai/v1', type: 'standard', 
        apiKeyUrl: 'https://console.mistral.ai/api-keys/',
        fallback: ['mistral-large-latest', 'mistral-small-latest'], 
        img: false 
    },
    novita: { 
        name: 'Novita AI', apiKeyKey: 'novita', endpoint: 'https://api.novita.ai/openai/v1', type: 'standard', 
        apiKeyUrl: 'https://novita.ai/dashboard/key',
        fallback: ['qwen/qwen1.5-110b-chat', 'meta-llama/llama-3-70b-instruct'], 
        img: true, 
        imageModels: [
            'seedream-3-0-txt2img', 
            'qwen-image-txt2img', 
            'flux-2-dev', 
            'flux-2-flex', 
            'z-image-turbo', 
            'sd_xl_base_1.0.safetensors',
            'dreamshaper_8_93211.safetensors',
            'realisticVisionV51_v51VAE_94301.safetensors'
        ]
    },
    nvidia: { 
        name: 'NVIDIA AI Foundation', apiKeyKey: 'nvidia', endpoint: 'https://integrate.api.nvidia.com/v1', type: 'standard', 
        apiKeyUrl: 'https://build.nvidia.com/settings/api-keys',
        fallback: [
            'nvidia/llama-3.1-405b-instruct',
            'nvidia/nemotron-4-340b-instruct',
            'meta/llama-3.1-8b-instruct',
            'meta/llama-3.1-70b-instruct',
            'nvidia/nemotron-3-8b-chat-4k'
        ], 
        img: false 
    },
    ollama: { 
        name: 'Ollama', apiKeyKey: 'ollama', endpoint: '', type: 'ollama', 
        fallback: ['llama3', 'mistral', 'llava'], 
        img: false 
    }, 
    ollama_cloud: { 
        name: 'Ollama.com (Cloud)', apiKeyKey: 'ollama_cloud', endpoint: 'https://ollama.com/api', type: 'ollamaCloud', 
        apiKeyUrl: 'https://ollama.com/',
        fallback: [
            "cogito-2.1:671b", "deepseek-v3.2", "devstral-2:123b",
            "devstral-small-2:24b", "gemini-3-flash-preview",
            "gemma3:12b", "gemma3:27b", "gemma3:4b",
            "glm-4.6", "glm-4.7", "glm-5",
            "gpt-oss:120b", "gpt-oss:20b",
            "kimi-k2.5", "kimi-k2-thinking", "kimi-k2:1t",
            "minimax-m2", "minimax-m2.1", "minimax-m2.5",
            "ministral-3:14b", "ministral-3:3b", "ministral-3:8b",
            "mistral-large-3:675b",
            "nemotron-3-nano:30b",
            "qwen3-coder-next", "qwen3-coder:480b",
            "qwen3-next:80b",
            "qwen3-vl:235b", "qwen3-vl:235b-instruct",
            "qwen3.5", "qwen3.5:397b",
            "rnj-1:8b"
        ], 
        img: false 
    }, 
    openai: { 
        name: 'OpenAI', apiKeyKey: 'openai', endpoint: 'https://api.openai.com/v1', type: 'standard', 
        apiKeyUrl: 'https://platform.openai.com/api-keys',
        fallback: ['gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo'], 
        img: true, 
        imageModels: ['gpt-image-2', 'gpt-image-1.5', 'gpt-image-1', 'gpt-image-1-mini', 'chatgpt-image-latest', 'dall-e-3', 'dall-e-2']
    },
    openai_responses: { 
        name: 'OpenAI Responses', apiKeyKey: 'openai_responses', endpoint: 'https://api.openai.com/v1', type: 'openai_responses', 
        apiKeyUrl: 'https://platform.openai.com/api-keys',
        fallback: ['gpt-5', 'gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo'], 
        img: true, 
        imageModels: ['gpt-image-2', 'gpt-image-1.5', 'gpt-image-1', 'gpt-image-1-mini', 'chatgpt-image-latest', 'dall-e-3', 'dall-e-2']
    },
    openrouter: { 
        name: 'OpenRouter', apiKeyKey: 'openrouter', endpoint: 'https://openrouter.ai/api/v1', type: 'standard', 
        apiKeyUrl: 'https://openrouter.ai/keys',
        fallback: ['openai/gpt-4o'], 
        img: false, 
        imageModels: ['google/gemini-3-pro-image-preview', 'black-forest-labs/flux.2-flex', 'black-forest-labs/flux.2-pro', 'google/gemini-2.5-flash-image', 'openai/gpt-5-image', 'openai/gpt-5-image-mini']
    },


    perplexity: { 
        name: 'Perplexity', apiKeyKey: 'perplexity', endpoint: 'https://api.perplexity.ai', type: 'standard', 
        apiKeyUrl: 'https://www.perplexity.ai/settings/api',
        fallback: ['sonar', 'sonar-pro', 'sonar-reasoning', 'sonar-reasoning-pro', 'sonar-deep-research'], 
        img: false 
    },
    vercel: { 
        name: 'Vercel', apiKeyKey: 'vercel', endpoint: 'https://ai-gateway.vercel.sh/v1', type: 'standard', 
        apiKeyUrl: 'https://vercel.com/',
        fallback: ['gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo'], 
        img: false 
    },
    alibaba: { 
        name: 'Alibaba', apiKeyKey: 'alibaba', endpoint: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1', type: 'standard', 
        apiKeyUrl: 'https://modelstudio.console.alibabacloud.com/ap-southeast-1?tab=playground#/api-key',
        fallback: ['gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo'], 
        img: false,
        imageModels: ['qwen-image-plus','qwen-image-max'] 
    },




    nousresearch: { 
        name: 'NousResearch', apiKeyKey: 'nousresearch', endpoint: 'https://inference-api.nousresearch.com/v1', type: 'standard', 
        apiKeyUrl: 'https://portal.nousresearch.com/',
        fallback: ['stepfun/step-3.7-flash'], 
        img: false 
    },

    sambanova: { 
        name: 'SambaNova', apiKeyKey: 'sambanova', endpoint: 'https://api.sambanova.ai/v1', type: 'standard', 
        apiKeyUrl: 'https://cloud.sambanova.ai/developer-resources/api-key', 
        fallback: ['Meta-Llama-3.1-405B-Instruct'], 
        img: false 
    },
    siliconflow: { 
        name: 'SiliconFlow', apiKeyKey: 'siliconflow', endpoint: 'https://api.siliconflow.com/v1', type: 'standard', 
        apiKeyUrl: 'https://cloud.siliconflow.com/account/ak', 
        fallback: ['deepseek-ai/DeepSeek-V3'], 
        img: true, 
        imageModels: ['Qwen/Qwen-Image','Tongyi-MAI/Z-Image-Turbo','black-forest-labs/FLUX.2-flex','black-forest-labs/FLUX.2-pro','black-forest-labs/FLUX.1-Kontext-pro','black-forest-labs/FLUX.1-kontext-max','black-forest-labs/FLUX-1.1-pro-Ultra','black-forest-labs/FLUX-1.1-pro','black-forest-labs/FLUX.1-Kontext-dev','black-forest-labs/FLUX.1-dev','black-forest-labs/FLUX.1-schnell'] 
    },
    siliconflow_cn: { 
        name: 'SiliconFlow CN', apiKeyKey: 'siliconflow_cn', endpoint: 'https://api.siliconflow.cn/v1', type: 'standard', 
        apiKeyUrl: 'https://cloud.siliconflow.cn/account/ak', 
        fallback: ['deepseek-ai/DeepSeek-V3'], 
        img: true, 
        imageModels: ['Qwen/Qwen-Image','Tongyi-MAI/Z-Image-Turbo','black-forest-labs/FLUX.2-flex','black-forest-labs/FLUX.2-pro','black-forest-labs/FLUX.1-Kontext-pro','black-forest-labs/FLUX.1-kontext-max','black-forest-labs/FLUX-1.1-pro-Ultra','black-forest-labs/FLUX-1.1-pro','black-forest-labs/FLUX.1-Kontext-dev','black-forest-labs/FLUX.1-dev','black-forest-labs/FLUX.1-schnell'] 
    },
    stableDiffusion: { 
        name: 'Stable Diffusion', apiKeyKey: 'sd', endpoint: '', type: 'sd', 
        img: true, 
        imageModels: ['automatic1111'] 
    },
    together: { 
        name: 'Together AI', apiKeyKey: 'together', endpoint: 'https://api.together.xyz/v1', type: 'standard', 
        apiKeyUrl: 'https://api.together.xyz/settings/api-keys',
        fallback: ['meta-llama/Llama-3-70b-chat-hf', 'mistralai/Mixtral-8x7B-Instruct-v0.1'], 
        img: true, 
        imageModels: ['google/imagen-4.0-preview', 'google/imagen-4.0-fast', 'google/imagen-4.0-ultra', 'google/flash-image-2.5', 'black-forest-labs/FLUX.1-schnell', 'black-forest-labs/FLUX.1-dev', 'black-forest-labs/FLUX.1.1-pro', 'black-forest-labs/FLUX.1-kontext-pro', 'black-forest-labs/FLUX.1-kontext-max', 'black-forest-labs/FLUX.1-kontext-dev', 'black-forest-labs/FLUX.1-krea-dev', 'black-forest-labs/FLUX.2-dev', 'black-forest-labs/FLUX.2-flex', 'black-forest-labs/FLUX.2-pro', 'ByteDance-Seed/Seedream-3.0', 'ByteDance-Seed/Seedream-4.0', 'Qwen/Qwen-Image', 'RunDiffusion/Juggernaut-pro-flux', 'RunDiffusion/Juggernaut-Lightning-Flux', 'HiDream-ai/HiDream-I1-Full', 'HiDream-ai/HiDream-I1-Dev', 'HiDream-ai/HiDream-I1-Fast', 'ideogram/ideogram-3.0', 'Lykon/DreamShaper', 'stabilityai/stable-diffusion-xl-base-1.0', 'stabilityai/stable-diffusion-3-medium']
    },
    zhipu: { 
        name: 'Zhipu AI', apiKeyKey: 'zhipu', endpoint: 'https://open.bigmodel.cn/api/paas/v4', type: 'standard', 
        apiKeyUrl: 'https://open.bigmodel.cn/usercenter/apikeys',
        fallback: ["GLM-5.2", "GLM-5.1", "GLM-5", "GLM-5-Turbo", "GLM-4.7", "GLM-4.7-FlashX", "GLM-4.6", "GLM-4.5", "GLM-4.5-X", "GLM-4.5-Air", "GLM-4.5-AirX", "GLM-4.7-Flash", "GLM-4.5-Flash", "GLM-5V-Turbo", "GLM-4.6V", "GLM-OCR", "GLM-4.6V-FlashX", "GLM-4.5V", "GLM-4.6V-Flash"],
        img: true, 
        imageModels: ['cogview-4','cogview-3-plus','cogview-3-flash']
    },
    zAI: { 
        name: 'zAI', apiKeyKey: 'zAI_key', endpoint: 'https://api.z.ai/api/paas/v4', type: 'standard', 
        apiKeyUrl: 'https://z.ai/',
        fallback: [
               "GLM-5.2", "GLM-5.1", "GLM-5", "GLM-5-Turbo", "GLM-4.7", "GLM-4.7-FlashX", "GLM-4.6", "GLM-4.5", "GLM-4.5-X", "GLM-4.5-Air", "GLM-4.5-AirX", "GLM-4.7-Flash", "GLM-4.5-Flash", "GLM-5V-Turbo", "GLM-4.6V", "GLM-OCR", "GLM-4.6V-FlashX", "GLM-4.5V", "GLM-4.6V-Flash",
            ],
        img: true, 
        imageModels: ['glm-image','cogView-4-250304']
    },
    // MARK: - NEW: Zo config
    zo: { 
        name: 'Zo.computer', apiKeyKey: 'zo_key', endpoint: 'https://api.zo.computer', type: 'zo', 
        apiKeyUrl: 'https://zo.computer/',
        fallback: ['zo-ask'], 
        img: false 
    }
};

let state = {
    conversations: [],
    activeId: null,
    apiKeys: {},
    settings: {}, 
    models: {}, 
    stagedFiles: [],
    voices: []
};

const UI = {
    input: document.getElementById('message-input'),
    chat: document.getElementById('chat-display'),
    sendBtn: document.getElementById('send-btn'),
    apiSelect: document.getElementById('api-select'),
    apiSelect2: document.getElementById('api-select-2'),
    modelSelect: document.getElementById('model-select'),
    modelSelect2: document.getElementById('model-select-2'),
    compareToggle: document.getElementById('compare-toggle'),
    compareModelGroup: document.getElementById('compare-model-group'),
    imgApiSelect: document.getElementById('image-api-select'),
    imgModelSelect: document.getElementById('image-model-select'),
    loading: document.getElementById('loading-indicator'),
    filePreviews: document.getElementById('file-previews'),
    exportChatsBtn: document.getElementById('export-chats-btn'),
    importChatsBtn: document.getElementById('import-chats-btn'),
    importChatsInput: document.getElementById('import-chats-input'),
    reloadModelsBtn: document.getElementById('reload-models-btn'),
    toast: document.getElementById('toast'),
    activeChatTitle: document.getElementById('active-chat-title'),
    renameChatBtn: document.getElementById('rename-chat-btn'),
    favoriteChatBtn: document.getElementById('favorite-chat-btn'),
    exportCurrentChatBtn: document.getElementById('export-current-chat-btn'),
    retryLastBtn: document.getElementById('retry-last-btn'),
    imageLightboxModal: document.getElementById('image-lightbox-modal'),
    imageLightboxImg: document.getElementById('image-lightbox-img'),
    lightboxCopyImageBtn: document.getElementById('lightbox-copy-image-btn'),
    lightboxDownloadPngBtn: document.getElementById('lightbox-download-png-btn'),
    lightboxDownloadJpgBtn: document.getElementById('lightbox-download-jpg-btn')
};

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', async () => {
    await initLocale();
    document.documentElement.lang = (UI_LOCALE && UI_LOCALE !== 'auto') ? UI_LOCALE.replace('_', '-') : 'en';
    localizeDOM();
    await loadState();
    setupUI();
    populateVoices();
    await updateApiLists();
    
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('is_sidebar') === 'true') {
        const pinBtn = document.getElementById('pin-sidebar-btn');
        if(pinBtn) pinBtn.style.display = 'none';
        document.body.style.width = '100%';
    }
    
    if (!state.activeId) createNewChat();
    else loadConversation(state.activeId);
});

async function loadState() {
    const data = await browser.storage.local.get(null);
    state.conversations = data.conversations || [];
    state.activeId = data.activeConversationId;
    state.apiKeys = data.apiKeys || {};
    state.settings = {
        theme: data.theme || 'dracula',
        fontSize: data.fontSize || 14,
        ollamaUrl: data.ollamaUrl || 'http://localhost:11434',
        sdUrl: data.stableDiffusionUrl || '',
        lastApi: data.lastSelectedApi,
        lastModel: data.lastSelectedModel || {},
        lastImgApi: data.lastSelectedImageApi,
        lastImgModel: data.lastSelectedImageModel || {},
        contextWindow: data.contextWindow || {},
        compareEnabled: data.compareEnabled || {},
        compareApi: data.compareApi || {},
        compareModel: data.compareModel || {},
        systemPrompt: data.systemPrompt || '',
        ollamaThink: data.ollamaThinkEnabled || false,
        drafts: data.drafts || {},
        geminiImageResolution: data.geminiImageResolution || '1K',
        geminiGoogleSearch: !!data.geminiGoogleSearch,
        geminiImageSearch: !!data.geminiImageSearch,
        sdSettings: data.sdSettings || { steps: 25, cfg_scale: 7, width: 512, height: 512, sampler: 'Euler a', seed: -1 }
    };
    
    const initialTheme = state.settings.theme === 'auto'
        ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
        : state.settings.theme;
    document.documentElement.setAttribute('data-theme', initialTheme);
    document.documentElement.style.setProperty('--base-font-size', `${state.settings.fontSize}px`);
    document.getElementById('theme-select').value = state.settings.theme;
    
    const langSel = document.getElementById('language-select');
    if (langSel) langSel.value = UI_LOCALE || 'auto';
    
    document.getElementById('font-size-slider').value = state.settings.fontSize;
    document.getElementById('ollama-think-checkbox').checked = state.settings.ollamaThink;
    if (document.getElementById('gemini-resolution-select')) document.getElementById('gemini-resolution-select').value = state.settings.geminiImageResolution;
    if (document.getElementById('gemini-google-search-toggle')) document.getElementById('gemini-google-search-toggle').checked = state.settings.geminiGoogleSearch;
    if (document.getElementById('gemini-image-search-toggle')) document.getElementById('gemini-image-search-toggle').checked = state.settings.geminiImageSearch;
    
    for (const [k, v] of Object.entries(state.settings.compareModel || {})) {
        if (typeof v === 'string') {
            const secondaryApi = state.settings.compareApi?.[k] || k;
            state.settings.compareModel[k] = { [secondaryApi]: v };
        }
    }
    
    document.getElementById('system-prompt').value = state.settings.systemPrompt;
    
    const sd = state.settings.sdSettings;
    if(document.getElementById('sd-steps')) {
        document.getElementById('sd-steps').value = sd.steps;
        document.getElementById('sd-cfg-scale').value = sd.cfg_scale;
        document.getElementById('sd-width').value = sd.width;
        document.getElementById('sd-height').value = sd.height;
        document.getElementById('sd-sampler').value = sd.sampler;
        document.getElementById('sd-seed').value = sd.seed;
        document.getElementById('sd-negative-prompt').value = sd.negative_prompt || '';
    }
}

function setupUI() {
    const exportTitle = tr('exportChatsTitle', 'Exportera chattar');
    const importTitle = tr('importChatsTitle', 'Importera chattar');
    const copyImageLabel = tr('copyImageBtn', 'Copy Image');
    const downloadPngLabel = tr('downloadPngBtn', 'PNG');
    const downloadJpgLabel = tr('downloadJpgBtn', 'JPG');

    UI.sendBtn.onclick = sendMessage;
    UI.input.onkeydown = (e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }};
    UI.input.oninput = () => {
        autoResizeTextarea(UI.input);
        scheduleDraftSave();
    };
    autoResizeTextarea(UI.input);

    // --- Keyboard shortcuts ---
    document.addEventListener('keydown', (e) => {
        const mod = e.ctrlKey || e.metaKey;
        if (mod && e.key === 'Enter') { e.preventDefault(); sendMessage(); }
        if (mod && e.key === 'n') { e.preventDefault(); createNewChat(); }
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal:not(.hidden)').forEach(m => m.classList.add('hidden'));
        }
    });

    // --- Drag & drop file upload ---
    const dropZone = document.getElementById('chat-display');
    if (dropZone) {
        dropZone.addEventListener('dragover', (e) => { e.preventDefault(); e.stopPropagation(); });
        dropZone.addEventListener('drop', (e) => {
            e.preventDefault(); e.stopPropagation();
            if (e.dataTransfer?.files?.length) processFiles(e.dataTransfer.files);
        });
    }
    // Also allow drop on the input area
    const inputArea = document.querySelector('.input-area');
    if (inputArea) {
        inputArea.addEventListener('dragover', (e) => { e.preventDefault(); e.stopPropagation(); });
        inputArea.addEventListener('drop', (e) => {
            e.preventDefault(); e.stopPropagation();
            if (e.dataTransfer?.files?.length) processFiles(e.dataTransfer.files);
        });
    }

    if (UI.renameChatBtn) {
        UI.renameChatBtn.title = tr('renameChatTitle', 'Byt namn på chatt');
        UI.renameChatBtn.setAttribute('aria-label', tr('renameChatTitle', 'Byt namn på chatt'));
        UI.renameChatBtn.onclick = () => renameChat(state.activeId);
    }
    if (UI.favoriteChatBtn) {
        UI.favoriteChatBtn.title = tr('favoriteChatTitle', 'Favoritmarkera chatt');
        UI.favoriteChatBtn.setAttribute('aria-label', tr('favoriteChatTitle', 'Favoritmarkera chatt'));
        UI.favoriteChatBtn.onclick = () => toggleFavoriteChat(state.activeId);
    }
    if (UI.exportCurrentChatBtn) {
        UI.exportCurrentChatBtn.title = tr('exportCurrentChatTitle', 'Exportera aktuell chatt');
        UI.exportCurrentChatBtn.setAttribute('aria-label', tr('exportCurrentChatTitle', 'Exportera aktuell chatt'));
        UI.exportCurrentChatBtn.onclick = exportCurrentChat;
    }
    if (UI.retryLastBtn) {
        UI.retryLastBtn.title = tr('retryLastPromptTitle', 'Försök igen med senaste prompten');
        UI.retryLastBtn.setAttribute('aria-label', tr('retryLastPromptTitle', 'Försök igen med senaste prompten'));
        UI.retryLastBtn.onclick = retryLastPrompt;
    }
    const exportPdfBtn = document.getElementById('export-pdf-btn');
    if (exportPdfBtn) exportPdfBtn.onclick = exportToPdf;
    if (UI.exportChatsBtn) {
        UI.exportChatsBtn.title = exportTitle;
        UI.exportChatsBtn.setAttribute('aria-label', exportTitle);
        UI.exportChatsBtn.onclick = exportChats;
    }
    if (UI.importChatsBtn) {
        UI.importChatsBtn.title = importTitle;
        UI.importChatsBtn.setAttribute('aria-label', importTitle);
        UI.importChatsBtn.onclick = () => UI.importChatsInput?.click();
    }
    if (UI.importChatsInput) {
        UI.importChatsInput.onchange = importChats;
    }
    if (UI.reloadModelsBtn) {
        UI.reloadModelsBtn.onclick = async () => {
            if (!UI.apiSelect.value) return;
            await fetchModels(UI.apiSelect.value);
            await updateCompareUI();
            updateImageUI();
            showToast(tr('modelsReloaded', 'Modeller omladdade.'));
        };
    }

    document.getElementById('new-chat-btn').onclick = createNewChat;
    document.getElementById('clear-chat-btn').onclick = clearChat;
    document.getElementById('settings-btn').onclick = () => { document.getElementById('settings-modal').classList.remove('hidden'); loadOllamaModels(); };
    document.getElementById('save-settings-btn').onclick = saveSettings;

    // --- Ollama model management ---
    const ollamaPullBtn = document.getElementById('ollama-pull-btn');
    if (ollamaPullBtn) {
        ollamaPullBtn.onclick = async () => {
            const input = document.getElementById('ollama-pull-input');
            const name = input?.value?.trim();
            if (!name) return;
            input.disabled = true;
            ollamaPullBtn.textContent = '...';
            try {
                const res = await fetch(`${state.settings.ollamaUrl}/api/pull`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, stream: false })
                });
                if (!res.ok) throw new Error(await res.text());
                showToast(`Pulled ${name}`);
                input.value = '';
                loadOllamaModels();
            } catch (e) { showToast('Pull failed: ' + e.message); }
            finally { input.disabled = false; ollamaPullBtn.textContent = 'Pull'; }
        };
    }
    document.getElementById('donate-btn').onclick = () => document.getElementById('donate-modal').classList.remove('hidden');
    
    const tempSlider = document.getElementById('temperature-slider');
    const topPSlider = document.getElementById('top-p-slider');
    if (tempSlider) {
        tempSlider.oninput = (e) => { document.getElementById('temp-value').textContent = parseFloat(e.target.value).toFixed(1); };
        tempSlider.onchange = saveState;
    }
    if (topPSlider) {
        topPSlider.oninput = (e) => { document.getElementById('top-p-value').textContent = parseFloat(e.target.value).toFixed(2); };
        topPSlider.onchange = saveState;
    }

    document.getElementById('font-size-slider').oninput = (e) => document.documentElement.style.setProperty('--base-font-size', `${e.target.value}px`);
    document.getElementById('font-size-slider').onchange = saveState;
    
    function applyTheme(theme) {
        if (theme === 'auto') {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
        } else {
            document.documentElement.setAttribute('data-theme', theme);
        }
    }

    const themeSelect = document.getElementById('theme-select');
    themeSelect.onchange = (e) => {
        state.settings.theme = e.target.value;
        applyTheme(e.target.value);
        saveState();
    };

    // Listen for system color scheme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (state.settings.theme === 'auto') applyTheme('auto');
    });
    
    const languageSelect = document.getElementById('language-select');
    if (languageSelect) {
        languageSelect.onchange = async (e) => {
            const val = e.target.value || 'auto';
            await browser.storage.local.set({ uiLocale: val });
            window.location.reload();
        };
    }
    
    document.getElementById('upload-file-btn').onclick = () => document.getElementById('file-input').click();
    document.getElementById('file-input').onchange = handleFileUpload;
    document.getElementById('screenshot-btn').onclick = takeScreenshot;
    document.getElementById('copy-text-btn').onclick = copyPageText;
    const searchChats = document.getElementById('search-chats');
    if (searchChats) searchChats.oninput = renderConversationList;

    const batchDel = document.getElementById('batch-delete-btn');
    const batchExp = document.getElementById('batch-export-btn');
    if (batchDel) batchDel.onclick = batchDeleteChats;
    if (batchExp) batchExp.onclick = batchExportChats;

    // --- Voice input ---
    const voiceBtn = document.getElementById('voice-input-btn');
    if (voiceBtn && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        let recognition = null;
        voiceBtn.onclick = () => {
            if (recognition) {
                recognition.stop();
                recognition = null;
                voiceBtn.textContent = '🎤';
                return;
            }
            recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = true;
            recognition.lang = UI_LOCALE === 'auto' ? navigator.language : UI_LOCALE.replace('_', '-');
            voiceBtn.textContent = '🔴';
            recognition.onresult = (e) => {
                const transcript = Array.from(e.results).map(r => r[0].transcript).join('');
                UI.input.value = transcript;
                autoResizeTextarea(UI.input);
            };
            recognition.onend = () => { recognition = null; voiceBtn.textContent = '🎤'; };
            recognition.onerror = () => { recognition = null; voiceBtn.textContent = '🎤'; };
            recognition.start();
        };
    } else if (voiceBtn) {
        voiceBtn.style.display = 'none';
    }

    // --- Collapsible sidebar ---
    let sidebarCollapsed = false;
    const collapseBtn = document.getElementById('collapse-sidebar-btn');
    if (collapseBtn) {
        collapseBtn.onclick = () => {
            const sidebar = document.querySelector('.sidebar');
            sidebarCollapsed = !sidebarCollapsed;
            sidebar.style.display = sidebarCollapsed ? 'none' : '';
            collapseBtn.textContent = sidebarCollapsed ? '▶' : '◀';
            collapseBtn.title = sidebarCollapsed ? 'Show sidebar' : 'Hide sidebar';
        };
    }

    // --- Prompt templates ---
    const templateSelect = document.getElementById('template-select');
    const saveTemplateBtn = document.getElementById('save-template-btn');
    const deleteTemplateBtn = document.getElementById('delete-template-btn');
    let promptTemplates = [];

    function loadTemplates() {
        browser.storage.local.get('promptTemplates').then(r => {
            promptTemplates = r.promptTemplates || [];
            templateSelect.innerHTML = '<option value="">— Load —</option>';
            promptTemplates.forEach((t, i) => {
                const opt = document.createElement('option');
                opt.value = String(i);
                opt.textContent = t.name || `Template ${i + 1}`;
                templateSelect.appendChild(opt);
            });
        });
    }
    loadTemplates();

    if (saveTemplateBtn) {
        saveTemplateBtn.onclick = () => {
            const name = window.prompt('Template name:');
            if (!name || !name.trim()) return;
            const systemPrompt = document.getElementById('system-prompt').value;
            const message = UI.input.value;
            promptTemplates.push({ name: name.trim(), systemPrompt, message });
            browser.storage.local.set({ promptTemplates });
            loadTemplates();
        };
    }
    if (templateSelect) {
        templateSelect.onchange = () => {
            const idx = parseInt(templateSelect.value);
            if (isNaN(idx) || idx < 0 || idx >= promptTemplates.length) return;
            const t = promptTemplates[idx];
            if (t.systemPrompt) document.getElementById('system-prompt').value = t.systemPrompt;
            if (t.message) {
                UI.input.value = t.message;
                autoResizeTextarea(UI.input);
            }
            showToast('Template loaded.');
            templateSelect.value = '';
        };
    }
    if (deleteTemplateBtn) {
        deleteTemplateBtn.onclick = () => {
            const idx = parseInt(templateSelect.value);
            if (isNaN(idx) || idx < 0 || idx >= promptTemplates.length) return;
            if (!confirm(`Delete template "${promptTemplates[idx].name}"?`)) return;
            promptTemplates.splice(idx, 1);
            browser.storage.local.set({ promptTemplates });
            loadTemplates();
        };
    }

    document.getElementById('pin-sidebar-btn').onclick = toggleSidebarPin;
    document.getElementById('generate-image-btn').onclick = generateImage;

    document.querySelectorAll('.copy-address-btn').forEach(btn => {
        btn.onclick = async () => {
            const input = btn.closest('.address-wrapper')?.querySelector('.donation-address');
            if (!input?.value) return;
            await copyTextToClipboard(input.value);
            showToast(tr('copied', 'Kopierat!'));
        };
    });
    
    UI.imgApiSelect.onchange = () => {
        state.settings.lastImgApi = UI.imgApiSelect.value;
        updateImageUI();
        saveState();
    };
    UI.imgModelSelect.onchange = () => {
        state.settings.lastImgModel[UI.imgApiSelect.value] = UI.imgModelSelect.value;
        updateImageUI();
        saveState();
    };
    if (document.getElementById('gemini-resolution-select')) {
        document.getElementById('gemini-resolution-select').onchange = (e) => {
            state.settings.geminiImageResolution = e.target.value;
            saveState();
        };
    }
    if (document.getElementById('gemini-google-search-toggle')) {
        document.getElementById('gemini-google-search-toggle').onchange = (e) => {
            state.settings.geminiGoogleSearch = e.target.checked;
            if (!e.target.checked) {
                state.settings.geminiImageSearch = false;
                const imageSearchToggle = document.getElementById('gemini-image-search-toggle');
                if (imageSearchToggle) imageSearchToggle.checked = false;
            }
            handleImageSpecificUI();
            saveState();
        };
    }
    if (document.getElementById('gemini-image-search-toggle')) {
        document.getElementById('gemini-image-search-toggle').onchange = (e) => {
            state.settings.geminiImageSearch = e.target.checked;
            saveState();
        };
    }
    
    UI.apiSelect.onchange = async () => {
        state.settings.lastApi = UI.apiSelect.value;
        await fetchModels(UI.apiSelect.value);
        await updateCompareUI();
        saveState();
        updateContextUI();
    };
    UI.modelSelect.onchange = () => {
        state.settings.lastModel[UI.apiSelect.value] = UI.modelSelect.value;
        saveState();
    };
    
    document.getElementById('system-prompt').oninput = () => {
        state.settings.systemPrompt = document.getElementById('system-prompt').value;
        if (state._systemPromptSaveTimer) clearTimeout(state._systemPromptSaveTimer);
        state._systemPromptSaveTimer = setTimeout(saveState, 250);
    };
    
    if (UI.apiSelect2) {
        UI.apiSelect2.onchange = async () => {
            const primaryApi = UI.apiSelect.value;
            const secondaryApi = UI.apiSelect2.value;
            state.settings.compareApi[primaryApi] = secondaryApi;
            await fetchModelsInto(secondaryApi, UI.modelSelect2, getSavedCompareModel(primaryApi, secondaryApi));
            saveState();
        };
    }
    if(UI.modelSelect2) {
        UI.modelSelect2.onchange = () => {
            const primaryApi = UI.apiSelect.value;
            const secondaryApi = state.settings.compareApi?.[primaryApi] || primaryApi;
            if (!state.settings.compareModel[primaryApi] || typeof state.settings.compareModel[primaryApi] === 'string') {
                state.settings.compareModel[primaryApi] = {};
            }
            state.settings.compareModel[primaryApi][secondaryApi] = UI.modelSelect2.value;
            saveState();
        };
    }
    
    UI.compareToggle.onchange = async () => {
        state.settings.compareEnabled[UI.apiSelect.value] = UI.compareToggle.checked;
        await updateCompareUI();
        saveState();
    };
    
    document.getElementById('context-window-input').oninput = (e) => {
        state.settings.contextWindow[UI.apiSelect.value] = e.target.value;
        saveState();
    };
    
    document.getElementById('ollama-think-checkbox').onchange = (e) => {
        state.settings.ollamaThink = e.target.checked;
        saveState();
    };
    
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.onclick = (e) => {
            const modal = e.target.closest('.modal');
            if (modal?.id === 'image-lightbox-modal') closeImageLightbox();
            else modal?.classList.add('hidden');
        };
    });

    if (UI.imageLightboxModal) {
        UI.imageLightboxModal.onclick = (e) => {
            if (e.target === UI.imageLightboxModal) closeImageLightbox();
        };
    }
    if (UI.lightboxCopyImageBtn) {
        UI.lightboxCopyImageBtn.textContent = copyImageLabel;
        UI.lightboxCopyImageBtn.onclick = () => copyCurrentLightboxImage();
    }
    if (UI.lightboxDownloadPngBtn) {
        UI.lightboxDownloadPngBtn.textContent = downloadPngLabel;
        UI.lightboxDownloadPngBtn.onclick = () => downloadCurrentLightboxImage('png');
    }
    if (UI.lightboxDownloadJpgBtn) {
        UI.lightboxDownloadJpgBtn.textContent = downloadJpgLabel;
        UI.lightboxDownloadJpgBtn.onclick = () => downloadCurrentLightboxImage('jpg');
    }
    if (UI.chat) {
        UI.chat.addEventListener('click', (e) => {
            const img = e.target.closest('.chat-image');
            if (img?.src) openImageLightbox(img.src);
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && UI.imageLightboxModal && !UI.imageLightboxModal.classList.contains('hidden')) {
            closeImageLightbox();
        }
    });
    
    renderApiKeysForm();
}

function autoResizeTextarea(el) {
    if (!el) return;
    el.style.height = '96px';
    const nextHeight = Math.min(Math.max(el.scrollHeight, 96), 220);
    el.style.height = `${nextHeight}px`;
}

async function copyTextToClipboard(text) {
    if (!text) return false;
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        return ok;
    }
}

function showToast(message, timeout = 2200) {
    if (!UI.toast || !message) return;
    UI.toast.textContent = message;
    UI.toast.classList.remove('hidden');
    clearTimeout(state._toastTimer);
    state._toastTimer = setTimeout(() => UI.toast.classList.add('hidden'), timeout);
}

function openImageLightbox(src) {
    if (!UI.imageLightboxModal || !UI.imageLightboxImg || !src) return;
    UI.imageLightboxImg.src = src;
    UI.imageLightboxModal.classList.remove('hidden');
}

function closeImageLightbox() {
    if (!UI.imageLightboxModal || !UI.imageLightboxImg) return;
    UI.imageLightboxModal.classList.add('hidden');
    UI.imageLightboxImg.src = '';
}

async function fetchImageBlob(src) {
    const response = await fetch(src);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.blob();
}

async function blobToDataUrl(blob) {
    return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

async function convertBlobToJpg(blob, quality = 0.92) {
    const src = await blobToDataUrl(blob);
    return await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth || img.width;
            canvas.height = img.naturalHeight || img.height;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
            canvas.toBlob((outBlob) => outBlob ? resolve(outBlob) : reject(new Error('jpg-conversion-failed')), 'image/jpeg', quality);
        };
        img.onerror = reject;
        img.src = src;
    });
}

async function downloadCurrentLightboxImage(format = 'png') {
    const src = UI.imageLightboxImg?.src;
    if (!src) return;
    try {
        let blob = await fetchImageBlob(src);
        let extension = 'png';
        if (format === 'jpg') {
            blob = await convertBlobToJpg(blob);
            extension = 'jpg';
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `image-${Date.now()}.${extension}`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        showToast(tr('imageDownloaded', 'Bild nedladdad.'));
    } catch (e) {
        console.error(e);
        showToast(tr('imageDownloadFailed', 'Kunde inte ladda ner bilden.'));
    }
}

async function copyCurrentLightboxImage() {
    const src = UI.imageLightboxImg?.src;
    if (!src) return;
    try {
        const blob = await fetchImageBlob(src);
        if (navigator.clipboard?.write && window.ClipboardItem) {
            await navigator.clipboard.write([new ClipboardItem({ [blob.type || 'image/png']: blob })]);
            showToast(tr('imageCopied', 'Bild kopierad.'));
        } else {
            throw new Error('clipboard-image-not-supported');
        }
    } catch (e) {
        console.error(e);
        showToast(tr('imageCopyFailed', 'Kunde inte kopiera bilden.'));
    }
}

function parseApiErrorText(rawText, fallbackStatus = '') {
    const text = String(rawText || '').trim();
    if (!text) return fallbackStatus || tr('unknownApiError', 'Okänt API-fel');
    try {
        const json = JSON.parse(text);
        const direct = json.error?.message || json.message || json.detail || json.error || json.type;
        if (typeof direct === 'string' && direct.trim()) return direct.trim();
        if (Array.isArray(json.error?.details) && json.error.details.length) {
            const detail = json.error.details[0];
            if (typeof detail === 'string') return detail;
            if (detail?.message) return detail.message;
        }
    } catch {}
    return text.length > 400 ? `${text.slice(0, 400)}…` : text;
}

function formatProviderError(providerName, modelName, status, rawText) {
    const message = parseApiErrorText(rawText, status ? `HTTP ${status}` : '');
    const title = [providerName, modelName].filter(Boolean).join(' · ');
    return `${tr('apiErrorPrefix', 'API-fel')}${title ? ` (${title})` : ''}: ${message}`;
}

function getActiveConversation() {
    return state.conversations.find(c => c.id === state.activeId) || null;
}

function getConversationText(content) {
    if (typeof content === 'string') return content;
    if (Array.isArray(content)) {
        return content
            .filter(part => part.type === 'text')
            .map(part => part.text || '')
            .join(' ');
    }
    return '';
}

function getConversationPreview(chat) {
    if (!chat?.messages?.length) return t('newChatTitle');
    const first = chat.messages[0]?.content;
    return getConversationText(first).trim() || 'Bild';
}

function getConversationTitle(chat) {
    return (chat?.title || '').trim() || getConversationPreview(chat);
}

function getConversationSortValue(chat) {
    const numericId = Number.parseInt(String(chat?.id || '0'), 10);
    return Number.isFinite(numericId) ? numericId : 0;
}

function getSafeExportName(name) {
    return String(name || 'chat')
        .toLowerCase()
        .replace(/[^a-z0-9åäö\-_ ]/gi, '')
        .trim()
        .replace(/\s+/g, '-');
}

function getImageCount(content) {
    return Array.isArray(content) ? content.filter(part => part.type === 'image').length : 0;
}

function getExportMessageBody(message, markdown = false) {
    const text = getConversationText(message?.content).trim();
    const imageCount = getImageCount(message?.content);
    const imageLines = Array.from({ length: imageCount }, (_, i) => markdown ? `![image-${i + 1}](image-${i + 1})` : `[Bild ${i + 1}]`).join('\n');
    return [text, imageLines].filter(Boolean).join('\n');
}

function serializeConversation(chat, format = 'json') {
    if (format === 'json') return null;
    const markdown = format === 'md';
    const title = getConversationTitle(chat);
    const lines = [];
    lines.push(markdown ? `# ${title}` : title);
    lines.push(markdown ? '' : '='.repeat(title.length));
    lines.push('');

    chat.messages.forEach((message, idx) => {
        const sender = message.role === 'user' ? tr('user', 'Du') : (message.model || tr('ai', 'AI'));
        const body = getExportMessageBody(message, markdown) || (markdown ? '_Tomt meddelande_' : '[Tomt meddelande]');
        if (markdown) {
            lines.push(`## ${sender}`);
            lines.push('');
            lines.push(body);
        } else {
            lines.push(`${sender}:`);
            lines.push(body);
        }
        if (idx < chat.messages.length - 1) lines.push('');
        lines.push('');
    });

    return lines.join('\n').trim();
}

function downloadTextFile(content, fileName, mime = 'text/plain') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

function askExportFormat(defaultValue = 'json') {
    const value = (window.prompt(tr('exportFormatPrompt', 'Välj exportformat: json, md eller txt'), defaultValue) || '').trim().toLowerCase();
    if (!value) return null;
    if (!['json', 'md', 'txt'].includes(value)) {
        showToast(tr('invalidExportFormat', 'Ogiltigt exportformat.'));
        return null;
    }
    return value;
}

function editConversationFromMessageIndex(index) {
    const chat = getActiveConversation();
    if (!chat || index < 0 || index >= chat.messages.length) return;
    const message = chat.messages[index];
    if (message.role !== 'user') return;
    const { text, files } = extractMessageDraftData(message);
    chat.messages = chat.messages.slice(0, index);
    clearStagedFiles();
    state.stagedFiles = files;
    renderStagedFiles();
    setComposerDraft(text || '');
    saveDraftForActiveConversation();
    loadConversation(chat.id);
    showToast(tr('editingPromptNotice', 'Tidigare prompt laddad för redigering.'));
}

function updateActiveChatToolbar() {
    const chat = getActiveConversation();
    if (UI.activeChatTitle) UI.activeChatTitle.textContent = chat ? getConversationTitle(chat) : t('newChatTitle');
    if (UI.favoriteChatBtn) {
        const isFavorite = !!chat?.favorite;
        UI.favoriteChatBtn.textContent = isFavorite ? '★' : '☆';
        UI.favoriteChatBtn.title = isFavorite
            ? tr('unfavoriteChatTitle', 'Ta bort favorit')
            : tr('favoriteChatTitle', 'Favoritmarkera chatt');
        UI.favoriteChatBtn.setAttribute('aria-label', UI.favoriteChatBtn.title);
    }
}

function applyChatSearch() {
    Array.from(UI.chat.querySelectorAll('.message-row')).forEach(row => {
        row.classList.remove('hidden-by-search');
        row.querySelector('.message-bubble')?.classList.remove('search-hit');
    });
}

function renameChat(id) {
    const chat = state.conversations.find(c => c.id === id);
    if (!chat) return;
    const current = chat.title || getConversationPreview(chat);
    const next = window.prompt(tr('renameChatPrompt', 'Ange nytt namn för chatten:'), current);
    if (next === null) return;
    if (next.trim()) chat.title = next.trim();
    else delete chat.title;
    updateActiveChatToolbar();
    renderConversationList();
    saveState();
    showToast(tr('chatRenamed', 'Chattnamn uppdaterat.'));
}

function toggleFavoriteChat(id) {
    const chat = state.conversations.find(c => c.id === id);
    if (!chat) return;
    chat.favorite = !chat.favorite;
    updateActiveChatToolbar();
    renderConversationList();
    saveState();
    showToast(chat.favorite ? tr('chatFavorited', 'Chatten sparades som favorit.') : tr('chatUnfavorited', 'Favorit togs bort.'));
}

function branchConversation(index) {
    const chat = getActiveConversation();
    if (!chat || index < 0 || index >= chat.messages.length) return;
    const newChat = {
        id: Date.now().toString(),
        title: (chat.title || '') + ' (branch)',
        favorite: false,
        pinned: false,
        messages: chat.messages.slice(0, index + 1)
    };
    state.conversations.push(newChat);
    state.activeId = newChat.id;
    renderConversationList();
    loadConversation(newChat.id);
    saveState();
    showToast('Conversation branched.');
}

function togglePinChat(id) {
    const chat = state.conversations.find(c => c.id === id);
    if (!chat) return;
    chat.pinned = !chat.pinned;
    renderConversationList();
    saveState();
}

async function retryLastPrompt() {
    const chat = getActiveConversation();
    if (!chat?.messages?.length) {
        showToast(tr('noPromptToRetry', 'Ingen tidigare prompt att försöka igen.'));
        return;
    }

    let lastUserIndex = -1;
    for (let i = chat.messages.length - 1; i >= 0; i--) {
        if (chat.messages[i]?.role === 'user') {
            lastUserIndex = i;
            break;
        }
    }

    if (lastUserIndex === -1) {
        showToast(tr('noPromptToRetry', 'Ingen tidigare prompt att försöka igen.'));
        return;
    }

    const lastUserMessage = chat.messages[lastUserIndex];
    const { text, files } = extractMessageDraftData(lastUserMessage);
    chat.messages = chat.messages.slice(0, lastUserIndex);
    clearStagedFiles();
    state.stagedFiles = files;
    renderStagedFiles();
    setComposerDraft(text || '');
    saveDraftForActiveConversation();
    loadConversation(chat.id);

    if (!text && files.length === 0) {
        showToast(tr('noPromptToRetry', 'Ingen tidigare prompt att försöka igen.'));
        return;
    }

    showToast(tr('retryingLastPrompt', 'Försöker igen med senaste prompten...'));
    await sendMessage();
}

function scheduleDraftSave() {
    clearTimeout(state._draftSaveTimer);
    state._draftSaveTimer = setTimeout(saveDraftForActiveConversation, 180);
}

function saveDraftForActiveConversation() {
    if (!state.activeId) return;
    const value = UI.input.value || '';
    if (!state.settings.drafts) state.settings.drafts = {};
    if (value.trim()) state.settings.drafts[state.activeId] = value;
    else delete state.settings.drafts[state.activeId];
    saveState();
}

function setComposerDraft(value = '') {
    UI.input.value = value;
    autoResizeTextarea(UI.input);
}

function clearStagedFiles() {
    state.stagedFiles = [];
    if (UI.filePreviews) UI.filePreviews.innerHTML = '';
}

function createFilePreviewElement(file, onRemove) {
    const div = document.createElement('div');
    div.className = 'file-preview-item';

    if (file.type?.startsWith('image') && file.content) {
        const thumb = document.createElement('img');
        thumb.className = 'file-preview-thumbnail';
        thumb.src = file.content;
        thumb.alt = file.name;
        div.appendChild(thumb);
    }

    const infoSpan = document.createElement('span');
    infoSpan.className = 'file-preview-info';
    infoSpan.textContent = file.name;

    div.appendChild(infoSpan);

    if (typeof onRemove === 'function') {
        const btn = document.createElement('button');
        btn.className = 'remove-file-btn';
        btn.textContent = '×';
        btn.onclick = onRemove;
        div.appendChild(btn);
    }

    return div;
}

function renderStagedFiles() {
    if (!UI.filePreviews) return;
    UI.filePreviews.innerHTML = '';
    state.stagedFiles.forEach(file => {
        const preview = createFilePreviewElement(file, () => {
            state.stagedFiles = state.stagedFiles.filter(f => f !== file);
            renderStagedFiles();
        });
        UI.filePreviews.appendChild(preview);
    });
}

function extractMessageDraftData(message) {
    if (!message) return { text: '', files: [] };
    if (typeof message.content === 'string') return { text: message.content, files: [] };
    if (!Array.isArray(message.content)) return { text: '', files: [] };

    const text = message.content
        .filter(part => part.type === 'text')
        .map(part => part.text || '')
        .join('\n\n');

    const files = message.content
        .filter(part => part.type === 'image' && part.data)
        .map((part, index) => ({
            name: `retry-image-${index + 1}.${(part.mime || 'image/png').split('/')[1] || 'png'}`,
            type: part.mime || 'image/png',
            content: part.data.startsWith('data:') ? part.data : `data:${part.mime || 'image/png'};base64,${part.data}`
        }));

    return { text, files };
}

function makeImportedConversationId(baseId) {
    let nextId = String(baseId || Date.now());
    const taken = new Set(state.conversations.map(c => String(c.id)));
    while (taken.has(nextId)) nextId = `${nextId}-${Math.random().toString(36).slice(2, 6)}`;
    return nextId;
}

function normalizeImportedConversation(chat) {
    if (!chat || !Array.isArray(chat.messages)) return null;
    return {
        oldId: String(chat.id || ''),
        id: makeImportedConversationId(chat.id),
        title: typeof chat.title === 'string' ? chat.title.trim() : '',
        favorite: !!chat.favorite,
        messages: chat.messages.filter(m => m && typeof m === 'object' && m.role)
    };
}

function downloadJsonFile(payload, fileName) {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

async function exportChats() {
    const format = askExportFormat('json');
    if (!format) return;

    if (format === 'json') {
        const payload = {
            exportedAt: new Date().toISOString(),
            source: 'Multi-AI Chat Assistant',
            version: '3.5',
            conversations: state.conversations,
            drafts: state.settings.drafts || {}
        };
        downloadJsonFile(payload, `multi-ai-chat-export-${new Date().toISOString().slice(0, 10)}.json`);
    } else {
        const markdown = format === 'md';
        const separator = markdown ? '\n\n---\n\n' : '\n\n' + '='.repeat(40) + '\n\n';
        const content = state.conversations.map(chat => serializeConversation(chat, format)).join(separator);
        downloadTextFile(content, `multi-ai-chat-export.${format}`, markdown ? 'text/markdown' : 'text/plain');
    }
    showToast(tr('chatsExported', 'Chattar exporterade.'));
}

function exportToPdf() {
    const chat = getActiveConversation();
    if (!chat) return;
    let html = '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>' + (chat.title || 'Chat') + '</title>';
    html += '<style>body{font-family:system-ui,sans-serif;max-width:800px;margin:40px auto;padding:20px;color:#222}';
    html += '.user{background:#e8f0fe;padding:12px 16px;border-radius:12px;margin:8px 0;margin-left:40px}';
    html += '.ai{background:#f3f3f3;padding:12px 16px;border-radius:12px;margin:8px 0;margin-right:40px}';
    html += 'pre{background:#eee;padding:10px;border-radius:8px;overflow-x:auto}';
    html += 'img{max-width:100%;border-radius:8px}';
    html += 'h1{font-size:1.3em}</style></head><body>';
    html += '<h1>' + (chat.title || 'Conversation') + '</h1>';
    chat.messages.forEach(m => {
        const role = m.role === 'user' ? 'You' : 'AI';
        let content = typeof m.content === 'string' ? m.content : m.content?.find(c => c.type === 'text')?.text || '';
        const imgs = typeof m.content === 'object' ? m.content?.filter(c => c.type === 'image').map(c => c.data) || [] : [];
        html += '<div class="' + (m.role === 'user' ? 'user' : 'ai') + '"><strong>' + role + ':</strong><br>';
        html += '<p>' + content.replace(/\n/g, '<br>') + '</p>';
        imgs.forEach(src => { html += '<img src="' + src + '">'; });
        html += '</div>';
    });
    html += '</body></html>';
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function updateTokenCount() {
    const span = document.getElementById('token-count');
    if (!span) return;
    const chat = getActiveConversation();
    if (!chat?.messages?.length) { span.textContent = ''; return; }
    let totalChars = 0;
    chat.messages.forEach(m => {
        const text = typeof m.content === 'string' ? m.content : m.content?.find(c => c.type === 'text')?.text || '';
        totalChars += text.length;
    });
    const estimatedTokens = Math.round(totalChars / 4);
    span.textContent = '~' + estimatedTokens.toLocaleString() + ' tokens';
}

function exportCurrentChat() {
    const chat = getActiveConversation();
    if (!chat) return;
    const format = askExportFormat('json');
    if (!format) return;
    const safeName = getSafeExportName(getConversationTitle(chat));

    if (format === 'json') {
        const payload = {
            exportedAt: new Date().toISOString(),
            source: 'Multi-AI Chat Assistant',
            version: '3.5',
            conversations: [chat],
            drafts: state.settings.drafts?.[chat.id] ? { [chat.id]: state.settings.drafts[chat.id] } : {}
        };
        downloadJsonFile(payload, `multi-ai-chat-${safeName || 'chat'}.json`);
    } else {
        const content = serializeConversation(chat, format);
        downloadTextFile(content, `multi-ai-chat-${safeName || 'chat'}.${format}`, format === 'md' ? 'text/markdown' : 'text/plain');
    }
    showToast(tr('currentChatExported', 'Aktuell chatt exporterad.'));
}

async function importChats(event) {
    const file = event.target?.files?.[0];
    if (!file) return;
    try {
        const raw = await file.text();
        const parsed = JSON.parse(raw);
        const importedConversations = Array.isArray(parsed)
            ? parsed
            : Array.isArray(parsed.conversations)
                ? parsed.conversations
                : null;
        if (!importedConversations) throw new Error('invalid-format');

        const normalized = importedConversations
            .map(normalizeImportedConversation)
            .filter(Boolean);

        if (!normalized.length) throw new Error('no-conversations');

        state.conversations.push(...normalized);

        if (parsed?.drafts && typeof parsed.drafts === 'object') {
            if (!state.settings.drafts) state.settings.drafts = {};
            normalized.forEach(chat => {
                const importedDraft = parsed.drafts[chat.oldId] ?? parsed.drafts[chat.id];
                if (typeof importedDraft === 'string' && importedDraft.trim()) {
                    state.settings.drafts[chat.id] = importedDraft;
                }
            });
        }

        normalized.forEach(chat => delete chat.oldId);

        state.activeId = normalized[normalized.length - 1].id;
        saveState();
        loadConversation(state.activeId);
        showToast(tr('chatsImported', `Importerade ${normalized.length} chatt(er).`, [String(normalized.length)]));
    } catch (err) {
        console.error(err);
        showToast(tr('invalidImportFile', 'Ogiltig importfil.'));
    } finally {
        if (event.target) event.target.value = '';
    }
}

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}

function updateMsg(div, text) {
    const contentEl = div.querySelector('.content');
    if (!contentEl) return;
    div.dataset.rawText = String(text || '');
    div.dataset.searchText = `${div.dataset.title || ''} ${String(text || '').toLowerCase()}`.trim();
    if (text.trim().startsWith('<img') && (text.includes('src=') || text.includes('data:image'))) {
        contentEl.innerHTML = text;
        applyChatSearch();
        UI.chat.scrollTop = UI.chat.scrollHeight;
        return;
    }
    let html = text;
    html = html
        .replace(/\[THINKING_START\]/g, '<details class="thinking-accordion" open><summary>🧠 Resonemang</summary><div class="thinking-content">')
        .replace(/\[THINKING_END\]/g, '</div></details>')
        .replace(/<think>/g, '<details class="thinking-accordion" open><summary>🧠 Resonemang</summary><div class="thinking-content">')
        .replace(/<\/think>/g, '</div></details>');
    const codeBlocks = [];
    if (html.includes('```')) {
        html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
            const idx = codeBlocks.push({ lang: (lang || 'plaintext').toLowerCase(), code: code.trim() }) - 1;
            return `@@CODEBLOCK_${idx}@@`;
        });
    }
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
    html = html.replace(/@@CODEBLOCK_(\d+)@@/g, (match, idx) => {
        const b = codeBlocks[Number(idx)];
        return `<pre><code class="language-${b.lang}">${escapeHtml(b.code)}</code></pre>`;
    });
    contentEl.innerHTML = html;
    if (window.hljs) { contentEl.querySelectorAll('pre code').forEach(block => { hljs.highlightElement(block); }); }
    applyChatSearch();
    UI.chat.scrollTop = UI.chat.scrollHeight;
}

function appendMessage(role, text, images = [], title = '', meta = {}) {
    const isUser = role === 'user';

    const row = document.createElement('div');
    row.className = `message-row ${isUser ? 'user' : 'ai'}`;
    row.dataset.title = String(title || '').toLowerCase();
    row.dataset.rawText = String(text || '');
    row.dataset.searchText = `${row.dataset.title} ${String(text || '').toLowerCase()}`.trim();
    if (meta.messageIndex != null) row.dataset.messageIndex = String(meta.messageIndex);

    const avatar = document.createElement('div');
    avatar.className = `message-avatar ${isUser ? 'user' : 'ai'}`;
avatar.textContent = isUser ? '👤' : '🤖';


    const bubbleWrap = document.createElement('div');
    bubbleWrap.className = 'message-bubble-wrap';

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';

    if (title) {
        const titleDiv = document.createElement('div');
        titleDiv.className = 'msg-title';
        titleDiv.textContent = title;
        bubble.appendChild(titleDiv);
    }

    const contentDiv = document.createElement('div');
    contentDiv.className = 'content';
    bubble.appendChild(contentDiv);

    if (images && images.length > 0) {
        const imgContainer = document.createElement('div');
        imgContainer.className = 'image-container';
        images.forEach(src => {
            const img = document.createElement('img');
            img.src = src;
            img.className = 'chat-image';
            imgContainer.appendChild(img);
        });
        bubble.appendChild(imgContainer);
    }

    const actions = document.createElement('div');
    actions.className = 'message-actions';

    const copyBtn = document.createElement('button');
    copyBtn.className = 'message-action-btn';
    copyBtn.textContent = tr('copyMessageBtn', 'Kopiera');
    copyBtn.onclick = async () => {
        const textToCopy = row.dataset.rawText || '';
        if (textToCopy) {
            await copyTextToClipboard(textToCopy);
            showToast(tr('copied', 'Kopierat!'));
        }
    };
    actions.appendChild(copyBtn);

    if (isUser && meta.messageIndex != null) {
        const editBtn = document.createElement('button');
        editBtn.className = 'message-action-btn';
        editBtn.textContent = tr('editPromptBtn', 'Redigera');
        editBtn.onclick = () => editConversationFromMessageIndex(Number(meta.messageIndex));
        actions.appendChild(editBtn);
    }

    if (!isUser && meta.messageIndex != null) {
        const branchBtn = document.createElement('button');
        branchBtn.className = 'message-action-btn';
        branchBtn.textContent = '↳ Branch';
        branchBtn.onclick = () => branchConversation(Number(meta.messageIndex));
        actions.appendChild(branchBtn);
    }

    bubble.appendChild(actions);

    bubbleWrap.appendChild(bubble);

    if (!isUser) {
        const ttsBtn = document.createElement('button');
        ttsBtn.className = 'tts-btn';
        ttsBtn.textContent = '🔊';
        ttsBtn.onclick = () => toggleTTS(text, ttsBtn);
        bubbleWrap.appendChild(ttsBtn);
    }

    row.appendChild(avatar);
    row.appendChild(bubbleWrap);

    UI.chat.appendChild(row);
    UI.chat.scrollTop = UI.chat.scrollHeight;
    return row;
}

// NYTT: Förbättrat testConnection med headers och bättre felhantering för att undvika falska felmeddelanden
async function testConnection(api, value) {
    if (!value) return false;
    const config = API_CONFIG[api];
    let url = config.endpoint;
    let headers = { 'Content-Type': 'application/json' };
    try {
        if (api === 'ollama') { 
            url = `${value}/api/tags`; 
        } 
        else if (api === 'ollama_cloud') { 
            url = `${config.endpoint}/tags`; 
            headers['Authorization'] = `Bearer ${value}`;
        }
        else if (api === 'stableDiffusion') { 
            url = `${value}/sdapi/v1/options`; 
        } 
        else if (api === 'gemini') { 
            url = `${url}/models?key=${value}`; 
            headers = {}; 
        } 
        else if (api === 'anthropic') {
            url = `${url}/models`;
            headers = { 
                'x-api-key': value, 
                'anthropic-version': '2023-06-01', 
                'anthropic-dangerous-direct-browser-access': 'true' 
            };
        } 
        // MARK: - NEW: Zo test
        else if (api === 'zo') {
            url = `${url}/models/available`;
            headers['Authorization'] = `Bearer ${value}`;
        }
        // MARK: - NEW: Kilo AI test
        else if (api === 'kiloai') {
            url = `${url}/models`;
            headers['Authorization'] = `Bearer ${value}`;
        }
        else {
            url = url.endsWith('/v1') ? `${url}/models` : `${url}/v1/models`; 
            if (config.endpoint && config.endpoint.includes('cohere')) url = 'https://api.cohere.com/v1/models';
            headers['Authorization'] = `Bearer ${value}`;
        }
        const res = await fetch(url, { method: 'GET', headers });
        return res.ok;
    } catch (e) { return false; }
}

async function updateApiLists() {
    UI.apiSelect.innerHTML = '';
    if (UI.apiSelect2) UI.apiSelect2.innerHTML = '';
    UI.imgApiSelect.innerHTML = '';
    const sortedKeys = Object.keys(API_CONFIG).sort((a, b) => API_CONFIG[a].name.localeCompare(API_CONFIG[b].name));
    sortedKeys.forEach(key => {
        const config = API_CONFIG[key];
        const hasKey = key === 'ollama' || key === 'stableDiffusion' || key === 'novita' || state.apiKeys[config.apiKeyKey];
        if (key !== 'stableDiffusion' && (hasKey || key === 'novita')) {
            UI.apiSelect.add(new Option(config.name, key));
            if (UI.apiSelect2) UI.apiSelect2.add(new Option(config.name, key));
        }
        if (config.img && (hasKey || key === 'novita')) { UI.imgApiSelect.add(new Option(config.name, key)); }
    });
    if (state.settings.lastApi && Array.from(UI.apiSelect.options).some(o => o.value === state.settings.lastApi)) { UI.apiSelect.value = state.settings.lastApi; }
    await fetchModels(UI.apiSelect.value);
    updateContextUI();
    await updateCompareUI();
    if (state.settings.lastImgApi && Array.from(UI.imgApiSelect.options).some(o => o.value === state.settings.lastImgApi)) { UI.imgApiSelect.value = state.settings.lastImgApi; }
    updateImageUI();
}

function getSavedCompareModel(primaryApi, secondaryApi) {
    const entry = state.settings.compareModel?.[primaryApi];
    if (!entry) return null;
    if (typeof entry === 'string') return entry;
    return entry?.[secondaryApi] || null;
}

async function fetchModels(api) {
    if (!api) return;
    const last = state.settings.lastModel?.[api];
    await fetchModelsInto(api, UI.modelSelect, last);
    state.settings.lastModel[api] = UI.modelSelect.value;
    saveState();
}

async function fetchModelsInto(api, selectEl, preferredValue) {
    if (!api || !selectEl) return;
    selectEl.textContent = '';
    const loadingOpt = document.createElement('option');
    loadingOpt.textContent = t('loadingModels');
    selectEl.appendChild(loadingOpt);
    UI.sendBtn.disabled = true;
    const config = API_CONFIG[api];
    let models = config.fallback;
    try {
        if (!['stableDiffusion', 'zhipu'].includes(api)) {
            let url = config.endpoint;
            let headers = {};
            const key = state.apiKeys[config.apiKeyKey];
            if (api === 'ollama') { url = `${state.settings.ollamaUrl}/api/tags`; } 
            else if (api === 'ollama_cloud') { 
                url = `${config.endpoint}/tags`; 
                headers.Authorization = `Bearer ${key}`;
            }
            else if (api === 'Cohere') { url = 'https://api.cohere.com/v1/models'; headers.Authorization = `Bearer ${key}`; } 
            else if (api === 'gemini') { url = `${url}/models?key=${key}`; } 
            else if (api === 'anthropic') {
                url = `${url}/models`;
                headers = { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' };
            } 
            // MARK: - NEW: Zo model/persona fetch
            else if (api === 'zo') {
                const mRes = await fetch(`${config.endpoint}/models/available`, { headers: { 'Authorization': `Bearer ${key}` } });
                const pRes = await fetch(`${config.endpoint}/personas/available`, { headers: { 'Authorization': `Bearer ${key}` } });
                const mData = await mRes.json();
                const pData = await pRes.json();
                let combined = [];
                if (mData.models) mData.models.forEach(m => combined.push(`model|${m.model_name}`));
                if (pData.personas) pData.personas.forEach(p => combined.push(`persona|${p.id}`));
                if (combined.length > 0) models = combined;
            }
            // MARK: - NEW: Kilo AI model fetch
            else if (api === 'kiloai') {
                url = `${config.endpoint}/models`;
                headers.Authorization = `Bearer ${key}`;
            }
            else {
                url = `${url.replace(/\/v1$/, '')}/models`;
                if (config.type === 'standard' || config.type === 'openai_responses') {
                    if (api === 'openrouter') { url = 'https://openrouter.ai/api/v1/models'; headers['HTTP-Referer'] = 'https://github.com/Multi-AI-Chat'; }
                    if (!url.includes('/v1/') && !url.includes('openrouter')) url = url.replace('/models', '/v1/models');
                    headers.Authorization = `Bearer ${key}`;
                }
            }
            
            // Only fetch if not already done for Zo
            if (api !== 'zo') {
                const res = await fetch(url, { headers });
                if (res.ok) {
                    const data = await res.json();
                    let fetchedList = [];
                    if (api === 'ollama' || api === 'ollama_cloud') { fetchedList = data.models.map(m => m.name); } 
                    else if (api === 'gemini') { fetchedList = data.models.filter(m => m.supportedGenerationMethods.includes('generateContent')).map(m => m.name.replace('models/', '')); } 
                    else if (api === 'anthropic') { if (data.data) fetchedList = data.data.map(m => m.id); } 
                    else if (data.models) { fetchedList = data.models.map(m => m.name); } 
                    else if (Array.isArray(data)) { fetchedList = data.map(m => m.id); } 
                    else if (data.data) { fetchedList = data.data.map(m => m.id); }
                    if (fetchedList.length > 0) models = fetchedList;
                }
            }
        }
    } catch (e) { console.warn('Fetch models failed for ' + api + ', using fallback', e); }
    selectEl.textContent = '';
    if (!models || models.length === 0) {
        const noModelsOpt = document.createElement('option');
        noModelsOpt.textContent = t('noModelsFound');
        selectEl.appendChild(noModelsOpt);
    } else {
        models.sort();
        models.forEach(m => selectEl.add(new Option(m, m)));
        if (preferredValue && models.includes(preferredValue)) { selectEl.value = preferredValue; }
    }
    UI.sendBtn.disabled = false;
}

async function updateCompareUI() {
    const api = UI.apiSelect.value;
    if (!api) return;
    const enabled = !!state.settings.compareEnabled?.[api];
    UI.compareToggle.checked = enabled;
    UI.compareModelGroup.classList.toggle('hidden', !enabled);
    if (!enabled) return;
    if (UI.apiSelect2) {
        const available = Array.from(UI.apiSelect.options).map(o => o.value);
        let secondaryApi = state.settings.compareApi?.[api];
        if (!secondaryApi || !available.includes(secondaryApi)) {
            secondaryApi = available.find(v => v && v !== api) || api;
            state.settings.compareApi[api] = secondaryApi;
        }
        UI.apiSelect2.value = secondaryApi;
        const preferred = getSavedCompareModel(api, secondaryApi) || state.settings.lastModel?.[secondaryApi] || null;
        await fetchModelsInto(secondaryApi, UI.modelSelect2, preferred);
        if (!state.settings.compareModel[api] || typeof state.settings.compareModel[api] === 'string') { state.settings.compareModel[api] = {}; }
        if (!state.settings.compareModel[api][secondaryApi]) { state.settings.compareModel[api][secondaryApi] = UI.modelSelect2.value; }
    }
}

async function sendMessage() {
    stopSpeech();
    const text = UI.input.value.trim();
    if (!text && state.stagedFiles.length === 0) return;
    let formattedContent = text;
    let apiContent = text;
    const imageFiles = state.stagedFiles.filter(f => f.type.startsWith('image'));
    const textFiles = state.stagedFiles.filter(f => !f.type.startsWith('image'));
    if (textFiles.length > 0) {
        const fileText = textFiles.map(f => `\n\n--- Content from ${f.name} ---\n\`\`\`\n${f.content}\n\`\`\``).join('');
        apiContent += fileText;
        formattedContent += fileText;
    }
    const api = UI.apiSelect.value;
    const config = API_CONFIG[api];
    let msgPayload;
    if (imageFiles.length > 0) {
        if (config.img || ['openai', 'anthropic', 'gemini', 'ollama', 'ollama_cloud'].includes(api)) {
            if (['openai', 'gemini', 'anthropic', 'ollama', 'ollama_cloud', 'siliconflow', 'siliconflow_cn'].includes(api)) {
                 msgPayload = [];
                 if(apiContent) msgPayload.push({ type: 'text', text: apiContent });
                 imageFiles.forEach(f => { msgPayload.push({ type: 'image', data: f.content, mime: f.type }); });
            } else { msgPayload = apiContent; }
        } else { appendMessage('ai', "Warning: Selected model does not support images."); msgPayload = apiContent; }
    } else { msgPayload = apiContent; }
    const conversation = state.conversations.find(c => c.id === state.activeId);
    conversation.messages.push({ role: 'user', content: msgPayload });
    if (!state.settings.drafts) state.settings.drafts = {};
    delete state.settings.drafts[state.activeId];
    
    saveState(); 

    const userDiv = appendMessage('user', '', imageFiles.map(f => f.content), '', { messageIndex: conversation.messages.length - 1 });
    updateMsg(userDiv, formattedContent);
    UI.input.value = '';
    autoResizeTextarea(UI.input);
    clearStagedFiles();
    const primaryModel = UI.modelSelect.value;
    const compareEnabled = !!state.settings.compareEnabled?.[api];
    const secondaryApi = compareEnabled ? (state.settings.compareApi?.[api] || api) : null;
    const secondaryModel = (compareEnabled && secondaryApi) ? (state.settings.compareModel?.[api]?.[secondaryApi] || UI.modelSelect2.value) : null;
    UI.loading.classList.remove('hidden');
    const runCompletion = async (providerKey, modelName) => {
        const provider = API_CONFIG[providerKey];
        const strategy = PROVIDER_STRATEGIES[provider.type];
        const responseDiv = appendMessage('ai', '', [], `${provider.name}: ${modelName}`);
        let fullResponse = '';
        const params = { model: modelName, messages: conversation.messages, systemPrompt: state.settings.systemPrompt, contextWindow: state.settings.contextWindow[providerKey] };
        const body = strategy.normalizeBody(params);
        let url = provider.endpoint;
        const headers = { 'Content-Type': 'application/json' };
        const key = state.apiKeys[provider.apiKeyKey];
        if (strategy.headers) Object.assign(headers, strategy.headers(key));
        
        if (providerKey === 'ollama') url = `${state.settings.ollamaUrl}${strategy.endpointSuffix}`;
        // MARK: - FIXED: Kilo AI completion URL construction
        else if (providerKey === 'kiloai') {
            url = `${provider.endpoint}${strategy.endpointSuffix}`;
        }
        else if (providerKey === 'ollama_cloud') url = `${provider.endpoint}${strategy.endpointSuffix}`;
        else if (providerKey === 'gemini') url = strategy.getUrl(provider, modelName, key);
        else url += strategy.endpointSuffix;

        const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
        if (!response.ok) {
            const rawText = await response.text();
            throw new Error(formatProviderError(provider.name, modelName, response.status, rawText));
        }

        // MARK: - Handle non-streaming (Zo)
        if (body.stream === false) {
            const data = await response.json();
            fullResponse = strategy.parseStream(JSON.stringify(data));
            updateMsg(responseDiv, fullResponse);
        } else {
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';
            const thinkState = { thinking: false, hasSeenThinkTag: false, onChunk: (txt) => { fullResponse += txt; updateMsg(responseDiv, fullResponse); } };
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop();
                for (const line of lines) {
                    if (!line.trim()) continue;
                    const txt = strategy.parseStream(line, thinkState);
                    if (txt) { fullResponse += txt; updateMsg(responseDiv, fullResponse); }
                }
            }
        }
        conversation.messages.push({ role: 'assistant', content: fullResponse, model: modelName, api: providerKey });
        return fullResponse;
    };
    try {
        if (compareEnabled && secondaryApi && secondaryModel) { await Promise.all([runCompletion(api, primaryModel), runCompletion(secondaryApi, secondaryModel)]); } 
        else { await runCompletion(api, primaryModel); }
        saveState();
    } catch (err) { appendMessage('ai', err.message || tr('unknownApiError', 'Okänt API-fel')); } finally { UI.loading.classList.add('hidden'); }
}


async function pollNovita(taskId, key) {
    const url = `https://api.novita.ai/v3/async/task-result?task_id=${taskId}`;
    const headers = { 'Authorization': `Bearer ${key}`, 'Accept': 'application/json' };
    for (let i = 0; i < 60; i++) {
        const res = await fetch(url, { headers });
        if (res.ok) {
            const data = await res.json();
            if (data.task?.status === 'TASK_STATUS_SUCCEED') return data;
            if (data.task?.status === 'TASK_STATUS_FAILED') throw new Error(data.task.reason || 'Task failed');
        }
        await new Promise(r => setTimeout(r, 2000));
    }
    throw new Error('Task timed out');
}

// NYTT: Fixat bildgenererings-logiken för SiliconFlow, Together och standard API:er
// --- MODIFIERAD: Uppdaterad för Nano Banana och Imagen 4 enligt manual ---
async function pollNovita(taskId, key) {
    const url = `https://api.novita.ai/v3/async/task-result?task_id=${taskId}`;
    const headers = { 'Authorization': `Bearer ${key}`, 'Accept': 'application/json' };
    for (let i = 0; i < 60; i++) {
        const res = await fetch(url, { headers });
        if (res.ok) {
            const data = await res.json();
            if (data.task?.status === 'TASK_STATUS_SUCCEED') return data;
            if (data.task?.status === 'TASK_STATUS_FAILED') throw new Error(data.task.reason || 'Task failed');
        }
        await new Promise(r => setTimeout(r, 2000));
    }
    throw new Error('Task timed out');
}

function setSelectOptions(selectEl, options, preferredValue = null) {
    if (!selectEl) return;
    const currentValue = preferredValue ?? selectEl.value;
    selectEl.innerHTML = '';
    options.forEach(opt => selectEl.add(new Option(opt.label, opt.value)));
    if (currentValue && options.some(opt => opt.value === currentValue)) {
        selectEl.value = currentValue;
    }
}

function getGeminiImageModelKind(model) {
    const value = String(model || '');
    if (value === 'gemini-3.1-flash-image-preview') return 'flash31';
    if (value === 'gemini-3-pro-image-preview') return 'pro3';
    if (value === 'gemini-2.5-flash-image') return 'flash25';
    return null;
}

function getGeminiImageResolution() {
    const select = document.getElementById('gemini-resolution-select');
    return select?.value || '1K';
}

function getGeminiImageConfig(model) {
    const kind = getGeminiImageModelKind(model);
    if (!kind) return null;
    const imageConfig = { aspectRatio: document.getElementById('image-size-select')?.value || '1:1' };
    imageConfig.imageSize = getGeminiImageResolution();
    return imageConfig;
}

function normalizeGeminiStoredPart(part) {
    if (!part || typeof part !== 'object') return null;
    const thoughtSignature = part.thoughtSignature || part.thought_signature;
    if (typeof part.text === 'string') {
        return thoughtSignature ? { text: part.text, thoughtSignature } : { text: part.text };
    }
    const inline = part.inlineData || part.inline_data;
    if (inline?.data) {
        const normalized = {
            inlineData: {
                mimeType: inline.mimeType || inline.mime_type || 'image/png',
                data: inline.data
            }
        };
        if (thoughtSignature) normalized.thoughtSignature = thoughtSignature;
        return normalized;
    }
    return null;
}

function convertMessageToGeminiContent(message) {
    if (!message) return null;
    const role = (message.role === 'assistant' || message.role === 'ai') ? 'model' : 'user';
    let parts = [];

    if (role === 'model' && Array.isArray(message.geminiParts) && message.geminiParts.length > 0) {
        parts = message.geminiParts.map(normalizeGeminiStoredPart).filter(Boolean);
    } else if (Array.isArray(message.content)) {
        parts = message.content.map(part => {
            if (part.type === 'text') return { text: part.text || '' };
            if (part.type === 'image' && part.data) {
                return {
                    inlineData: {
                        mimeType: part.mime || 'image/png',
                        data: String(part.data).startsWith('data:') ? String(part.data).split(',')[1] : part.data
                    }
                };
            }
            return null;
        }).filter(Boolean);
    } else if (typeof message.content === 'string' && message.content.trim()) {
        parts = [{ text: message.content }];
    }

    if (!parts.length) return null;
    return { role, parts };
}

function buildGeminiImageConversationContents(messages) {
    return (messages || []).map(convertMessageToGeminiContent).filter(Boolean);
}

function buildGeminiImageTools(model) {
    if (!state.settings.geminiGoogleSearch) return undefined;
    const kind = getGeminiImageModelKind(model);
    if (kind === 'flash31' && state.settings.geminiImageSearch) {
        return [{ googleSearch: { searchTypes: { webSearch: {}, imageSearch: {} } } }];
    }
    return [{ googleSearch: {} }];
}

function getXaiAspectRatioFromSize(size) {
    if (String(size).includes(':')) return size;
    const map = {
        '1024x1024': '1:1',
        '1152x896': '4:3',
        '896x1152': '3:4',
        '1344x768': '16:9',
        '768x1344': '9:16',
        '1536x640': '20:9',
        '640x1536': '9:20',
        '1792x1024': '16:9',
        '1024x1792': '9:16',
        '512x512': '1:1',
        '768x512': '3:2',
        '512x768': '2:3'
    };
    return map[size] || 'auto';
}

function getXaiResolutionFromSize(size) {
    if (document.getElementById('xai-resolution-select')?.value) {
        return document.getElementById('xai-resolution-select').value;
    }
    const [width, height] = String(size || '1024x1024').split('x').map(Number);
    return Math.max(width || 0, height || 0) > 1024 ? '2k' : '1k';
}

async function generateImage() {
    const prompt = document.getElementById('image-prompt').value.trim();
    if (!prompt) return alert(t('imagePromptMissing'));
    const api = UI.imgApiSelect.value;
    const model = UI.imgModelSelect.value;
    const config = API_CONFIG[api];
    const key = state.apiKeys[config.apiKeyKey];
    if (api !== 'stableDiffusion' && !key) return alert(t('apiKeyMissingImage'));
    UI.loading.classList.remove('hidden');

    const stagedImageFiles = state.stagedFiles.filter(f => f.type?.startsWith('image'));
    appendMessage('user', `${t('imagePromptLabel')}: ${prompt} (${config.name})`, stagedImageFiles.map(f => f.content));
    document.getElementById('image-prompt').value = '';
    
    const conversation = state.conversations.find(c => c.id === state.activeId);
    if (conversation) {
        const userImagePrompt = `${t('imagePromptLabel')}: ${prompt} (${config.name})`;
        conversation.messages.push({
            role: 'user',
            content: stagedImageFiles.length > 0
                ? [{ type: 'text', text: userImagePrompt }, ...stagedImageFiles.map(file => ({ type: 'image', data: file.content, mime: file.type || 'image/png' }))]
                : userImagePrompt
        });
        saveState();
    }

    clearStagedFiles();

    try {
        let url, headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` }, body = {};
        const size = document.getElementById('image-size-select').value;
        const count = parseInt(document.getElementById('image-count-select').value);
        const quality = document.getElementById('image-quality-select').value;
        
        if (api === 'stableDiffusion') {
            url = `${state.settings.sdUrl}/sdapi/v1/txt2img`;
            body = { prompt, batch_size: count, ...state.settings.sdSettings };
            delete headers.Authorization;
        } 
        else if (api === 'hyperbolic') {
            url = `${config.endpoint}/image/generation`;
            const [width, height] = size.split('x').map(Number);
            body = { model_name: model, prompt, width, height }; 
        } 
        else if (api === 'siliconflow' || api === 'siliconflow_cn') {
             url = `${config.endpoint}/images/generations`;
             body = { model, prompt, image_size: size, batch_size: count, quality };
        }
        else if (api === 'together') {
             url = `${config.endpoint}/images/generations`;
             body = { model, prompt, n: count, response_format: 'b64_json', width: parseInt(size.split('x')[0]), height: parseInt(size.split('x')[1]), quality };
        }
        else if (api === 'grok') {
            const aspectRatio = getXaiAspectRatioFromSize(size);
            const resolution = getXaiResolutionFromSize(size);
            const sourceImage = stagedImageFiles[0]?.content;
            url = `${config.endpoint}${sourceImage ? '/images/edits' : '/images/generations'}`;
            body = {
                model,
                prompt,
                n: count,
                resolution,
                response_format: 'b64_json'
            };
            if (sourceImage) {
                body.image = { url: sourceImage, type: 'image_url' };
                if (aspectRatio && aspectRatio !== 'auto' && stagedImageFiles.length > 1) {
                    body.aspect_ratio = aspectRatio;
                }
            } else {
                body.aspect_ratio = aspectRatio;
            }
        }
        // --- NYTT: Google Gemini (Nano Banana & Imagen 4) logik ---
        else if (api === 'gemini') {
            if (model.startsWith('imagen-')) {
                url = `${config.endpoint}/models/${model}:predict?key=${key}`;
                body = {
                    instances: [{ prompt: prompt }],
                    parameters: { sampleCount: count }
                };
            } else {
                url = `${config.endpoint}/models/${model}:generateContent?key=${key}`;
                const geminiContents = buildGeminiImageConversationContents(conversation?.messages || []);
                body = {
                    contents: geminiContents.length > 0 ? geminiContents : [{ role: 'user', parts: [{ text: prompt }] }],
                    generationConfig: {
                        responseModalities: ['TEXT', 'IMAGE']
                    }
                };
                const geminiImageConfig = getGeminiImageConfig(model);
                if (geminiImageConfig) body.generationConfig.imageConfig = geminiImageConfig;
                const geminiTools = buildGeminiImageTools(model);
                if (geminiTools) body.tools = geminiTools;
            }
            delete headers.Authorization;
        }
        // ----------------------------------------------------------
        else if (api === 'novita') {
            const modelLower = model.toLowerCase();
            if (modelLower === 'seedream-3-0-txt2img') {
                url = 'https://api.novita.ai/v3/seedream-3-0-txt2img';
                body = { model: 'seedream-3-0-t2i-250415', prompt, size, response_format: 'url' };
            } else if (modelLower === 'qwen-image-txt2img') {
                url = 'https://api.novita.ai/v3/async/qwen-image-txt2img';
                body = { prompt, size: size.replace('x', '*') };
            } else if (modelLower.includes('flux-2') || modelLower.includes('z-image-turbo')) {
                url = `https://api.novita.ai/v3/async/${modelLower.replace('.', '-')}`;
                body = { prompt, size: size.replace('x', '*') };
            } else {
                url = 'https://api.novita.ai/v3/async/txt2img';
                const [w, h] = size.split('x').map(Number);
                body = { 
                    request: { model_name: model, prompt, width: w, height: h, image_num: count, steps: 20, sampler_name: 'Euler a', guidance_scale: 7.5 },
                    extra: { response_image_type: 'jpeg' }
                };
            }
        }
        else {
            // OpenAI, DeepInfra, Fireworks, etc.
            url = `${config.endpoint}/images/generations`;
            body = { model, prompt, n: count, size, response_format: 'b64_json', quality };
        }

        const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
        if (!res.ok) {
            const rawText = await res.text();
            throw new Error(formatProviderError(config.name, model, res.status, rawText));
        }
        let data = await res.json();
        
        if (api === 'novita' && data.task_id) {
            data = await pollNovita(data.task_id, key);
        }
        
        let imageUrls = [];
        let textOutputs = [];
        let geminiParts = null;
        if (data.images) {
            imageUrls = data.images.map(i => typeof i === 'string' ? i : (i.url || i.image_url || i.base64 || i.b64_json || i.image)); 
        } else if (data.image_urls) {
            imageUrls = data.image_urls;
        } else if (data.data) {
            imageUrls = data.data.map(i => i.url || i.b64_json || i.base64); 
        } else if (data.candidates) {
            const firstCandidate = data.candidates[0];
            geminiParts = firstCandidate?.content?.parts || [];
            textOutputs = geminiParts.filter(p => p.text && !p.thought).map(p => p.text);
            imageUrls = geminiParts.filter(p => p.inlineData).map(p => p.inlineData.data);
        } else if (data.predictions) {
            imageUrls = data.predictions.map(p => p.bytesBase64Encoded || p);
        }
        
        if (imageUrls.length === 0) throw new Error("No images generated.");
        
        const aiMsgDiv = appendMessage('assistant', '');
        const imgTags = imageUrls.map(url => {
            const src = (url.startsWith('http') || url.startsWith('data:')) ? url : `data:image/png;base64,${url}`;
            return `<img src="${src}" class="chat-image">`;
        }).join('');
        const fullOutput = [textOutputs.join('\n\n'), imgTags].filter(Boolean).join('<br><br>');
        updateMsg(aiMsgDiv, fullOutput || imgTags);

        if (conversation) {
            const imageContent = imageUrls.map(url => {
                const src = (url.startsWith('http') || url.startsWith('data:')) ? url : `data:image/png;base64,${url}`;
                return { type: 'image', data: src, mime: 'image/png' };
            });
            const assistantContent = textOutputs.length > 0 ? [{ type: 'text', text: textOutputs.join('\n\n') }, ...imageContent] : imageContent;
            const assistantMessage = { role: 'assistant', content: assistantContent, model: model, api: api };
            if (api === 'gemini' && geminiParts) assistantMessage.geminiParts = geminiParts;
            conversation.messages.push(assistantMessage);
            saveState();
            updateTokenCount();
        }
    } catch (e) { appendMessage('ai', e.message || tr('unknownApiError', 'Okänt API-fel')); } finally { UI.loading.classList.add('hidden'); }
}

function updateContextUI() {
    const isOllama = UI.apiSelect.value === 'ollama' || UI.apiSelect.value === 'ollama_cloud';
    const ctxGrp = document.getElementById('context-window-group');
    if(ctxGrp) ctxGrp.classList.toggle('hidden', !isOllama);
    const thinkGrp = document.getElementById('ollama-thinking-group');
    if(thinkGrp) thinkGrp.classList.toggle('hidden', !isOllama);
}

function updateImageUI() {
    const api = UI.imgApiSelect.value;
    UI.imgModelSelect.innerHTML = '';
    const config = API_CONFIG[api];
    if(config?.imageModels) config.imageModels.forEach(m => UI.imgModelSelect.add(new Option(m, m)));
    const last = state.settings.lastImgModel[api];
    if(last) UI.imgModelSelect.value = last;

    const sizeSelect = document.getElementById('image-size-select');
    const geminiKind = api === 'gemini' ? getGeminiImageModelKind(UI.imgModelSelect.value) : null;
    const geminiResolutionSelect = document.getElementById('gemini-resolution-select');

    if (api === 'grok') {
        setSelectOptions(sizeSelect, XAI_ASPECT_RATIO_OPTIONS, sizeSelect?.value);
    } else if (geminiKind) {
        setSelectOptions(sizeSelect, GEMINI_ASPECT_RATIO_OPTIONS[geminiKind], sizeSelect?.value);
        setSelectOptions(geminiResolutionSelect, GEMINI_RESOLUTION_OPTIONS[geminiKind], state.settings.geminiImageResolution || geminiResolutionSelect?.value);
    } else {
        setSelectOptions(sizeSelect, getDefaultImageSizeOptions(), sizeSelect?.value);
    }

    handleImageSpecificUI();
}

function handleImageSpecificUI() {
    const api = UI.imgApiSelect.value;
    const geminiKind = api === 'gemini' ? getGeminiImageModelKind(UI.imgModelSelect.value) : null;
    const isSD = api === 'stableDiffusion';
    const isXai = api === 'grok';
    const isGeminiNativeImage = !!geminiKind;
    const sdGroup = document.getElementById('stable-diffusion-options-group');
    const xaiResolutionGroup = document.getElementById('xai-resolution-group');
    const geminiResolutionGroup = document.getElementById('gemini-resolution-group');
    const geminiGroundingGroup = document.getElementById('gemini-grounding-group');
    const geminiImageSearchRow = document.getElementById('gemini-image-search-row');
    const imageSizeLabel = document.querySelector('label[for="image-size-select"]');
    if(sdGroup) sdGroup.classList.toggle('hidden', !isSD);
    if(xaiResolutionGroup) xaiResolutionGroup.classList.toggle('hidden', !isXai);
    if(geminiResolutionGroup) geminiResolutionGroup.classList.toggle('hidden', !isGeminiNativeImage);
    if(geminiGroundingGroup) geminiGroundingGroup.classList.toggle('hidden', !isGeminiNativeImage);
    if(geminiImageSearchRow) geminiImageSearchRow.classList.toggle('hidden', !(isGeminiNativeImage && geminiKind === 'flash31' && state.settings.geminiGoogleSearch));
    const qualityGroup = document.getElementById('image-quality-group');
    const isGenericImage = !isSD && !isXai && !isGeminiNativeImage && api !== 'novita' && api !== 'hyperbolic';
    if(qualityGroup) qualityGroup.classList.toggle('hidden', !isGenericImage);

    if(imageSizeLabel) {
        imageSizeLabel.textContent = isXai
            ? tr('xaiAspectRatioLabel', 'Aspect Ratio (xAI)')
            : isGeminiNativeImage
                ? tr('geminiAspectRatioLabel', 'Bildförhållande (Gemini)')
                : t('imageSizeLabel');
    }
}

function createNewChat() {
    const chat = { id: Date.now().toString(), title: '', favorite: false, messages: [] };
    state.conversations.push(chat);
    state.activeId = chat.id;
    if (!state.settings.drafts) state.settings.drafts = {};
    state.settings.drafts[chat.id] = '';
    loadConversation(chat.id);
    renderConversationList();
    saveState();
}

function loadConversation(id) {
    state.activeId = id;
    const chat = state.conversations.find(c => c.id === id);
    if (!chat) return;
    UI.chat.innerHTML = '';
    chat.messages.forEach((m, index) => {
        let txt = m.content;
        let imgs = [];
        if (Array.isArray(m.content)) {
            txt = m.content.find(c => c.type === 'text')?.text || '';
            imgs = m.content.filter(c => c.type === 'image').map(c => c.data.startsWith('data:') ? c.data : `data:${c.mime};base64,${c.data}`);
        }
        const title = (m.role === 'assistant' || m.role === 'ai') && m.model ? m.model : '';
        const responseDiv = appendMessage(m.role, '', imgs, title, { messageIndex: index });
        updateMsg(responseDiv, txt);
    });
    setComposerDraft(state.settings.drafts?.[id] || '');
    updateActiveChatToolbar();
    applyChatSearch();
    renderConversationList();
    updateTokenCount();
    saveState();
}

function renderConversationList() {
    const list = document.getElementById('conversation-list');
    const searchInput = document.getElementById('search-chats');
    const query = searchInput?.value?.trim().toLowerCase() || '';
    const batchBar = document.getElementById('batch-action-bar');
    list.innerHTML = '';

    const ordered = state.conversations
        .slice()
        .filter(c => !query || getConversationTitle(c).toLowerCase().includes(query))
        .sort((a, b) =>
            (Number(!!b.pinned) - Number(!!a.pinned)) ||
            (Number(!!b.favorite) - Number(!!a.favorite)) ||
            (getConversationSortValue(b) - getConversationSortValue(a))
        );

    if (!ordered.length) {
        const li = document.createElement('li');
        li.className = 'conversation-item empty';
        li.textContent = query ? 'No results' : t('newChatTitle');
        list.appendChild(li);
        if (batchBar) batchBar.style.display = 'none';
        return;
    }

    ordered.forEach(c => {
        const li = document.createElement('li');
        li.className = `conversation-item ${c.id === state.activeId ? 'active' : ''} ${c.pinned ? 'pinned' : ''}`;

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = 'chat-checkbox';
        cb.style.cssText = 'margin-right:6px;flex-shrink:0;';
        cb.onclick = (e) => {
            e.stopPropagation();
            updateBatchBar();
        };
        cb.dataset.chatId = c.id;

        const titleSpan = document.createElement('span');
        titleSpan.className = `conversation-title ${c.favorite ? 'favorite' : ''}`;
        const title = getConversationTitle(c);
        titleSpan.textContent = (c.pinned ? '📌 ' : '') + title.substring(0, 32) || t('newChatTitle');
        titleSpan.title = title;
        titleSpan.ondblclick = (e) => { e.stopPropagation(); renameChat(c.id); };
        const pinBtn = document.createElement('button');
        pinBtn.className = 'delete-chat-btn';
        pinBtn.textContent = '📌';
        pinBtn.style.opacity = c.pinned ? '1' : '0.35';
        pinBtn.onclick = (e) => { e.stopPropagation(); togglePinChat(c.id); };
        const delBtn = document.createElement('button');
        delBtn.className = 'delete-chat-btn';
        delBtn.textContent = '×';
        delBtn.onclick = (e) => { e.stopPropagation(); deleteChat(c.id); };
        li.appendChild(cb);
        li.appendChild(titleSpan);
        li.appendChild(pinBtn);
        li.appendChild(delBtn);
        li.onclick = () => loadConversation(c.id);
        list.appendChild(li);
    });
    updateBatchBar();
}

function getSelectedChatIds() {
    return Array.from(document.querySelectorAll('.chat-checkbox:checked'))
        .map(cb => cb.dataset.chatId);
}

function updateBatchBar() {
    const bar = document.getElementById('batch-action-bar');
    const countSpan = document.getElementById('batch-selected-count');
    if (!bar || !countSpan) return;
    const ids = getSelectedChatIds();
    if (ids.length === 0) {
        bar.style.display = 'none';
        return;
    }
    bar.style.display = 'flex';
    countSpan.textContent = `${ids.length} selected`;
}

function batchDeleteChats() {
    const ids = getSelectedChatIds();
    if (!ids.length) return;
    if (!confirm(`Delete ${ids.length} conversation(s)?`)) return;
    state.conversations = state.conversations.filter(c => !ids.includes(c.id));
    ids.forEach(id => { if (state.settings.drafts) delete state.settings.drafts[id]; });
    if (ids.includes(state.activeId)) state.activeId = state.conversations[0]?.id || null;
    if (!state.activeId) createNewChat();
    else loadConversation(state.activeId);
    saveState();
}

function batchExportChats() {
    const ids = getSelectedChatIds();
    if (!ids.length) return;
    const chats = state.conversations.filter(c => ids.includes(c.id));
    const json = JSON.stringify(chats, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chats_export_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function deleteChat(id) {
    if(!confirm(t('confirmDelete'))) return;
    state.conversations = state.conversations.filter(c => c.id !== id);
    if (state.settings.drafts) delete state.settings.drafts[id];
    if(state.activeId === id) state.activeId = state.conversations[0]?.id || null;
    if(!state.activeId) createNewChat();
    else loadConversation(state.activeId);
    saveState();
}

function clearChat() {
    if(!confirm(t('confirmClear'))) return; 
    const chat = state.conversations.find(c => c.id === state.activeId);
    if (!chat) return;
    chat.messages = [];
    UI.chat.innerHTML = '';
    saveState();
}

function processFiles(files) {
    Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = (ev) => {
            state.stagedFiles.push({ name: file.name, type: file.type, content: ev.target.result });
            renderStagedFiles();
        };
        if (file.type.startsWith('image')) reader.readAsDataURL(file);
        else reader.readAsText(file);
    });
}

function handleFileUpload(e) {
    processFiles(e.target.files);
}

async function takeScreenshot() {
    try {
        const [tab] = await browser.tabs.query({active: true, currentWindow: true});
        const dataUrl = await browser.tabs.captureVisibleTab(tab.windowId, {format: "png"});
        state.stagedFiles.push({ name: 'screenshot.png', type: 'image/png', content: dataUrl });
        renderStagedFiles();
        showToast(tr('screenshotTaken', 'Skärmdump tagen.'));
    } catch (e) { console.error(e); }
}

async function copyPageText() {
    try {
        const [tab] = await browser.tabs.query({active: true, currentWindow: true});
        const res = await browser.scripting.executeScript({ target: { tabId: tab.id }, func: () => document.body.innerText });
        const text = res[0].result;
        UI.input.value += `\n\n"""\n${text}\n"""`;
        autoResizeTextarea(UI.input);
        scheduleDraftSave();
        showToast(tr('textCopied', 'Text kopierad.', [String(text.length)]));
    } catch (e) { console.error(e); showToast(tr('textCopyFailed', 'Kunde inte kopiera text.')); }
}

async function toggleSidebarPin() {
    const { isPinned } = await browser.storage.local.get('isPinned');
    const newState = !isPinned;
    await browser.storage.local.set({ isPinned: newState });
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
    if(tab) browser.tabs.sendMessage(tab.id, { action: "setSidebarState", visible: newState }).catch(()=>{});
    if(newState) window.close();
}

function renderApiKeysForm() {
    const container = document.getElementById('api-keys-container');
    container.innerHTML = '';
    const createRow = (api, label, value, isUrl = false, helpUrl = null) => {
        const div = document.createElement('div');
        div.className = 'form-group';
        const labelLine = document.createElement('div');
        labelLine.style.display = 'flex'; labelLine.style.justifyContent = 'space-between'; labelLine.style.marginBottom = '5px';
        const labelEl = document.createElement('label');
        labelEl.textContent = label; labelLine.appendChild(labelEl);
        if (helpUrl) {
            const link = document.createElement('a');
            link.href = helpUrl; link.target = '_blank'; link.textContent = 'Hämta nyckel'; link.style.fontSize = '0.85em'; link.style.color = 'var(--primary-color)'; link.style.textDecoration = 'none';
            labelLine.appendChild(link);
        }
        div.appendChild(labelLine);
        const inputGroup = document.createElement('div');
        inputGroup.className = 'api-key-input-group';
        const input = document.createElement('input');
        input.type = isUrl ? 'text' : 'password'; input.id = `key-${api}`; input.value = value || ''; input.placeholder = isUrl ? 'http://...' : 'sk-...';
        const testBtn = document.createElement('button');
        testBtn.className = 'test-btn'; testBtn.textContent = 'Testa';
        testBtn.onclick = async () => {
            testBtn.textContent = '...'; testBtn.disabled = true;
            try {
                const ok = await testConnection(api, input.value);
                if(ok) { testBtn.textContent = 'OK'; testBtn.style.background = '#4CAF50'; } else { throw new Error('Failed'); }
            } catch(e) { testBtn.textContent = 'Fel'; testBtn.style.background = '#F44336'; }
            setTimeout(() => { testBtn.textContent = 'Testa'; testBtn.disabled = false; testBtn.style.background = ''; }, 2000);
        };
        inputGroup.appendChild(input); inputGroup.appendChild(testBtn); div.appendChild(inputGroup);
        return div;
    };
    container.appendChild(createRow('ollama', t('ollamaUrlLabel') || 'Ollama URL', state.settings.ollamaUrl, true));
    container.appendChild(createRow('stableDiffusion', t('sdUrlLabel') || 'SD URL', state.settings.sdUrl, true));
    const sortedKeys = Object.keys(API_CONFIG).sort((a, b) => API_CONFIG[a].name.localeCompare(API_CONFIG[b].name));
    sortedKeys.forEach(key => {
        if(key === 'ollama' || key === 'stableDiffusion') return;
        const config = API_CONFIG[key];
        container.appendChild(createRow(config.apiKeyKey, `${config.name} Key`, state.apiKeys[config.apiKeyKey] || '', false, config.apiKeyUrl));
    });
}

async function loadOllamaModels() {
    const list = document.getElementById('ollama-model-list');
    const section = document.getElementById('ollama-mgmt-section');
    if (!list || !section) return;
    const url = state.settings.ollamaUrl;
    if (!url) { section.style.display = 'none'; return; }
    section.style.display = '';
    list.innerHTML = '<li>Loading...</li>';
    try {
        const res = await fetch(`${url}/api/tags`);
        if (!res.ok) throw new Error(res.status);
        const data = await res.json();
        list.innerHTML = '';
        (data.models || []).forEach(m => {
            const li = document.createElement('li');
            li.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:3px 0;border-bottom:1px solid var(--border-color);';
            const nameSpan = document.createElement('span');
            nameSpan.textContent = m.name;
            nameSpan.title = m.size ? `${(m.size / 1e9).toFixed(1)} GB` : '';
            li.appendChild(nameSpan);
            const delBtn = document.createElement('button');
            delBtn.textContent = '×';
            delBtn.style.cssText = 'background:none;border:none;color:var(--error-color);cursor:pointer;font-size:1.2em;padding:0 4px;';
            delBtn.onclick = async () => {
                if (!confirm(`Delete ${m.name}?`)) return;
                try {
                    await fetch(`${url}/api/delete`, {
                        method: 'DELETE',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name: m.name })
                    });
                    loadOllamaModels();
                } catch (e) { showToast('Delete failed'); }
            };
            li.appendChild(delBtn);
            list.appendChild(li);
        });
        if (!data.models?.length) list.innerHTML = '<li>No models found</li>';
    } catch (e) {
        list.innerHTML = '<li>Could not reach Ollama</li>';
    }
}

async function saveSettings() {
    state.settings.ollamaUrl = document.getElementById('key-ollama').value;
    state.settings.sdUrl = document.getElementById('key-stableDiffusion').value;
    if(document.getElementById('sd-steps')) {
        state.settings.sdSettings = {
            steps: document.getElementById('sd-steps').value, cfg_scale: document.getElementById('sd-cfg-scale').value, width: document.getElementById('sd-width').value, height: document.getElementById('sd-height').value, sampler: document.getElementById('sd-sampler').value, seed: document.getElementById('sd-seed').value, negative_prompt: document.getElementById('sd-negative-prompt').value
        };
    }
    Object.entries(API_CONFIG).forEach(([key, config]) => {
        if(key === 'ollama' || key === 'stableDiffusion') return;
        const input = document.getElementById(`key-${config.apiKeyKey}`);
        if(input) state.apiKeys[config.apiKeyKey] = input.value;
    });
    await browser.storage.local.set({ apiKeys: state.apiKeys, ollamaUrl: state.settings.ollamaUrl, stableDiffusionUrl: state.settings.sdUrl, sdSettings: state.settings.sdSettings });
    document.getElementById('settings-modal').classList.add('hidden');
    await updateApiLists();
}

function saveState() {
    browser.storage.local.set({
        conversations: state.conversations, activeConversationId: state.activeId, theme: state.settings.theme, fontSize: state.settings.fontSize, systemPrompt: state.settings.systemPrompt, ollamaUrl: state.settings.ollamaUrl, stableDiffusionUrl: state.settings.sdUrl, sdSettings: state.settings.sdSettings, contextWindow: state.settings.contextWindow, compareEnabled: state.settings.compareEnabled, compareApi: state.settings.compareApi, compareModel: state.settings.compareModel, ollamaThinkEnabled: state.settings.ollamaThink, drafts: state.settings.drafts, geminiImageResolution: state.settings.geminiImageResolution, geminiGoogleSearch: state.settings.geminiGoogleSearch, geminiImageSearch: state.settings.geminiImageSearch, lastSelectedApi: state.settings.lastApi, lastSelectedModel: state.settings.lastModel, lastSelectedImageApi: UI.imgApiSelect.value, lastSelectedImageModel: state.settings.lastImgModel
    });
}

function stopSpeech() { window.speechSynthesis.cancel(); document.querySelectorAll('.tts-btn').forEach(b => b.textContent = '🔊'); }
function populateVoices() { state.voices = window.speechSynthesis.getVoices(); }
if (window.speechSynthesis.onvoiceschanged !== undefined) window.speechSynthesis.onvoiceschanged = populateVoices;

function toggleTTS(text, btn) {
    if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        if (btn.textContent === '⏹️') { btn.textContent = '🔊'; return; }
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = /[åäöÅÄÖ]/.test(text) ? 'sv-SE' : 'en-US';
    u.onstart = () => btn.textContent = '⏹️'; u.onend = () => btn.textContent = '🔊';
    window.speechSynthesis.speak(u);
}

