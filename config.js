// AI图片生成API配置
const API_CONFIG = {
    // 可选的AI图片生成服务
    services: {
        // OpenAI DALL-E (推荐用于商业用途)
        openai: {
            name: 'OpenAI DALL-E',
            endpoint: 'https://api.openai.com/v1/images/generations',
            maxSize: '1024x1024',
            formats: ['png'],
            pricing: '$0.02/image'
        },
        
        // Stability AI (开源，性价比高)
        stability: {
            name: 'Stability AI',
            endpoint: 'https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image',
            maxSize: '1024x1024',
            formats: ['png', 'jpg'],
            pricing: '$0.01/image'
        },
        
        // Replicate (多种模型选择)
        replicate: {
            name: 'Replicate',
            endpoint: 'https://api.replicate.com/v1/predictions',
            maxSize: '1024x1024',
            formats: ['png', 'jpg'],
            pricing: '$0.005/image'
        }
    },
    
    // 默认使用的服务
    defaultService: 'stability',
    
    // 图片生成参数
    defaultParams: {
        width: 1024,
        height: 1024,
        steps: 30,
        cfg_scale: 7,
        samples: 1
    }
};

// 导出配置
if (typeof module !== 'undefined' && module.exports) {
    module.exports = API_CONFIG;
}
