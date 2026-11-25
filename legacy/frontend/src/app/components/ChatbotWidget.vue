<template>
  <!-- Chatbot Floating Widget -->
  <div class="chatbot-wrapper" :class="{ 'is-open': isOpen }">

    <!-- ── Cửa sổ chat ────────────────────────────────── -->
    <Transition name="chat-window">
      <div v-if="isOpen" class="chat-window" role="dialog" aria-label="Sunny AI Chatbot">

        <!-- Header -->
        <div class="chat-header">
          <div class="chat-header-info">
            <div class="avatar-pulse">
              <img src="https://api.dicebear.com/8.x/bottts-neutral/svg?seed=sunny&backgroundColor=ffb703" alt="Sunny AI" />
            </div>
            <div>
              <p class="bot-name">Sunny Assistant ✨</p>
              <p class="bot-status">
                <span class="status-dot"></span>
                {{ isTyping ? 'Đang soạn tin...' : 'Luôn sẵn sàng hỗ trợ' }}
              </p>
            </div>
          </div>
          <div class="chat-header-actions">
            <button class="icon-btn" @click="confirmClear" title="Cuộc trò chuyện mới">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 .49-3.51"></path></svg>
            </button>
            <button class="icon-btn" @click="isOpen = false" title="Đóng">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
        </div>

        <!-- Messages -->
        <div class="chat-messages" ref="messagesEl">

          <!-- Tin nhắn chào mừng -->
          <div v-if="messages.length === 0" class="welcome-block">
            <div class="welcome-icon">🌟</div>
            <p class="welcome-title">Xin chào! Mình là Sunny Assistant</p>
            <p class="welcome-sub">Mình có thể giúp bạn tìm sản phẩm, kiểm tra đơn hàng, hoặc trả lời bất kỳ câu hỏi nào về shop!</p>
            <div class="quick-questions">
              <button
                v-for="q in quickQuestions"
                :key="q"
                class="quick-btn"
                @click="sendQuick(q)"
              >{{ q }}</button>
            </div>
          </div>

          <!-- Danh sách tin nhắn -->
          <TransitionGroup name="message">
            <div
              v-for="msg in messages"
              :key="msg.id"
              class="message-row"
              :class="msg.role"
            >
              <!-- Avatar bot -->
              <div v-if="msg.role === 'assistant'" class="msg-avatar">
                <img src="https://api.dicebear.com/8.x/bottts-neutral/svg?seed=sunny&backgroundColor=ffb703" alt="Bot" />
              </div>

              <div class="msg-bubble">
                <!-- Render markdown đơn giản -->
                <div class="msg-text" v-html="renderMarkdown(msg.content)"></div>
                <span class="msg-time">{{ formatTime(msg.timestamp) }}</span>
              </div>
            </div>
          </TransitionGroup>

          <!-- Typing indicator -->
          <Transition name="message">
            <div v-if="isTyping" class="message-row assistant">
              <div class="msg-avatar">
                <img src="https://api.dicebear.com/8.x/bottts-neutral/svg?seed=sunny&backgroundColor=ffb703" alt="Bot" />
              </div>
              <div class="msg-bubble typing-bubble">
                <span></span><span></span><span></span>
              </div>
            </div>
          </Transition>

          <!-- Error message -->
          <div v-if="errorMsg" class="error-toast">
            ⚠️ {{ errorMsg }}
          </div>
        </div>

        <!-- Input area -->
        <div class="chat-input-area">
          <textarea
            ref="inputEl"
            v-model="inputText"
            class="chat-input"
            placeholder="Nhập câu hỏi của bạn..."
            rows="1"
            :disabled="isTyping"
            @keydown.enter.exact.prevent="sendMessage"
            @keydown.enter.shift.exact="inputText += '\n'"
            @input="autoResize"
          ></textarea>
          <button
            class="send-btn"
            :disabled="!inputText.trim() || isTyping"
            @click="sendMessage"
            title="Gửi (Enter)"
          >
            <svg v-if="!isTyping" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
            </svg>
            <div v-else class="send-spinner"></div>
          </button>
        </div>

        <p class="chat-footer-note">Powered by Gemini AI • Shift+Enter để xuống dòng</p>
      </div>
    </Transition>

    <!-- ── Bubble button ───────────────────────────────── -->
    <button
      class="chat-bubble"
      @click="toggleChat"
      :title="isOpen ? 'Đóng chat' : 'Chat với Sunny AI'"
      :aria-label="isOpen ? 'Đóng chatbot' : 'Mở chatbot'"
    >
      <Transition name="bubble-icon" mode="out-in">
        <svg v-if="!isOpen" key="open" xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
        </svg>
        <svg v-else key="close" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
        </svg>
      </Transition>
      <!-- Badge thông báo -->
      <span v-if="unreadCount > 0 && !isOpen" class="badge">{{ unreadCount }}</span>
    </button>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue';
