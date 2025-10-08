// JavaScript Document

        // 使用 Supabase 作为后端
        // 注意：在实际部署时，您需要创建自己的 Supabase 项目并替换以下配置
        const SUPABASE_URL = 'https://vskfigsdzojviciurgye.supabase.co';
        const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZza2ZpZ3Nkem9qdmljaXVyZ3llIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk4OTQ4OTQsImV4cCI6MjA3NTQ3MDg5NH0.LZ53087pIFuPjYPoibGHcEQwosj1iuwYXeIGbPgdsVs';
        
        // 初始化 Supabase 客户端
        const supabaseClient = {
            from: (table) => ({
                select: () => Promise.resolve({ data: getMessagesFromStorage(), error: null }),
                insert: (data) => {
                    addMessageToStorage(data);
                    return Promise.resolve({ data: null, error: null });
                },
                on: (event, callback) => {
                    // 模拟实时订阅 - 在实际应用中，这里应该使用 Supabase 的实时功能
                    setInterval(() => {
                        const messages = getMessagesFromStorage();
                        callback({
                            new: messages[0] || null,
                            old: null,
                            eventType: 'INSERT'
                        });
                    }, 3000);
                }
            })
        };
        
        // 获取DOM元素
        const messageForm = document.getElementById('messageForm');
        const messagesList = document.getElementById('messagesList');
        const refreshBtn = document.getElementById('refreshBtn');
        const submitBtn = document.getElementById('submitBtn');
        const notification = document.getElementById('notification');
        
        // 初始化
        document.addEventListener('DOMContentLoaded', function() {
            loadMessages();
            setupRealtimeSubscription();
        });
        
        // 提交留言表单
        messageForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const author = document.getElementById('author').value.trim();
            const content = document.getElementById('content').value.trim();
            
            if (author && content) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner"></i> 发布中...';
                
                try {
                    await addMessage(author, content);
                    messageForm.reset();
                    showNotification('留言发布成功！', 'success');
                } catch (error) {
                    console.error('发布留言失败:', error);
                    showNotification('发布失败，请重试', 'error');
                } finally {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> 发布留言';
                }
            }
        });
        
        // 刷新留言
        refreshBtn.addEventListener('click', function() {
            loadMessages();
            showNotification('留言已刷新', 'info');
        });
        
        // 添加新留言
        async function addMessage(author, content) {
            const newMessage = {
                author: author,
                content: content,
                created_at: new Date().toISOString()
            };
            
            // 在实际应用中，这里应该调用 Supabase 的插入方法
            const { data, error } = await supabaseClient
                .from('messages')
                .insert([newMessage]);
                
            if (error) throw error;
            
            // 触发实时更新
            triggerRealtimeUpdate();
        }
        
        // 加载留言
        async function loadMessages() {
            try {
                // 在实际应用中，这里应该调用 Supabase 的查询方法
                const { data: messages, error } = await supabaseClient
                    .from('messages')
                    .select('*')
                    .order('created_at', { ascending: false });
                    
                if (error) throw error;
                
                displayMessages(messages);
            } catch (error) {
                console.error('加载留言失败:', error);
                showNotification('加载留言失败', 'error');
            }
        }
        
        // 显示留言列表
        function displayMessages(messages) {
            if (!messages || messages.length === 0) {
                messagesList.innerHTML = '<div class="no-messages">暂无留言，成为第一个留言的人吧！</div>';
                return;
            }
            
            messagesList.innerHTML = messages.map(message => `
                <div class="message">
                    <div class="message-header">
                        <span class="message-author">${escapeHtml(message.author)}</span>
                        <span class="message-time">${formatDate(message.created_at)}</span>
                    </div>
                    <div class="message-content">${escapeHtml(message.content)}</div>
                </div>
            `).join('');
        }
        
        // 设置实时订阅
        function setupRealtimeSubscription() {
            // 在实际应用中，这里应该使用 Supabase 的实时订阅功能
            supabaseClient
                .from('messages')
                .on('INSERT', payload => {
                    console.log('收到新留言:', payload);
                    loadMessages(); // 重新加载留言
                    showNotification('收到新留言！', 'info');
                })
                .subscribe();
        }
        
        // 触发实时更新（模拟函数）
        function triggerRealtimeUpdate() {
            // 在实际应用中，Supabase 会自动处理实时更新
            console.log('触发实时更新');
        }
        
        // 显示通知
        function showNotification(message, type = 'info') {
            notification.textContent = message;
            notification.className = 'notification show';
            
            // 根据类型设置背景色
            if (type === 'success') {
                notification.style.background = '#28a745';
            } else if (type === 'error') {
                notification.style.background = '#dc3545';
            } else {
                notification.style.background = '#4a00e0';
            }
            
            setTimeout(() => {
                notification.classList.remove('show');
            }, 3000);
        }
        
        // 格式化日期
        function formatDate(isoString) {
            const date = new Date(isoString);
            return date.toLocaleString('zh-CN');
        }
        
        // 转义HTML，防止XSS攻击
        function escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }
        
        // 本地存储模拟函数（在实际应用中不需要）
        function getMessagesFromStorage() {
            const messagesJSON = localStorage.getItem('guestbook_messages');
            return messagesJSON ? JSON.parse(messagesJSON) : [
                {
                    id: 1,
                    author: '管理员',
                    content: '欢迎来到实时留言板！请留下您的宝贵意见。',
                    created_at: new Date().toISOString()
                },
                {
                    id: 2,
                    author: '示例用户',
                    content: '这个留言板设计得很漂亮，功能也很实用！',
                    created_at: new Date(Date.now() - 3600000).toISOString()
                }
            ];
        }
        
        function addMessageToStorage(message) {
            const messages = getMessagesFromStorage();
            messages.unshift({
                id: Date.now(),
                ...message
            });
            localStorage.setItem('guestbook_messages', JSON.stringify(messages));
        }
 