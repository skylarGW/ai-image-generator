// 结果页面JavaScript逻辑
let currentFormData = null;
let generatedImages = [];
let currentImageIndex = 0;

// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    // 从URL参数或localStorage获取表单数据
    loadFormData();
    
    // 检查是否需要设置API密钥
    checkApiSetup();
});

// 加载表单数据
function loadFormData() {
    // 首先尝试从URL参数获取数据
    const urlParams = new URLSearchParams(window.location.search);
    const urlData = urlParams.get('data');
    
    if (urlData) {
        try {
            currentFormData = JSON.parse(decodeURIComponent(urlData));
            console.log('从URL参数加载的表单数据:', currentFormData);
            return;
        } catch (e) {
            console.error('URL参数解析失败:', e);
        }
    }
    
    // 如果URL参数没有数据，尝试从localStorage获取
    try {
        const savedData = localStorage.getItem('current_form_data');
        if (savedData) {
            currentFormData = JSON.parse(savedData);
            console.log('从localStorage加载的表单数据:', currentFormData);
            return;
        }
    } catch (e) {
        console.error('localStorage读取失败:', e);
    }
    
    // 如果都没有数据，显示错误并返回表单页面
    console.error('没有找到表单数据');
    alert('没有找到表单数据，请重新填写表单');
    goBack();
}

// 检查API设置
function checkApiSetup() {
    const hasStabilityKey = aiImageService.getStoredApiKey('stability');
    const hasOpenAIKey = aiImageService.getStoredApiKey('openai');
    
    if (!hasStabilityKey && !hasOpenAIKey) {
        // 显示API设置面板
        document.getElementById('api-setup').style.display = 'flex';
    } else {
        // 直接开始生成
        startGeneration();
    }
}

// 保存API密钥
function saveApiKey() {
    const selectedService = document.querySelector('input[name="service"]:checked').value;
    const apiKey = document.getElementById('api-key').value.trim();
    
    if (!apiKey) {
        alert('请输入API密钥');
        return;
    }
    
    // 保存API密钥
    aiImageService.setApiKey(selectedService, apiKey);
    
    // 隐藏设置面板
    document.getElementById('api-setup').style.display = 'none';
    
    // 开始生成
    startGeneration();
}

// 使用演示模式
function useDemo() {
    document.getElementById('api-setup').style.display = 'none';
    startGeneration();
}

// 开始生成图片
async function startGeneration() {
    // 显示进度界面
    showProgress();
    
    try {
        // 模拟进度更新
        updateProgress(20, '正在分析您的需求...');
        await sleep(1000);
        
        updateProgress(40, '正在构建AI提示词...');
        await sleep(1000);
        
        updateProgress(60, '正在生成图片...');
        await sleep(1000);
        
        // 调用AI服务生成图片
        const results = await aiImageService.generateImages(currentFormData);
        
        updateProgress(80, '正在处理图片...');
        await sleep(500);
        
        updateProgress(100, '生成完成！');
        await sleep(500);
        
        // 显示结果
        generatedImages = results;
        showResults(results);
        
    } catch (error) {
        console.error('生成失败:', error);
        showError(error.message);
    }
}

// 显示进度
function showProgress() {
    document.getElementById('generation-progress').style.display = 'block';
    document.getElementById('results-container').style.display = 'none';
    document.getElementById('error-container').style.display = 'none';
}

// 更新进度
function updateProgress(percentage, text) {
    document.getElementById('progress-fill').style.width = percentage + '%';
    document.getElementById('progress-text').textContent = text;
}

// 显示结果
function showResults(images) {
    document.getElementById('generation-progress').style.display = 'none';
    document.getElementById('results-container').style.display = 'block';
    document.getElementById('error-container').style.display = 'none';
    
    const imagesGrid = document.getElementById('images-grid');
    imagesGrid.innerHTML = '';
    
    // 如果是演示模式，添加提示信息
    if (images.length > 0 && images[0].demo_note) {
        const demoNotice = document.createElement('div');
        demoNotice.className = 'demo-notice';
        demoNotice.innerHTML = `
            <div class="demo-notice-content">
                <h3>🎭 演示模式</h3>
                <p>当前显示的是演示图片，已根据您的提示词进行了智能匹配。</p>
                <p>要获得真正的AI生成图片，请设置API密钥后重新生成。</p>
                <button onclick="showApiSetup()" class="action-btn primary">设置API密钥</button>
            </div>
        `;
        imagesGrid.appendChild(demoNotice);
    }
    
    images.forEach((image, index) => {
        const imageCard = createImageCard(image, index);
        imagesGrid.appendChild(imageCard);
    });
}