import { chatbotService } from '../../services/chatbotService';
import useStore from '../store/index';

const { user } = useStore();

// ── State ────────────────────────────────────────────────
const isOpen = ref(false);
const isTyping = ref(false);
const inputText = ref('');
const errorMsg = ref('');
const messages = ref([]);
const unreadCount = ref(0);
const messagesEl = ref(null);
const inputEl = ref(null);

// ── Câu hỏi gợi ý ───────────────────────────────────────
const quickQuestions = [
  '🛍️ Shop có những sản phẩm gì?',
  '📦 Đơn hàng của tôi đang ở đâu?',
  '🎫 Shop có voucher không?',
  '👗 Tôi nên mặc size gì?',
];

// ── Helpers ──────────────────────────────────────────────
let msgCounter = 0;

function makeMsg(role, content) {
  return { id: ++msgCounter, role, content, timestamp: new Date() };
}

function formatTime(date) {
  return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

function renderMarkdown(text) {
  if (!text) return '';
  return text
    // Bold: **text** hoặc __text__
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.*?)__/g, '<strong>$1</strong>')
    // Italic: *text*
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    // Inline code
    .replace(/`(.*?)`/g, '<code>$1</code>')
    // Bullet list: - item
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
    // Line breaks
    .replace(/\n/g, '<br>');
}

async function scrollToBottom() {
  await nextTick();
  if (messagesEl.value) {
    messagesEl.value.scrollTop = messagesEl.value.scrollHeight;
  }
}

function autoResize(e) {
  const el = e.target;
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

// ── Actions ──────────────────────────────────────────────
function toggleChat() {
  isOpen.value = !isOpen.value;
  if (isOpen.value) {
    unreadCount.value = 0;
    nextTick(() => inputEl.value?.focus());
  }
}

async function sendMessage() {
  const text = inputText.value.trim();
  if (!text || isTyping.value) return;

  // Hiển thị tin nhắn user
  messages.value.push(makeMsg('user', text));
  inputText.value = '';
  if (inputEl.value) inputEl.value.style.height = 'auto';
  errorMsg.value = '';
  isTyping.value = true;
  await scrollToBottom();

  try {
    const userId = user.value?.id || null;
    const result = await chatbotService.sendMessage(text, userId);

    messages.value.push(makeMsg('assistant', result.reply));

    // Nếu cửa sổ đang đóng → tăng badge
    if (!isOpen.value) unreadCount.value++;

  } catch (err) {
    console.error('Chatbot error:', err);
    errorMsg.value = 'Không thể kết nối đến AI Service. Vui lòng thử lại!';
    setTimeout(() => (errorMsg.value = ''), 5000);
  } finally {
    isTyping.value = false;
    await scrollToBottom();
  }
}

async function sendQuick(question) {
  inputText.value = question;
  await sendMessage();
}

async function confirmClear() {
  if (messages.value.length === 0) return;
  if (!confirm('Bạn có muốn bắt đầu cuộc trò chuyện mới không?')) return;
  await chatbotService.clearHistory();
  messages.value = [];
  unreadCount.value = 0;
}

// ── Lifecycle ────────────────────────────────────────────
onMounted(async () => {
  // Chào tự động sau 3 giây
  setTimeout(async () => {
    if (messages.value.length === 0 && !isOpen.value) {
      unreadCount.value = 1;
    }
  }, 3000);
});
</script>

<style scoped>
/* ══════════════════════════════════════
   Biến màu & Reset
══════════════════════════════════════ */
.chatbot-wrapper {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 9999;
  font-family: 'Inter', 'Segoe UI', sans-serif;
}

/* ══════════════════════════════════════
   Bubble button
══════════════════════════════════════ */
.chat-bubble {
  width: 58px;
  height: 58px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f59e0b, #ef4444);
  color: white;
  box-shadow: 0 4px 20px rgba(245, 158, 11, 0.5);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  position: relative;
}
.chat-bubble:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 28px rgba(245, 158, 11, 0.65);
}
.chat-bubble:active { transform: scale(0.96); }

.badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background: #ef4444;
  color: white;
  font-size: 11px;
  font-weight: 700;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid white;
  animation: bounce 1s infinite;
}
@keyframes bounce {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.2); }
}

/* ══════════════════════════════════════
   Cửa sổ chat
══════════════════════════════════════ */
.chat-window {
  position: absolute;
  bottom: 72px;
  right: 0;
  width: 360px;
  max-height: 560px;
  border-radius: 20px;
  background: #ffffff;
  box-shadow: 0 20px 60px rgba(0,0,0,0.18), 0 4px 20px rgba(0,0,0,0.1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid rgba(0,0,0,0.06);
}

/* ── Header ─────────────────────────── */
.chat-header {
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}
.chat-header-info { display: flex; align-items: center; gap: 10px; }

.avatar-pulse {
  position: relative;
  width: 40px;
  height: 40px;
  flex-shrink: 0;
}
.avatar-pulse img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #ffb703;
  border: 2px solid rgba(255,255,255,0.2);
}
.avatar-pulse::after {
  content: '';
  position: absolute;
  inset: -3px;
  border-radius: 50%;
  border: 2px solid #f59e0b;
  animation: pulse-ring 2s ease infinite;
}
@keyframes pulse-ring {
  0% { opacity: 1; transform: scale(1); }
  100% { opacity: 0; transform: scale(1.4); }
}

.bot-name {
  margin: 0;
  color: white;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.2px;
}
.bot-status {
  margin: 0;
  color: rgba(255,255,255,0.65);
  font-size: 11px;
  display: flex;
  align-items: center;
  gap: 5px;
}
.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #22c55e;
  animation: blink 1.5s ease infinite;
}
@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

.chat-header-actions { display: flex; gap: 4px; }
.icon-btn {
  width: 30px; height: 30px;
  border-radius: 8px;
  border: none;
  background: rgba(255,255,255,0.1);
  color: rgba(255,255,255,0.8);
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: background 0.15s;
}
.icon-btn:hover { background: rgba(255,255,255,0.2); color: white; }

/* ── Messages ───────────────────────── */
.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: #f8f9fc;
  scroll-behavior: smooth;
}
.chat-messages::-webkit-scrollbar { width: 4px; }
.chat-messages::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 4px; }