// 创建图片卡片
function createImageCard(image, index) {
    const card = document.createElement('div');
    card.className = 'image-card';
    card.onclick = () => showImageDetails(index);
    
    const img = document.createElement('img');
    img.src = image.url;
    img.alt = `生成的图片 ${index + 1}`;
    img.onerror = () => {
        img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OTk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuWbvueJh+WKoOi9veWksei0pTwvdGV4dD48L3N2Zz4=';
    };
    
    const info = document.createElement('div');
    info.className = 'image-info';
    
    const title = document.createElement('h4');
    title.textContent = `AI生成图片 #${index + 1}`;
    
    const description = document.createElement('p');
    description.textContent = image.prompt ? 
        (image.prompt.length > 100 ? image.prompt.substring(0, 100) + '...' : image.prompt) : 
        '基于您的需求生成的图片';
    
    const meta = document.createElement('div');
    meta.className = 'image-meta';
    
    const dimensions = document.createElement('span');
    dimensions.textContent = `${image.dimensions?.width || 1024}×${image.dimensions?.height || 1024}`;
    
    const time = document.createElement('span');
    time.textContent = formatTime(image.created_at);
    
    meta.appendChild(dimensions);
    meta.appendChild(time);
    
    info.appendChild(title);
    info.appendChild(description);
    info.appendChild(meta);
    
    card.appendChild(img);
    card.appendChild(info);
    
    return card;
}

// 显示图片详情
function showImageDetails(index) {
    currentImageIndex = index;
    const image = generatedImages[index];
    
    document.getElementById('detail-image').src = image.url;
    document.getElementById('detail-dimensions').textContent = 
        `${image.dimensions?.width || 1024}×${image.dimensions?.height || 1024}`;
    document.getElementById('detail-time').textContent = formatTime(image.created_at);
    document.getElementById('detail-prompt').textContent = image.prompt || '无提示词信息';
    document.getElementById('detail-service').textContent = image.service || '演示模式';
    document.getElementById('detail-seed').textContent = image.seed || '随机';
    
    document.getElementById('image-details').style.display = 'flex';
}

// 关闭详情面板
function closeDetails() {
    document.getElementById('image-details').style.display = 'none';
}

// 下载图片
function downloadImage() {
    const image = generatedImages[currentImageIndex];
    downloadImageFile(image.url, `ai-generated-${currentImageIndex + 1}.png`);
}

// 下载所有图片
function downloadAll() {
    generatedImages.forEach((image, index) => {
        setTimeout(() => {
            downloadImageFile(image.url, `ai-generated-${index + 1}.png`);
        }, index * 500); // 延迟下载避免浏览器阻止
    });
}

// 下载图片文件
function downloadImageFile(url, filename) {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// 分享图片
function shareImage() {
    const image = generatedImages[currentImageIndex];
    
    if (navigator.share) {
        // 使用Web Share API
        navigator.share({
            title: 'AI生成的图片',
            text: '看看我用AI生成的图片！',
            url: image.url
        }).catch(console.error);
    } else {
        // 复制链接到剪贴板
        navigator.clipboard.writeText(image.url).then(() => {
            showNotification('图片链接已复制到剪贴板', 'success');
        }).catch(() => {
            showNotification('分享功能暂不可用', 'error');
        });
    }
}

// 编辑图片（未来功能）
function editImage() {
    showNotification('图片编辑功能即将推出', 'info');
}

// 重新生成图片
async function regenerateImages() {
    if (confirm('确定要重新生成图片吗？这将替换当前的结果。')) {
        await startGeneration();
    }
}

// 重试生成
async function retryGeneration() {
    await startGeneration();
}

// 显示错误
function showError(message) {
    document.getElementById('generation-progress').style.display = 'none';
    document.getElementById('results-container').style.display = 'none';
    document.getElementById('error-container').style.display = 'block';
    
    document.getElementById('error-message').textContent = message;
}

// 返回表单页面
function goBack() {
    window.location.href = 'index.html';
}

// 格式化时间
function formatTime(timestamp) {
    if (!timestamp) return '刚刚';
    
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前';
    if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前';
    
    return date.toLocaleDateString('zh-CN');
}

// 睡眠函数
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// 显示通知
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.padding = '15px 20px';
    notification.style.borderRadius = '8px';
    notification.style.color = 'white';
    notification.style.fontWeight = '600';
    notification.style.zIndex = '1001';
    notification.style.maxWidth = '400px';
    notification.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
    
    switch(type) {
        case 'success':
            notification.style.background = '#38a169';
            notification.innerHTML = '✅ ' + message;
            break;
        case 'error':
            notification.style.background = '#e53e3e';
            notification.innerHTML = '❌ ' + message;
            break;
        case 'info':
            notification.style.background = '#3182ce';
            notification.innerHTML = 'ℹ️ ' + message;
            break;
        default:
            notification.style.background = '#718096';
            notification.innerHTML = message;
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 3000);
}

// 显示API设置面板
function showApiSetup() {
    document.getElementById('api-setup').style.display = 'flex';
}

// 键盘事件处理
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeDetails();
        // 也可以关闭API设置面板
        document.getElementById('api-setup').style.display = 'none';
    }
});