/* Welcome block */
.welcome-block {
  text-align: center;
  padding: 20px 12px;
  animation: fadeInUp 0.4s ease;
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
.welcome-icon { font-size: 40px; margin-bottom: 10px; }
.welcome-title { font-size: 15px; font-weight: 600; color: #111827; margin: 0 0 6px; }
.welcome-sub { font-size: 13px; color: #6b7280; margin: 0 0 16px; line-height: 1.5; }
.quick-questions { display: flex; flex-direction: column; gap: 6px; }
.quick-btn {
  background: white;
  border: 1.5px solid #e5e7eb;
  border-radius: 10px;
  padding: 8px 12px;
  font-size: 13px;
  color: #374151;
  cursor: pointer;
  text-align: left;
  transition: all 0.15s;
  font-family: inherit;
}
.quick-btn:hover {
  border-color: #f59e0b;
  background: #fffbeb;
  color: #92400e;
}

/* Message rows */
.message-row {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  max-width: 100%;
}
.message-row.user { flex-direction: row-reverse; }

.msg-avatar img {
  width: 28px; height: 28px;
  border-radius: 50%;
  flex-shrink: 0;
  background: #ffb703;
}

.msg-bubble {
  max-width: 80%;
  background: white;
  border-radius: 16px 16px 16px 4px;
  padding: 10px 13px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.08);
  position: relative;
}
.message-row.user .msg-bubble {
  background: linear-gradient(135deg, #f59e0b, #ef4444);
  border-radius: 16px 16px 4px 16px;
  box-shadow: 0 2px 8px rgba(245, 158, 11, 0.3);
}
.message-row.user .msg-text { color: white; }
.message-row.user .msg-time { color: rgba(255,255,255,0.7); }

.msg-text {
  font-size: 14px;
  color: #1f2937;
  line-height: 1.55;
  word-break: break-word;
}
.msg-text :deep(ul) { margin: 4px 0 0 0; padding-left: 16px; }
.msg-text :deep(li) { margin-bottom: 2px; }
.msg-text :deep(strong) { font-weight: 600; }
.msg-text :deep(code) {
  background: rgba(0,0,0,0.08);
  padding: 1px 5px;
  border-radius: 4px;
  font-size: 12px;
  font-family: monospace;
}
.msg-time {
  display: block;
  font-size: 10px;
  color: #9ca3af;
  margin-top: 4px;
  text-align: right;
}

/* Typing indicator */
.typing-bubble {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 12px 16px;
}
.typing-bubble span {
  width: 7px; height: 7px;
  border-radius: 50%;
  background: #9ca3af;
  animation: typing-dot 1.2s ease infinite;
}
.typing-bubble span:nth-child(2) { animation-delay: 0.2s; }
.typing-bubble span:nth-child(3) { animation-delay: 0.4s; }
@keyframes typing-dot {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.5; }
  30% { transform: translateY(-5px); opacity: 1; }
}

/* Error */
.error-toast {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  padding: 8px 12px;
  border-radius: 10px;
  font-size: 12px;
  text-align: center;
}

/* ── Input area ─────────────────────── */
.chat-input-area {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 10px 12px;
  background: white;
  border-top: 1px solid #f3f4f6;
  flex-shrink: 0;
}
.chat-input {
  flex: 1;
  border: 1.5px solid #e5e7eb;
  border-radius: 12px;
  padding: 9px 12px;
  font-size: 14px;
  font-family: inherit;
  color: #1f2937;
  resize: none;
  outline: none;
  line-height: 1.4;
  transition: border-color 0.15s;
  background: #f9fafb;
  max-height: 120px;
}
.chat-input:focus { border-color: #f59e0b; background: white; }
.chat-input::placeholder { color: #9ca3af; }
.chat-input:disabled { opacity: 0.6; }

.send-btn {
  width: 38px; height: 38px;
  border-radius: 10px;
  border: none;
  background: linear-gradient(135deg, #f59e0b, #ef4444);
  color: white;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: all 0.15s;
  flex-shrink: 0;
}
.send-btn:hover:not(:disabled) { transform: scale(1.05); box-shadow: 0 3px 10px rgba(245,158,11,0.4); }
.send-btn:disabled { opacity: 0.4; cursor: not-allowed; }

.send-spinner {
  width: 16px; height: 16px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.chat-footer-note {
  text-align: center;
  font-size: 10px;
  color: #d1d5db;
  padding: 0 0 8px;
  margin: 0;
  background: white;
}

/* ══════════════════════════════════════
   Transitions
══════════════════════════════════════ */
.chat-window-enter-active { animation: slideUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
.chat-window-leave-active { animation: slideDown 0.2s ease; }
@keyframes slideUp {
  from { opacity: 0; transform: translateY(16px) scale(0.96); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes slideDown {
  to { opacity: 0; transform: translateY(12px) scale(0.96); }
}

.bubble-icon-enter-active, .bubble-icon-leave-active { transition: all 0.15s ease; }
.bubble-icon-enter-from { opacity: 0; transform: rotate(-90deg) scale(0.5); }
.bubble-icon-leave-to   { opacity: 0; transform: rotate(90deg)  scale(0.5); }

.message-enter-active { animation: msgIn 0.25s ease; }
@keyframes msgIn {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* ══════════════════════════════════════
   Mobile responsive
══════════════════════════════════════ */
@media (max-width: 480px) {
  .chatbot-wrapper { bottom: 16px; right: 16px; }
  .chat-window {
    width: calc(100vw - 32px);
    right: 0;
    bottom: 68px;
    max-height: 70vh;
  }
}
</style>
